import { Readable } from 'node:stream';

const HOP_BY_HOP_HEADERS = new Set([
  'connection',
  'content-length',
  'host',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
]);

const readBody = async (req) => new Promise((resolve, reject) => {
  const chunks = [];
  req.on('data', (chunk) => chunks.push(chunk));
  req.on('error', reject);
  req.on('end', () => resolve(Buffer.concat(chunks)));
});

const getHeaderEntries = (headers = {}) => Object.entries(headers)
  .filter(([key]) => !HOP_BY_HOP_HEADERS.has(String(key).toLowerCase()))
  .filter(([, value]) => typeof value !== 'undefined')
  .map(([key, value]) => [key, Array.isArray(value) ? value.join(', ') : String(value)]);

const writeJson = (res, status, payload) => {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(payload));
};

const resolveRenderServiceUrl = () => String(
  process.env.VT_E1_RENDER_SERVICE_URL ||
  process.env.RENDER_SERVICE_URL ||
  ''
).trim().replace(/\/+$/, '');

const RENDER_PROXY_TIMEOUT_MS = Math.max(1000, Number(process.env.VT_E1_RENDER_PROXY_TIMEOUT_MS || 15000));
const INTERNAL_ROUTE_PARAMS = ['__vt_render_path', '__vt_render_svg_path'];

export const getRenderProxyConfig = () => ({
  serviceUrl: resolveRenderServiceUrl(),
  timeoutMs: RENDER_PROXY_TIMEOUT_MS,
  hasSharedSecret: Boolean(String(process.env.VT_E1_RENDER_SHARED_SECRET || '').trim()),
});

const RENDER_PATH_PREFIX = '/api/vt-e1/render';
const SVG_PATH_PREFIX = '/api/vt-e1/render-svg-frames';

const decodePathValue = (value) => {
  let current = String(value || '');
  for (let i = 0; i < 4; i += 1) {
    try {
      const next = decodeURIComponent(current.replace(/\+/g, '%20'));
      if (next === current) break;
      current = next;
    } catch {
      break;
    }
  }
  return current;
};

const hasTraversalAttempt = (value) => {
  const raw = String(value || '');
  if (!raw) return false;
  const decoded = decodePathValue(raw);
  if (/[\\\0]/.test(raw) || /[\\\0]/.test(decoded)) return true;
  if (/%2e/i.test(raw) || /%2e/i.test(decoded) || /%5c/i.test(raw) || /%5c/i.test(decoded)) return true;
  const segments = decoded.replace(/\\/g, '/').split('/');
  return segments.some((segment) => segment === '.' || segment === '..');
};

const normalizeRoutedPath = (value) => String(value || '').replace(/^\/+|\/+$/g, '');

const isSafeResolvedPathname = (pathname, prefix) => {
  if (typeof pathname !== 'string' || (pathname !== prefix && !pathname.startsWith(`${prefix}/`))) return false;
  if (hasTraversalAttempt(pathname)) return false;
  const resolved = new URL(pathname, 'https://viewtube.live/');
  return resolved.origin === 'https://viewtube.live' && (resolved.pathname === prefix || resolved.pathname.startsWith(`${prefix}/`));
};

export const resolveProxiedRenderTarget = (req) => {
  const incomingUrl = new URL(req.url || '/', `https://${req.headers?.host || 'viewtube.live'}`);
  const rawRenderPath = incomingUrl.searchParams.get('__vt_render_path');
  const rawSvgPath = incomingUrl.searchParams.get('__vt_render_svg_path');
  if (hasTraversalAttempt(rawRenderPath) || hasTraversalAttempt(rawSvgPath) || hasTraversalAttempt(incomingUrl.pathname)) {
    return {
      ok: false,
      status: 400,
      error: 'INVALID_RENDER_PATH',
      message: 'Render proxy paths cannot contain traversal segments.',
    };
  }

  const renderPath = normalizeRoutedPath(rawRenderPath);
  const svgPath = normalizeRoutedPath(rawSvgPath);
  let pathname = incomingUrl.pathname;
  let expectedPrefix = incomingUrl.pathname.startsWith(SVG_PATH_PREFIX) ? SVG_PATH_PREFIX : RENDER_PATH_PREFIX;
  if (renderPath) {
    pathname = `${RENDER_PATH_PREFIX}/${renderPath}`;
    expectedPrefix = RENDER_PATH_PREFIX;
  } else if (svgPath) {
    pathname = `${SVG_PATH_PREFIX}/${svgPath}`;
    expectedPrefix = SVG_PATH_PREFIX;
  }

  if (!isSafeResolvedPathname(pathname, expectedPrefix)) {
    return {
      ok: false,
      status: 400,
      error: 'INVALID_RENDER_PATH',
      message: 'Render proxy paths cannot contain traversal segments.',
    };
  }

  const forwardedUrl = new URL(incomingUrl.toString());
  for (const key of INTERNAL_ROUTE_PARAMS) forwardedUrl.searchParams.delete(key);
  return {
    ok: true,
    pathname,
    search: forwardedUrl.search,
  };
};

