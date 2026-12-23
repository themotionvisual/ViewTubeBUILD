/// <reference types="vite/client" />

import {
  beginAccountIntent,
  isAccountServerUnavailableError,
  isUnifiedAccountServerEnabled,
} from "../account/accountCoordinator"
import {
  AUTH_SERVER_REQUIRED,
  AuthTransportError,
  parseImplicitGrantFragment,
  readAuthRuntimeEnvironment,
  resolveAuthTransport,
  shouldPersistImplicitGrant,
  type AuthCredentialState,
  type AuthTransport,
} from "./authPolicy"

const KEY_VT_AUTH = 'vt_auth';
const KEY_SESSION_LEGACY = 'vt_session';
const KEY_CREDENTIAL_STATE = 'vt_auth_state';
let cachedAuthObj: Record<string, unknown> | null = null;

const getAuthObj = (): Record<string, unknown> => {
  if (cachedAuthObj) return cachedAuthObj;
  try {
    cachedAuthObj = JSON.parse(localStorage.getItem(KEY_VT_AUTH) || '{}');
  } catch {
    cachedAuthObj = {};
  }
  return cachedAuthObj ?? {};
};

const updateAuthObj = (updates: any) => {
  const current = getAuthObj();
  cachedAuthObj = { ...current, ...updates };
  localStorage.setItem(KEY_VT_AUTH, JSON.stringify(cachedAuthObj));
  window.dispatchEvent(new Event('vt_auth_changed'));
};

const LEGACY_CLIENT_ID_FALLBACK = '365513395077-1cpc5mgn763t62ggcujkgbiv11rdbhsv.apps.googleusercontent.com';

let hasMigratedLegacySession = false;

/**
 * Task 7 — the single transport decision. The unified account server wins when
 * configured; the legacy implicit grant is an opt-in, non-production escape
 * hatch; otherwise there is no way to authenticate and `login` says so instead
 * of silently persisting a Google token in localStorage.
 */
export const getAuthTransport = (): AuthTransport => {
  const environment = readAuthRuntimeEnvironment()
  return resolveAuthTransport({
    ...environment,
    unifiedServerEnabled: isUnifiedAccountServerEnabled(),
  })
}

const isLegacyTransportActive = (): boolean => getAuthTransport() === "legacy_implicit"

/**
 * Task 7 follow-up — stop refusing to *read* a legacy token and start removing
 * it. Refusing to expose `vt_auth.accessToken` outside the legacy transport only
 * hides the credential; the string stays in localStorage where any script on the
 * origin can read it, and a later opt-in to the escape hatch would resurrect it.
 *
 * This runs on load whenever the active transport is the account server, and is
 * exported so sign-in and sign-out can call it explicitly.
 */
export const purgeLegacyCredentials = (): number => {
  if (typeof window === 'undefined') return 0
  let removed = 0
  for (const key of [KEY_VT_AUTH, KEY_SESSION_LEGACY, 'yt_access_token', 'yt_oauth_code']) {
    try {
      if (localStorage.getItem(key) !== null) {
        localStorage.removeItem(key)
        removed += 1
      }
    } catch {
      // Storage may be unavailable (private mode, quota); nothing to purge.
    }
  }
  cachedAuthObj = null
  if (removed > 0) window.dispatchEvent(new Event('vt_auth_changed'))
  return removed
}

/** Only the account server is a permanent transport; the escape hatch keeps its own token. */
const purgeLegacyCredentialsIfServerTransport = (): void => {
  if (getAuthTransport() === 'server') purgeLegacyCredentials()
}

const writeCredentialState = (state: AuthCredentialState, reason?: string) => {
  try {
    localStorage.setItem(KEY_CREDENTIAL_STATE, JSON.stringify({ state, reason: reason ?? null, at: Date.now() }))
  } catch {
    // Storage is best-effort; the in-memory session still works.
  }
  window.dispatchEvent(new Event('vt_auth_changed'))
}

/** Called when a Google call proves the stored credential is gone, not the account. */
export const markReconnectRequired = (reason: string): void => {
  writeCredentialState('reconnect_required', reason)
}

