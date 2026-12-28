/**
 * Static-site / GitHub Pages safe OIDC broker client.
 *
 * Confidential OIDC flows (such as https://oauth.telegram.org) require a
 * server-side client_secret that MUST NEVER be embedded in static HTML/JS
 * bundles or GitHub Pages builds. Point `data-oidc-broker-url` at a trusted
 * backend broker (e.g. AegisBot / Jarvis Hub) that handles code exchange.
 */
(function () {
  const SKIP_PARAMS = ["logout", "choose", "breakglass", "local", "oidc_code", "oidc_error"];

  function shouldSkipAutoSso(params) {
    return (
      SKIP_PARAMS.some((k) => params.has(k)) ||
      sessionStorage.getItem("oidc_broker_auto_attempted") === "1"
    );
  }

  async function initBrokerGate() {
    const gate = document.getElementById("oidc-broker-gate");
    if (!gate) return;
    const brokerUrl = (gate.getAttribute("data-oidc-broker-url") || "").replace(/\/+$/, "");
    if (!brokerUrl) return;

    const params = new URLSearchParams(window.location.search);
    let config;
    try {
      const resp = await fetch(`${brokerUrl}/api/auth/oidc/config`, {
        credentials: "include",
      });
      if (!resp.ok) return;
      config = await resp.json();
    } catch {
      return;
    }

    const providers = Array.isArray(config.oidc_providers) ? config.oidc_providers : [];
    const primary = config.telegram_auto_sso ? providers.find((p) => p.id === "telegram") : null;
    if (primary && !shouldSkipAutoSso(params)) {
      sessionStorage.setItem("oidc_broker_auto_attempted", "1");
      // @allow-window-location — full-page redirect required to start OIDC login flow
      window.location.href = `${brokerUrl}${primary.login_path}`;
      return;
    }

    gate.replaceChildren();
    for (const provider of providers) {
      const btn = document.createElement("a");
      btn.className = "oidc-provider-btn";
      btn.href = `${brokerUrl}${provider.login_path}`;
      btn.textContent = provider.name || provider.id;
      gate.appendChild(btn);
    }
  }

  document.addEventListener("DOMContentLoaded", initBrokerGate);
})();