export const proxyVtE1RenderRequest = async (req, res) => {
  const method = String(req.method || 'GET').toUpperCase();

  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-VT-File-Name, X-VT-Mime-Type',
      'Cache-Control': 'no-store',
    });
    res.end();
    return;
  }

  const resolvedTarget = resolveProxiedRenderTarget(req);
  if (!resolvedTarget.ok) {
    writeJson(res, resolvedTarget.status, {
      ok: false,
      error: resolvedTarget.error,
      message: resolvedTarget.message,
    });
    return;
  }

  const { serviceUrl, timeoutMs } = getRenderProxyConfig();
  if (!serviceUrl) {
    writeJson(res, 503, {
      ok: false,
      error: 'RENDERER_NOT_CONFIGURED',
      message: 'Final video export is not configured for this deployment. Configure VT_E1_RENDER_SERVICE_URL on the web app and deploy the VT_E1 render worker.',
      capabilities: {
        online: false,
        ready: false,
        status: 'unavailable',
        primaryFormat: 'mp4',
        supportedFormats: [],
      },
    });
    return;
  }

  const { pathname, search } = resolvedTarget;
  const targetUrl = new URL(`${pathname}${search}`, `${serviceUrl}/`);
  const serviceOrigin = new URL(`${serviceUrl}/`).origin;
  if (targetUrl.origin !== serviceOrigin || !(targetUrl.pathname === RENDER_PATH_PREFIX || targetUrl.pathname.startsWith(`${RENDER_PATH_PREFIX}/`) || targetUrl.pathname === SVG_PATH_PREFIX || targetUrl.pathname.startsWith(`${SVG_PATH_PREFIX}/`))) {
    writeJson(res, 400, {
      ok: false,
      error: 'INVALID_RENDER_PATH',
      message: 'Render proxy paths cannot contain traversal segments.',
    });
    return;
  }
  const headers = Object.fromEntries(getHeaderEntries(req.headers));
  const sharedSecret = String(process.env.VT_E1_RENDER_SHARED_SECRET || '').trim();
  if (sharedSecret) headers.Authorization = `Bearer ${sharedSecret}`;
  headers['X-VT-Render-Proxy'] = 'viewtube-live';
  headers['X-VT-Render-Proxy-Origin'] = String(process.env.VT_E1_RENDER_PUBLIC_ORIGIN || `https://${req.headers.host || 'viewtube.live'}`);

  const body = ['GET', 'HEAD'].includes(method) ? undefined : await readBody(req);

  let upstream;
  const abortController = new AbortController();
  const timeoutId = setTimeout(() => abortController.abort(), timeoutMs);
  try {
    upstream = await fetch(targetUrl, { method, headers, body, redirect: 'manual', signal: abortController.signal });
  } catch (error) {
    writeJson(res, 502, {
      ok: false,
      error: 'VT_E1_RENDER_SERVICE_UNREACHABLE',
      message: error instanceof Error && error.name === 'AbortError'
        ? `Hosted render worker did not respond within ${Math.round(timeoutMs / 1000)} seconds.`
        : 'Hosted render worker could not be reached. Check the worker deployment and VT_E1_RENDER_SERVICE_URL.',
      capabilities: {
        online: false,
        ready: false,
        status: 'unavailable',
        primaryFormat: 'mp4',
        supportedFormats: [],
      },
    });
    return;
  } finally {
    clearTimeout(timeoutId);
  }

  const responseHeaders = {};
  upstream.headers.forEach((value, key) => {
    if (!HOP_BY_HOP_HEADERS.has(key.toLowerCase())) responseHeaders[key] = value;
  });
  responseHeaders['Cache-Control'] = responseHeaders['Cache-Control'] || 'no-store';

  res.writeHead(upstream.status, responseHeaders);
  if (!upstream.body) {
    res.end();
    return;
  }
  Readable.fromWeb(upstream.body).pipe(res);
};
