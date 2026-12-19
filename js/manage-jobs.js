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

  async function loadCompaniesDropdown() {
    var data = await Portal.fetchJson("php/admin-companies.php");
    var sel = document.getElementById("company_id_select");
    var cur = sel.value;
    sel.innerHTML = "";
    var ph = document.createElement("option");
    ph.value = "";
    ph.textContent = "-- Select employer --";
    sel.appendChild(ph);
    (data.companies || []).forEach(function (c) {
      var o = document.createElement("option");
      o.value = c.company_id;
      o.textContent = c.name + " (#" + c.company_id + ")";
      sel.appendChild(o);
    });
    if (cur) sel.value = cur;
  }

  async function reloadJobs() {
    var data = await Portal.fetchJson("php/admin-jobs.php");
    var tbody = document.querySelector("#tbl-jobs tbody");
    tbody.innerHTML = "";
    (data.jobs || []).forEach(function (j) {
      var tr = document.createElement("tr");
      tr.innerHTML =
        "<td>" +
        j.job_id +
        "</td>" +
        "<td>" +
        Portal.escapeHtml(j.company_name) +
        "</td>" +
        "<td>" +
        Portal.escapeHtml(j.job_role) +
        "</td>" +
        "<td>" +
        Portal.escapeHtml(j.department) +
        "</td>" +
        '<td><button type="button" class="btn btn-ghost btn-sm js-ej" data-id="' +
        j.job_id +
        '">Edit</button> <button type="button" class="btn btn-danger btn-sm js-dj" data-id="' +
        j.job_id +
        '">Del</button></td>';
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll(".js-dj").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        if (!confirm("Delete this job posting?")) return;
        var fd = new FormData();
        fd.set("job_id", btn.getAttribute("data-id"));
        var j = await Portal.fetchJson("php/admin-delete-job.php", {
          method: "POST",
          body: fd,
        });
        if (!j || !j.success) return Portal.toast((j && j.message) || "Delete failed", "err");
        Portal.toast(j.message, "ok");
        reloadJobs();
      });
    });

    tbody.querySelectorAll(".js-ej").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        var d = await Portal.fetchJson(
          "php/admin-get-job.php?id=" + encodeURIComponent(btn.getAttribute("data-id"))
        );
        var x = d.job;
        document.getElementById("job_id_hidden").value = x.job_id || "";
        document.getElementById("company_id_select").value = x.company_id || "";
        document.getElementById("job_role").value = x.job_role || "";
        document.getElementById("job_type").value = x.job_type || "Full Time";
        document.getElementById("salary").value = x.salary || "";
        document.getElementById("department").value = x.department || "";
        document.getElementById("short_description_job").value =
          x.short_description || "";
        document.getElementById("full_description_job").value =
          x.full_description || "";
      });
    });
  }

  document.addEventListener("DOMContentLoaded", async function () {
    try {
      await Portal.fetchJson("php/admin-session-check.php");
    } catch (_) {
      window.location.href = "admin-login.html";
      return;
    }

    try {
      await loadCompaniesDropdown();
      await reloadJobs();
    } catch (e) {
      Portal.toast(e.message, "err");
      return;
    }

    document.getElementById("job-form").addEventListener(
      "submit",
      async function (e) {
        e.preventDefault();
        var fd = new FormData(this);
        try {
          var j = await Portal.fetchJson("php/job-save.php", {
            method: "POST",
            body: fd,
          });
          if (!j || !j.success) throw new Error((j && j.message) || "Save failed");
          Portal.toast(j.message, "ok");
          this.reset();
          document.getElementById("job_id_hidden").value = "";
          reloadJobs();
        } catch (err) {
          Portal.toast(err.message, "err");
        }
      }
    );

    document
      .getElementById("btn-reset-job")
      .addEventListener("click", function () {
        document.getElementById("job-form").reset();
        document.getElementById("job_id_hidden").value = "";
      });
  });
})();