export const clearCredentialState = (): void => {
  try {
    localStorage.removeItem(KEY_CREDENTIAL_STATE)
  } catch {
    // ignore
  }
}

export const getCredentialState = (): { state: AuthCredentialState; reason: string | null; at: number | null } => {
  try {
    const raw = localStorage.getItem(KEY_CREDENTIAL_STATE)
    if (!raw) return { state: 'disconnected', reason: null, at: null }
    const parsed = JSON.parse(raw) as { state?: AuthCredentialState; reason?: string | null; at?: number } | null
    const state = parsed?.state === 'connected' || parsed?.state === 'reconnect_required' ? parsed.state : 'disconnected'
    return { state, reason: parsed?.reason ?? null, at: Number(parsed?.at) || null }
  } catch {
    return { state: 'disconnected', reason: null, at: null }
  }
}

export interface AuthSessionMeta {
  source: 'implicit' | 'legacy_redirect' | null;
  expiresAt: number | null;
  hasRefreshToken: boolean;
  clientId: string | null;
}

export interface UnifiedAuthContract {
  login: (mode?: 'popup' | 'redirect') => Promise<void>;
  logout: () => void;
  isAuthenticated: () => boolean;
  getAccessToken: () => string | null;
  getSessionMeta: () => AuthSessionMeta;
}

export function generateRandomString(length: number) {
  const array = new Uint32Array(Math.ceil(length / 2));
  window.crypto.getRandomValues(array);
  return Array.from(array, (dec) => ('0' + dec.toString(16)).substr(-2)).join('').substr(0, length);
}

