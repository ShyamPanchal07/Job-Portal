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

  async function reload() {
    var data = await Portal.fetchJson("php/admin-applications.php");
    var tbody = document.querySelector("#tbl-apps tbody");
    tbody.innerHTML = "";

    var apps = data.applications || [];
    if (!apps.length) {
      tbody.innerHTML =
        '<tr><td colspan="8" class="text-muted" style="padding:2rem;text-align:center;">Empty queue — applications will populate here.</td></tr>';
      return;
    }

    apps.forEach(function (a) {
      var tr = document.createElement("tr");
      var dl =
        '<a class="btn btn-primary btn-sm" href="php/download-resume.php?application_id=' +
        encodeURIComponent(a.application_id) +
        '">Download Resume</a>';
      tr.innerHTML =
        "<td>" +
        Portal.escapeHtml(a.applicant_name) +
        "</td>" +
        "<td>" +
        Portal.escapeHtml(a.email) +
        "</td>" +
        "<td>" +
        Portal.escapeHtml(a.department) +
        "</td>" +
        "<td>" +
        Portal.escapeHtml(a.company_name) +
        "</td>" +
        "<td>" +
        Portal.escapeHtml(a.job_role) +
        "</td>" +
        "<td>" +
        Portal.escapeHtml(a.resume_path) +
        "</td>" +
        "<td>" +
        dl +
        "</td>" +
        '<td><button type="button" class="btn btn-danger btn-sm js-del-ap" data-id="' +
        a.application_id +
        '">Remove</button></td>';
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll(".js-del-ap").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        if (!confirm("Delete this application?")) return;
        var fd = new FormData();
        fd.set("application_id", btn.getAttribute("data-id"));
        var j = await Portal.fetchJson("php/admin-delete-application.php", {
          method: "POST",
          body: fd,
        });
        if (!j || !j.success) return Portal.toast((j && j.message) || "Delete failed", "err");
        Portal.toast(j.message, "ok");
        reload();
      });
    });
  }

  document.addEventListener("DOMContentLoaded", async function () {
    try {
      await Portal.fetchJson("php/admin-session-check.php");
      await reload();
    } catch (_) {
      window.location.href = "admin-login.html";
    }
  });
})();
