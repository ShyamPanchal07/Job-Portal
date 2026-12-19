/**
 * User dashboard — protected fetch + profile + application history table.
 */
(function () {
  window.Portal = window.Portal || {};
  if (!Portal.escapeHtml) {
    Portal.escapeHtml = function (s) {
      return String(s == null ? "" : s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/"/g, "&quot;");
    };
  }

  document.addEventListener("DOMContentLoaded", async function () {
    try {
      var st = await Portal.fetchJson("php/session-status.php");
      if (!st.logged_in) {
        Portal.toast("Please login.", "err");
        window.location.href = "login.html";
        return;
      }

      var wn = document.getElementById("welcome-name");
      if (wn) wn.textContent = st.user.name || "";

      var data = await Portal.fetchJson("php/user-dashboard-data.php");
      var p = data.profile || {};
      var profBox = document.getElementById("profile-summary");
      if (profBox) {
        profBox.innerHTML =
          '<p><strong>Name:</strong> ' +
          Portal.escapeHtml(p.full_name) +
          '</p>' +
          '<p><strong>Email:</strong> ' +
          Portal.escapeHtml(p.email) +
          '</p>' +
          '<p><strong>Mobile:</strong> ' +
          Portal.escapeHtml(p.mobile) +
          '</p>' +
          '<p><strong>Department:</strong> ' +
          Portal.escapeHtml(p.department) +
          '</p>';
      }

      var tbody = document.querySelector("#app-table tbody");
      if (tbody) tbody.innerHTML = "";
      var apps = data.applications || [];
      if (apps.length === 0) {
        var em = document.getElementById("apps-empty");
        if (em) em.style.display = "block";
        return;
      }
      apps.forEach(function (a) {
        var tr = document.createElement("tr");
        tr.innerHTML =
          "<td>" +
          Portal.escapeHtml(a.company_name) +
          "</td>" +
          "<td>" +
          Portal.escapeHtml(a.job_role) +
          "</td>" +
          "<td>" +
          Portal.escapeHtml(a.location) +
          "</td>" +
          "<td>" +
          Portal.escapeHtml(a.job_department) +
          "</td>" +
          "<td>" +
          Portal.escapeHtml(a.applied_at) +
          "</td>";
        tbody.appendChild(tr);
      });
    } catch (e) {
      Portal.toast(e.message || "Unauthorized", "err");
      window.location.href = "login.html";
    }
  });
})();
