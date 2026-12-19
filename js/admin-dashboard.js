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
      await Portal.fetchJson("php/admin-session-check.php");
    } catch (_) {
      window.location.href = "admin-login.html";
      return;
    }

    try {
      var stats = await Portal.fetchJson("php/admin-stats.php");
      document.getElementById("stat-users").textContent = stats.counts.users;
      document.getElementById("stat-companies").textContent = stats.counts.companies;
      document.getElementById("stat-apps").textContent = stats.counts.applications;

      var tbody = document.querySelector("#recent-table tbody");
      tbody.innerHTML = "";
      var list = stats.recent_uploads || [];
      list.forEach(function (r) {
        var tr = document.createElement("tr");
        tr.innerHTML =
          "<td>" +
          Portal.escapeHtml(r.full_name) +
          "</td>" +
          "<td>" +
          Portal.escapeHtml(r.company_name) +
          "</td>" +
          "<td>" +
          Portal.escapeHtml(r.applied_at) +
          "</td>" +
          "<td>" +
          Portal.escapeHtml(r.resume_path) +
          "</td>";
        tbody.appendChild(tr);
      });

      if (list.length === 0) {
        tbody.innerHTML =
          '<tr><td colspan="4" style="color:var(--muted);padding:2rem;text-align:center;">No applications recorded yet.</td></tr>';
      }

      var usersData = await Portal.fetchJson("php/admin-users.php");
      var tbU = document.querySelector("#users-table tbody");
      if (tbU) {
        tbU.innerHTML = "";
        var usr = usersData.users || [];
        usr.forEach(function (u) {
          var ur = document.createElement("tr");
          ur.innerHTML =
            "<td>" +
            u.user_id +
            "</td><td>" +
            Portal.escapeHtml(u.full_name) +
            "</td><td>" +
            Portal.escapeHtml(u.email) +
            "</td><td>" +
            Portal.escapeHtml(u.mobile) +
            "</td><td>" +
            Portal.escapeHtml(u.department) +
            "</td>";
          tbU.appendChild(ur);
        });
        if (!usr.length) {
          tbU.innerHTML =
            '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:2rem;">No users yet.</td></tr>';
        }
      }
    } catch (e) {
      Portal.toast(e.message, "err");
    }
  });
})();
