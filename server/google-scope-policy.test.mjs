import assert from "node:assert/strict";
import test from "node:test";
import {
  GOOGLE_API_SCOPES,
  assertGoogleScopes,
  resolveGoogleScopeRequirement,
} from "./google-scope-policy.mjs";

const scope = GOOGLE_API_SCOPES;

test("YouTube Data API reads require the read-only scope", () => {
  assert.deepEqual(
    resolveGoogleScopeRequirement("https://www.googleapis.com/youtube/v3/videos?id=abc", "GET"),
    { allOf: [scope.youtubeReadonly], anyOf: [] },
  );
});

test("YouTube Data API writes require force-ssl", () => {
  assert.deepEqual(
    resolveGoogleScopeRequirement("https://www.googleapis.com/youtube/v3/videos?part=snippet", "PUT"),
    { allOf: [scope.youtubeForceSsl], anyOf: [] },
  );
});

test("YouTube video uploads require the upload scope", () => {
  assert.deepEqual(
    resolveGoogleScopeRequirement("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable", "POST"),
    { allOf: [scope.youtubeUpload], anyOf: [] },
  );
});

test("thumbnail writes accept either legacy force-ssl or upload capability", () => {
  assert.deepEqual(
    resolveGoogleScopeRequirement("https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=abc", "POST"),
    { allOf: [], anyOf: [scope.youtubeUpload, scope.youtubeForceSsl] },
  );
});

test("Analytics requests require read-only Analytics permission", () => {
  assert.deepEqual(
    resolveGoogleScopeRequirement("https://youtubeanalytics.googleapis.com/v2/reports?metrics=views", "GET"),
    { allOf: [scope.analyticsReadonly], anyOf: [] },
  );
});

test("Reporting API requests require the registered Analytics read scope", () => {
  assert.deepEqual(
    resolveGoogleScopeRequirement("https://youtubereporting.googleapis.com/v1/jobs", "POST"),
    { allOf: [scope.analyticsReadonly], anyOf: [] },
  );
});

test("scope assertion requires every allOf scope", () => {
  assert.throws(
    () => assertGoogleScopes([scope.youtubeReadonly], { allOf: [scope.analyticsReadonly], anyOf: [] }),
    (error) => error.statusCode === 403 && error.code === "MISSING_GOOGLE_SCOPE",
  );
});

test("scope assertion accepts one of the anyOf scopes", () => {
  assert.doesNotThrow(() => assertGoogleScopes(
    [scope.youtubeForceSsl],
    { allOf: [], anyOf: [scope.youtubeUpload, scope.youtubeForceSsl] },
  ));
});

test("scope assertion rejects when no alternative scope was granted", () => {
  assert.throws(
    () => assertGoogleScopes([], { allOf: [], anyOf: [scope.youtubeUpload, scope.youtubeForceSsl] }),
    (error) => error.statusCode === 403 && error.code === "MISSING_GOOGLE_SCOPE",
  );
});

test("unknown Google API routes fail closed instead of bypassing scope policy", () => {
  assert.throws(
    () => resolveGoogleScopeRequirement("https://www.googleapis.com/drive/v3/files", "GET"),
    (error) => error.code === "GOOGLE_SCOPE_POLICY_UNMAPPED" && error.statusCode === 403,
  );
});


test("YouTube comments.list reads require force-ssl rather than the generic read-only scope", () => {
  assert.deepEqual(
    resolveGoogleScopeRequirement("https://www.googleapis.com/youtube/v3/comments?part=snippet&parentId=comment-1", "GET"),
    { allOf: [scope.youtubeForceSsl], anyOf: [] },
  );
});

test("YouTube commentThreads.list reads require force-ssl rather than the generic read-only scope", () => {
  assert.deepEqual(
    resolveGoogleScopeRequirement("https://www.googleapis.com/youtube/v3/commentThreads?part=snippet&videoId=video-1", "GET"),
    { allOf: [scope.youtubeForceSsl], anyOf: [] },
  );
});


test("YouTube captions.list reads accept force-ssl or partner scope", () => {
  assert.deepEqual(
    resolveGoogleScopeRequirement("https://www.googleapis.com/youtube/v3/captions?part=snippet&videoId=video-1", "GET"),
    { allOf: [], anyOf: [scope.youtubeForceSsl, scope.youtubePartner] },
  );
});