export async function generateCodeChallenge(codeVerifier: string) {
  const encoder = new TextEncoder();
  const data = encoder.encode(codeVerifier);
  const digest = await window.crypto.subtle.digest('SHA-256', data);
  const digestArray = new Uint8Array(digest);
  let binary = '';
  for (let i = 0; i < digestArray.byteLength; i++) {
    binary += String.fromCharCode(digestArray[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

const getConfiguredClientId = () => {
  return (
    localStorage.getItem('yt_google_client_id') ||
    localStorage.getItem('vt_google_client_id') ||
    import.meta.env.VITE_GOOGLE_CLIENT_ID ||
    LEGACY_CLIENT_ID_FALLBACK
  );
};

const migrateLegacySessionIfNeeded = () => {
  if (hasMigratedLegacySession) return;
  hasMigratedLegacySession = true;

  // The legacy blob is only honoured while the legacy transport is explicitly
  // active. Otherwise it is deleted rather than migrated, so an old token cannot
  // outlive the flow that created it.
  if (!isLegacyTransportActive()) {
    try { localStorage.removeItem(KEY_SESSION_LEGACY); } catch { /* ignore */ }
    return;
  }

  const currentAuth = getAuthObj();
  if (currentAuth.accessToken) return;

  try {
    const legacyRaw = localStorage.getItem(KEY_SESSION_LEGACY);
    if (!legacyRaw) return;

    const legacy = JSON.parse(legacyRaw) as { accessToken?: string; expiresAt?: number } | null;
    if (!legacy?.accessToken) return;

    const expiresAt = Number(legacy.expiresAt || 0);
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
      localStorage.removeItem(KEY_SESSION_LEGACY);
      return;
    }

    updateAuthObj({
      accessToken: legacy.accessToken,
      tokenExpiry: expiresAt
    });
  } catch {
    // Ignore malformed legacy payloads.
  }
};

const getExpiry = (): number => {
  const auth = getAuthObj();
  const parsed = Number(auth.tokenExpiry);
  return Number.isFinite(parsed) ? parsed : 0;
};

const isTokenFresh = (token: string | null) => {
  if (!token) return false;
  const expiry = getExpiry();
  if (!expiry) return true;
  return expiry > Date.now() + 30 * 1000;
};

const setImplicitSession = (accessToken: string, expiresInSeconds: number) => {
  if (!shouldPersistImplicitGrant(getAuthTransport())) {
    console.warn('[AuthSession] Refused to store a Google access token: the implicit grant is disabled.');
    return;
  }
  const expiryTime = Date.now() + expiresInSeconds * 1000;
  updateAuthObj({
    accessToken,
    tokenExpiry: expiryTime
  });
  writeCredentialState('connected');
};

// Mobile browsers routinely block popups or open them as tabs that lose the
// opener relationship, so the popup+postMessage handshake times out and Sync
// looks broken to the user. Redirect mode threads through the same OAuth flow
// without needing a live opener window.
const shouldPreferRedirectFlow = (): boolean => {
  if (typeof window === "undefined" || !window.matchMedia) return false
  try {
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches
    const narrowViewport = window.matchMedia("(max-width: 760px)").matches
    return coarsePointer || narrowViewport
  } catch {
    return false
  }
}

/**
 * Implicit Grant Flow — works entirely client-side, no backend needed.
 * Opens a popup or redirects to Google, user authenticates, Google redirects back with token in the URL hash.
 */
export const login = async (mode?: 'popup' | 'redirect'): Promise<void> => {
  const effectiveMode: 'popup' | 'redirect' =
    mode || (shouldPreferRedirectFlow() ? 'redirect' : 'popup')
  const transport = getAuthTransport()

  if (transport === 'server') {
    try {
      await beginAccountIntent('connect_channel')
      clearCredentialState()
      return
    } catch (error) {
      if (!isAccountServerUnavailableError(error)) {
        throw error
      }
      // A transport failure is not permission to start a second auth system.
      // Falling back to the implicit grant here is exactly how the browser ended
      // up holding revocable-grant tokens that the server could not revoke.
      console.error("[AuthSession] Unified account server unavailable. No fallback transport exists.")
      markReconnectRequired('account_server_unavailable')
      throw new AuthTransportError('AUTH_SERVER_UNAVAILABLE', 'The account server is unavailable. Try again once it is reachable.')
    }
  }

  if (transport === 'none') {
    throw new AuthTransportError(
      AUTH_SERVER_REQUIRED,
      'Sign-in requires the account server. The browser-only OAuth flow has been removed.',
    )
  }

  migrateLegacySessionIfNeeded();

  const clientId = getConfiguredClientId();
  if (!clientId) {
    throw new Error('Google Client ID is not set. Please provide it in Settings.');
  }

  // Clear any existing token.
  if (window.name !== 'oauth_popup') {
    updateAuthObj({ accessToken: null, tokenExpiry: null });
  }

  const redirectUri = `${window.location.origin}`;
  const state = generateRandomString(32);

  // Canonical ViewTube OAuth scope set — must match Google Cloud Console and the
  // consent screen shown during verification. Do not add broader scopes (e.g. the
  // catch-all `youtube` scope) without an implemented, user-facing feature that
  // requires them; Google's OAuth verification policy requires narrowest-fit scopes.
  const scopes = [
    'openid',
    'profile',
    'email',
    'https://www.googleapis.com/auth/youtube.readonly',        // channel/video metadata
    'https://www.googleapis.com/auth/youtube.force-ssl',       // Comment Responder (comments.insert)
    'https://www.googleapis.com/auth/youtube.upload',          // Upload Manager (videos.insert)
    'https://www.googleapis.com/auth/yt-analytics.readonly',   // analytics dashboards
    'https://www.googleapis.com/auth/yt-analytics-monetary.readonly', // revenue analytics
  ].join(' ');

  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.append('client_id', clientId);
  authUrl.searchParams.append('redirect_uri', redirectUri);
  authUrl.searchParams.append('response_type', 'token');
  authUrl.searchParams.append('scope', scopes);
  authUrl.searchParams.append('state', state);
  authUrl.searchParams.append('include_granted_scopes', 'true');
  authUrl.searchParams.append('prompt', 'consent');

  if (effectiveMode === 'redirect') {
    window.location.href = authUrl.toString();
    return new Promise(() => {}); // Will be reloaded by redirect
  }

  return new Promise((resolve, reject) => {
    const popup = window.open(authUrl.toString(), 'oauth_popup', 'width=600,height=700');
    if (!popup) {
      reject(new Error('Popup was blocked. Please allow popups for this site.'));
      return;
    }

    let settled = false;
    let pollTimer: ReturnType<typeof setInterval> | null = null;
    let timeoutTimer: ReturnType<typeof setTimeout> | null = null;

    const cleanup = () => {
      settled = true;
      window.removeEventListener('message', handleMessage);
      window.removeEventListener('storage', handleStorage);
      if (pollTimer !== null) clearInterval(pollTimer);
      if (timeoutTimer !== null) clearTimeout(timeoutTimer);
      try { popup.close(); } catch { /* ignore — COOP may block closing a severed popup */ }
    };

    // The popup writes the token straight to localStorage before it tries to
    // postMessage/close. Reading it back is COOP-proof: localStorage is shared
    // across same-origin windows regardless of whether the opener link survives
    // Google's Cross-Origin-Opener-Policy. Force a fresh read past the cache.
    const readFreshToken = (): string | null => {
      cachedAuthObj = null;
      const token = getAuthObj().accessToken;
      if (typeof token !== 'string' || !token) return null;
      return isTokenFresh(token) ? token : null;
    };

    const finishIfTokenPresent = (): boolean => {
      if (settled) return true;
      const token = readFreshToken();
      if (!token) return false;
      cleanup();
      resolve();
      return true;
    };

    // Primary, COOP-resilient signal: the token appearing in localStorage.
    const handleStorage = (event: StorageEvent) => {
      if (event.key === KEY_VT_AUTH) finishIfTokenPresent();
    };

    // Best-effort fast path when the opener relationship survives.
    const handleMessage = (event: MessageEvent) => {
      if (settled) return;
      if (event.origin !== window.location.origin) return;

      if (event.data?.type === 'OAUTH_IMPLICIT_SUCCESS') {
        setImplicitSession(event.data.access_token, Number(event.data.expires_in || 3600));
        cleanup();
        resolve();
      } else if (event.data?.type === 'OAUTH_IMPLICIT_ERROR') {
        cleanup();
        reject(new Error(event.data.error || 'Authentication failed'));
      }
    };

    window.addEventListener('message', handleMessage);
    window.addEventListener('storage', handleStorage);

    // Poll as a backstop: storage events don't always fire (same-process popups,
    // Safari quirks), and this is also how we notice the user closing the popup.
    pollTimer = setInterval(() => {
      if (finishIfTokenPresent()) return;
      let popupClosed = false;
      try { popupClosed = popup.closed; } catch { /* COOP can throw on access */ }
      if (popupClosed) {
        // Give any in-flight token write one last chance before giving up.
        if (finishIfTokenPresent()) return;
        cleanup();
        reject(new Error('LOGIN_ABORTED'));
      }
    }, 400);

    // Absolute ceiling so a stuck popup can never hang the boot promise forever.
    timeoutTimer = setTimeout(() => {
      if (finishIfTokenPresent()) return;
      cleanup();
      reject(new Error('LOGIN_ABORTED'));
    }, 3 * 60 * 1000);
  });
};

// vt-2199 — Removed the `loginWithPkcePopup` alias. It described this
// implementation as "PKCE Popup" but `login` runs the OAuth 2.0 **implicit**
// grant (`response_type=token`), which is not PKCE. The alias is a security
// documentation hazard: an auditor reading `loginWithPkcePopup(...)` in a
// call site would incorrectly conclude PKCE is in use. Governance test
// `accountSurfaceGovernance.test.ts` already asserts no source file
// references the old name, so the alias has no callers and is safe to drop.
//
// If PKCE is later implemented, add a new export with an accurate name
// (e.g. `loginWithGooglePkcePopup`) — do not resurrect the misleading name.

export const getAccessToken = (): string | null => {
  // The provider token is only readable while the legacy transport is active.
  // Server-owned sessions never expose a Google token to the browser.
  if (!isLegacyTransportActive()) return null;
  migrateLegacySessionIfNeeded();
  const token = getAuthObj().accessToken;
  if (typeof token !== 'string') return null;
  return isTokenFresh(token) ? token : null;
};

export const getValidAccessToken = async (): Promise<string | null> => {
  const token = getAccessToken();
  const expiry = getExpiry();
  
  if (!token) return null;
  
  if (expiry && Date.now() > expiry) {
    console.warn("YouTube access token has expired.");
    return null; // Force re-authentication
  }
  
  return token;
};

export const isAuthenticated = (): boolean => {
  return !!getAccessToken();
};

export const logout = (): void => {
  cachedAuthObj = null;
  localStorage.removeItem(KEY_VT_AUTH);
  localStorage.removeItem(KEY_SESSION_LEGACY);
  localStorage.removeItem(KEY_CREDENTIAL_STATE);
  window.dispatchEvent(new Event('vt_auth_changed'));
};

export const getSessionMeta = (): AuthSessionMeta => {
  migrateLegacySessionIfNeeded();

  const auth = getAuthObj();
  const token = isLegacyTransportActive() ? auth.accessToken || null : null;
  const expiresAt = getExpiry() || null;
  const hasRefreshToken = !!auth.refreshToken;
  const source: AuthSessionMeta['source'] = token ? 'implicit' : null;

  return {
    source,
    expiresAt,
    hasRefreshToken,
    clientId: getConfiguredClientId() || null,
  };
};

export const unifiedAuth: UnifiedAuthContract = {
  login,
  logout,
  isAuthenticated,
  getAccessToken,
  getSessionMeta,
};

// --- REDIRECT RETURN HANDLING -------------------------------------------------
//
// Runs once per page load. It is a function rather than an inline block so a
// discarded fragment can stop processing without a top-level `return`.
export const handleRedirectReturn = (): void => {
  if (typeof window === 'undefined') return;

  window.addEventListener('storage', (event: StorageEvent) => {
    if (event.key === KEY_VT_AUTH) cachedAuthObj = null;
  });

  const hash = window.location.hash;
  const fragment = parseImplicitGrantFragment(hash);

  // A token in the fragment is a finding, not a session. When the transport that
  // produced it is inactive the token is dropped, the URL is cleaned, and
  // nothing is written to storage.
  if (fragment?.accessToken) {
    if (!shouldPersistImplicitGrant(getAuthTransport())) {
      console.warn('[AuthSession] Discarded a Google access token from the URL fragment: the implicit grant is disabled.');
      window.history.replaceState(null, '', window.location.pathname);
      try { window.close(); } catch { /* ignore */ }
      return;
    }

    setImplicitSession(fragment.accessToken, fragment.expiresIn);
    if (window.opener) {
      window.opener.postMessage({
        type: 'OAUTH_IMPLICIT_SUCCESS',
        access_token: fragment.accessToken,
        expires_in: String(fragment.expiresIn),
      }, window.location.origin);
    }
    window.history.replaceState(null, '', window.location.pathname);
    try { window.close(); } catch { /* ignore */ }
  }

  if (fragment?.error) {
    if (window.opener) {
      window.opener.postMessage({
        type: 'OAUTH_IMPLICIT_ERROR',
        error: fragment.error,
      }, window.location.origin);
    }
    try { window.close(); } catch { /* ignore */ }
  }

  // Legacy code-based redirects. The code is not a session: the server exchanges
  // it, so the browser only needs to report that it came back. The code is never
  // parked in localStorage.
  const urlParams = new URLSearchParams(window.location.search);
  const code = urlParams.get('code');
  const queryError = urlParams.get('error');

  if (code || queryError) {
    if (window.opener) {
      if (code) window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', code }, window.location.origin);
      if (queryError) window.opener.postMessage({ type: 'OAUTH_AUTH_ERROR', error: queryError }, window.location.origin);
    }
    try { window.close(); } catch { /* ignore */ }
  }
};

if (typeof window !== 'undefined') {
  purgeLegacyCredentialsIfServerTransport()
  handleRedirectReturn();
}
