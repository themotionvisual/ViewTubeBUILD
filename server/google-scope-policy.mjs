export const GOOGLE_API_SCOPES = Object.freeze({
  youtubeReadonly: "https://www.googleapis.com/auth/youtube.readonly",
  youtubeForceSsl: "https://www.googleapis.com/auth/youtube.force-ssl",
  youtubeUpload: "https://www.googleapis.com/auth/youtube.upload",
  youtubePartner: "https://www.googleapis.com/auth/youtubepartner",
  analyticsReadonly: "https://www.googleapis.com/auth/yt-analytics.readonly",
  analyticsMonetary: "https://www.googleapis.com/auth/yt-analytics-monetary.readonly",
});

const requirement = (allOf = [], anyOf = []) => ({
  allOf: [...allOf],
  anyOf: [...anyOf],
});

const unmapped = (url) => {
  const error = new Error(`Google API route is not covered by the local OAuth scope policy: ${url.origin}${url.pathname}`);
  error.statusCode = 403;
  error.code = "GOOGLE_SCOPE_POLICY_UNMAPPED";
  return error;
};

export const resolveGoogleScopeRequirement = (input, method = "GET") => {
  const url = input instanceof URL ? input : new URL(String(input));
  const verb = String(method || "GET").toUpperCase();

  if (url.hostname === "www.googleapis.com") {
    if (url.pathname.startsWith("/upload/youtube/v3/videos")) {
      return requirement([GOOGLE_API_SCOPES.youtubeUpload]);
    }
    if (url.pathname.startsWith("/upload/youtube/v3/thumbnails/set")) {
      return requirement([], [GOOGLE_API_SCOPES.youtubeUpload, GOOGLE_API_SCOPES.youtubeForceSsl]);
    }
    if (url.pathname === "/youtube/v3/comments" || url.pathname === "/youtube/v3/commentThreads") {
      return requirement([GOOGLE_API_SCOPES.youtubeForceSsl]);
    }
    if (url.pathname === "/youtube/v3/captions") {
      return requirement([], [GOOGLE_API_SCOPES.youtubeForceSsl, GOOGLE_API_SCOPES.youtubePartner]);
    }
    if (url.pathname.startsWith("/youtube/v3/")) {
      return verb === "GET"
        ? requirement([GOOGLE_API_SCOPES.youtubeReadonly])
        : requirement([GOOGLE_API_SCOPES.youtubeForceSsl]);
    }
    throw unmapped(url);
  }

  if (url.hostname === "youtubeanalytics.googleapis.com" && /^\/v2\/reports\/?$/.test(url.pathname)) {
    return requirement([GOOGLE_API_SCOPES.analyticsReadonly]);
  }

  if (url.hostname === "youtubereporting.googleapis.com" && url.pathname.startsWith("/v1/")) {
    return requirement([GOOGLE_API_SCOPES.analyticsReadonly]);
  }


  throw unmapped(url);
};

export const assertGoogleScopes = (grantedScopes, required) => {
  const granted = new Set(Array.isArray(grantedScopes) ? grantedScopes : []);
  const allOf = Array.isArray(required?.allOf) ? required.allOf : [];
  const anyOf = Array.isArray(required?.anyOf) ? required.anyOf : [];
  const missing = allOf.filter((scope) => !granted.has(scope));
  const anySatisfied = anyOf.length === 0 || anyOf.some((scope) => granted.has(scope));

  if (missing.length || !anySatisfied) {
    const requiredText = [...allOf, ...(anyOf.length ? [`one of: ${anyOf.join(", ")}`] : [])];
    const error = new Error("Reconnect Google and grant the permissions required for this action.");
    error.statusCode = 403;
    error.code = "MISSING_GOOGLE_SCOPE";
    error.requiredScopes = requiredText;
    error.missingScopes = [...missing, ...(!anySatisfied ? anyOf : [])];
    throw error;
  }
};
