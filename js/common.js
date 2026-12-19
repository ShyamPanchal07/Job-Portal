/**
 * Shared helpers — fetch + alerts used across portal pages.
 */
(function () {
  const alertBoxId = "__portalAlerts";

  function ensureAlertMount() {
    let el = document.getElementById(alertBoxId);
    if (!el) {
      el = document.createElement("div");
      el.id = alertBoxId;
      el.style.cssText =
        "position:fixed;top:92px;right:16px;z-index:200;max-width:360px;display:flex;flex-direction:column;gap:8px;";
      document.body.appendChild(el);
    }
    return el;
  }

  window.Portal = window.Portal || {};
  Portal.toast = function (message, kind) {
    const mount = ensureAlertMount();
    const msg = document.createElement("div");
    msg.className = "alert " + (kind === "ok" ? "ok" : "err");
    msg.textContent = message;
    mount.appendChild(msg);
    setTimeout(function () {
      msg.style.opacity = "0";
      msg.style.transition = "opacity .35s";
      setTimeout(function () {
        msg.remove();
      }, 400);
    }, 4200);
  };

  Portal.escapeHtml =
    Portal.escapeHtml ||
    function (s) {
      return String(s == null ? "" : s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/"/g, "&quot;");
    };

  /**
   * @param {string} url - relative to portal root e.g. "php/session-status.php"
   * @param {RequestInit} opts
   */
  Portal.fetchJson = async function (url, opts) {
    const def = Object.assign({ credentials: "same-origin" }, opts || {});
    const res = await fetch(url, def);
    const resText = await res.text();
    let data = null;
    try {
      data = resText ? JSON.parse(resText) : null;
    } catch (_) {
      data = null;
    }

    // Fix: prevent "Unexpected end of JSON input" by handling empty/non-JSON responses safely.
    // Backend APIs must always respond JSON; if not, we surface a clear error message.
    if (data === null) {
      const peek = (resText || "").trim().slice(0, 140);
      const msg =
        peek !== ""
          ? "Server returned non-JSON response. " + peek
          : "Empty response from server (expected JSON).";
      if (!res.ok) {
        const err = new Error(msg);
        err.status = res.status;
        err.raw = resText;
        throw err;
      }
      throw new Error(msg);
    }

    if (!res.ok) {
      const err = new Error(
        data && data.message ? data.message : "Request failed (" + res.status + ")"
      );
      err.status = res.status;
      err.raw = data;
      throw err;
    }
    return data;
  };

  // Mobile nav toggle (home page menu)
  document.addEventListener("click", function (e) {
    const btn = e.target && e.target.closest ? e.target.closest("[data-nav-toggle]") : null;
    if (!btn) return;
    const header = btn.closest(".nav");
    if (!header) return;
    header.classList.toggle("nav-open");
  });

  Portal.setInnerLoading = function (el, loading) {
    if (!el) return;
    if (loading) {
      el.dataset._html = el.innerHTML;
      el.innerHTML =
        '<div class="loading-skel" style="height:160px;"></div>';
    } else if (el.dataset._html) {
      el.innerHTML = el.dataset._html;
      delete el.dataset._html;
    }
  };
})();
