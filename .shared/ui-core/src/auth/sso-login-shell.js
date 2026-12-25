/**
 * Centralized zero-build Auto-SSO sessionStorage helper for non-React HTML auth pages.
 * Skips automatic redirect when ?logout=1, ?choose=1, ?breakglass=1, ?local=1, or OIDC callback params exist.
 */
(function (global) {
  const SKIP_KEYS = ["logout", "choose", "breakglass", "local"];
  const CALLBACK_KEYS = ["oidc_code", "oidc_error", "code", "error"];

  function shouldSkipAutoSso(search) {
    const params = new URLSearchParams(search || global.location.search);
    if (SKIP_KEYS.some((k) => params.get(k) === "1")) return true;
    if (CALLBACK_KEYS.some((k) => params.has(k))) return true;
    return false;
  }

  function startAutoSso(options) {
    const appKey = (options && options.appKey) || "app";
    const loginUrl = options && options.loginUrl;
    const delayMs = (options && typeof options.delayMs === "number") ? options.delayMs : 180;
    const storageKey = "faserf_auto_sso_attempted_" + appKey;

    if (!loginUrl || shouldSkipAutoSso()) return { started: false, cancel: function () {} };

    try {
      if (global.sessionStorage.getItem(storageKey) === "1") {
        return { started: false, cancel: function () {} };
      }
      global.sessionStorage.setItem(storageKey, "1");
    } catch (_) {
      // ignore storage errors in restricted contexts
    }

    const timer = global.setTimeout(function () {
      global.location.assign(loginUrl);
    }, delayMs);

    return {
      started: true,
      cancel: function () {
        global.clearTimeout(timer);
      },
    };
  }

  global.FaserfSsoShell = {
    shouldSkipAutoSso: shouldSkipAutoSso,
    startAutoSso: startAutoSso,
  };
})(typeof window !== "undefined" ? window : globalThis);
