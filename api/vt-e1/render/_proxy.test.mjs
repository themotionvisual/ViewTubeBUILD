import assert from 'node:assert/strict';
import test from 'node:test';

const original = {
  serviceUrl: process.env.VT_E1_RENDER_SERVICE_URL,
  fallbackUrl: process.env.RENDER_SERVICE_URL,
  timeout: process.env.VT_E1_RENDER_PROXY_TIMEOUT_MS,
  secret: process.env.VT_E1_RENDER_SHARED_SECRET,
};

const restore = () => {
  for (const [key, value] of Object.entries({
    VT_E1_RENDER_SERVICE_URL: original.serviceUrl,
    RENDER_SERVICE_URL: original.fallbackUrl,
    VT_E1_RENDER_PROXY_TIMEOUT_MS: original.timeout,
    VT_E1_RENDER_SHARED_SECRET: original.secret,
  })) {
    if (typeof value === 'undefined') delete process.env[key];
    else process.env[key] = value;
  }
};

test('render proxy reports a clear unavailable state when a worker is not configured', async () => {
  delete process.env.VT_E1_RENDER_SERVICE_URL;
  delete process.env.RENDER_SERVICE_URL;
  const { proxyVtE1RenderRequest } = await import(`./_proxy.mjs?missing=${Date.now()}`);
  const headers = {};
  let body = '';
  const res = {
    writeHead(status, nextHeaders) {
      this.status = status;
      Object.assign(headers, nextHeaders);
    },
    end(value = '') { body += value; },
  };
  await proxyVtE1RenderRequest({ method: 'GET', url: '/api/vt-e1/render/capabilities', headers: {} }, res);
  const payload = JSON.parse(body);
  assert.equal(res.status, 503);
  assert.equal(payload.error, 'RENDERER_NOT_CONFIGURED');
  assert.equal(payload.capabilities.ready, false);
  assert.equal(headers['Content-Type'], 'application/json; charset=utf-8');
  restore();
});

test('render proxy reconstructs nested paths from Vercel rewrite query params', async () => {
  const { resolveProxiedRenderTarget } = await import(`./_proxy.mjs?rewrite=${Date.now()}`);
  assert.deepEqual(
    resolveProxiedRenderTarget({
      url: '/api/vt-e1/render?__vt_render_path=jobs/abc&download=1',
      headers: { host: 'viewtube.live' },
    }),
    { ok: true, pathname: '/api/vt-e1/render/jobs/abc', search: '?download=1' },
  );
  assert.deepEqual(
    resolveProxiedRenderTarget({
      url: '/api/vt-e1/render-svg-frames?__vt_render_svg_path=frame/12',
      headers: { host: 'viewtube.live' },
    }),
    { ok: true, pathname: '/api/vt-e1/render-svg-frames/frame/12', search: '' },
  );
  assert.deepEqual(
    resolveProxiedRenderTarget({
      url: '/api/vt-e1/render/capabilities?foo=bar',
      headers: { host: 'viewtube.live' },
    }),
    { ok: true, pathname: '/api/vt-e1/render/capabilities', search: '?foo=bar' },
  );
  restore();
});

test('render proxy rejects traversal in routed path query params', async () => {
  const { resolveProxiedRenderTarget } = await import(`./_proxy.mjs?traversal=${Date.now()}`);
  const traversalUrls = [
    '/api/vt-e1/render?__vt_render_path=../../secret',
    '/api/vt-e1/render?__vt_render_path=jobs/../../../admin',
    '/api/vt-e1/render?__vt_render_path=%2e%2e/%2e%2e/secret',
    '/api/vt-e1/render?__vt_render_path=%252e%252e/secret',
    `/api/vt-e1/render?__vt_render_path=${encodeURIComponent('..\\\\..\\\\secret')}`,
    '/api/vt-e1/render-svg-frames?__vt_render_svg_path=../etc/passwd',
    '/api/vt-e1/render/../../secret',
  ];
  for (const url of traversalUrls) {
    const resolved = resolveProxiedRenderTarget({ url, headers: { host: 'viewtube.live' } });
    assert.equal(resolved.ok, false, url);
    assert.equal(resolved.status, 400, url);
    assert.equal(resolved.error, 'INVALID_RENDER_PATH', url);
  }
  restore();
});

test('render proxy returns HTTP 400 for traversal attempts before proxying', async () => {
  process.env.VT_E1_RENDER_SERVICE_URL = 'https://worker.example.com';
  const fetchMock = async () => {
    throw new Error('proxy must not fetch a traversal path');
  };
  const originalFetch = globalThis.fetch;
  globalThis.fetch = fetchMock;
  try {
    const { proxyVtE1RenderRequest } = await import(`./_proxy.mjs?reject=${Date.now()}`);
    let body = '';
    const res = {
      writeHead(status) { this.status = status; },
      end(value = '') { body += value; },
    };
    await proxyVtE1RenderRequest({
      method: 'GET',
      url: '/api/vt-e1/render?__vt_render_path=../../secret',
      headers: { host: 'viewtube.live' },
    }, res);
    const payload = JSON.parse(body);
    assert.equal(res.status, 400);
    assert.equal(payload.error, 'INVALID_RENDER_PATH');
  } finally {
    globalThis.fetch = originalFetch;
    restore();
  }
});

test('render proxy trims worker URLs and exposes only server-side configuration', async () => {
  process.env.VT_E1_RENDER_SERVICE_URL = 'https://worker.example.com///';
  process.env.VT_E1_RENDER_PROXY_TIMEOUT_MS = '9000';
  process.env.VT_E1_RENDER_SHARED_SECRET = 'secret';
  const { getRenderProxyConfig } = await import(`./_proxy.mjs?configured=${Date.now()}`);
  assert.deepEqual(getRenderProxyConfig(), {
    serviceUrl: 'https://worker.example.com',
    timeoutMs: 9000,
    hasSharedSecret: true,
  });
  restore();
});
