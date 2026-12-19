/**
 * Navbar auth labels — swaps links after session check.
 */
(function () {
  document.addEventListener("DOMContentLoaded", async function () {
    var holder = document.getElementById("nav-auth-slot");
    if (!holder || !Portal.fetchJson) return;
    try {
      var st = await Portal.fetchJson("php/session-status.php");
      if (st.logged_in) {
        holder.innerHTML =
          '<span class="text-muted" style="font-size:.85rem;margin-right:.5rem;">Hi, ' +
          Portal.escapeHtml(st.user.name.split(" ")[0]) +
          '</span>' +
          '<a class="btn btn-ghost btn-sm" href="user-dashboard.html">Dashboard</a>' +
          '<a class="btn btn-primary btn-sm" href="php/logout.php">Logout</a>';
      }
    } catch (_) {}
  });

  window.Portal = window.Portal || {};
  Portal.escapeHtml = Portal.escapeHtml || function (s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/"/g, "&quot;");
  };
})();
