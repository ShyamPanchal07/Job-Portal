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

  async function guard() {
    try {
      await Portal.fetchJson("php/admin-session-check.php");
    } catch (_) {
      window.location.href = "admin-login.html";
      return false;
    }
    return true;
  }

  async function reloadTable() {
    var data = await Portal.fetchJson("php/admin-companies.php");
    var tbody = document.querySelector("#tbl-companies tbody");
    tbody.innerHTML = "";
    (data.companies || []).forEach(function (c) {
      var tr = document.createElement("tr");
      tr.innerHTML =
        "<td>" +
        c.company_id +
        "</td><td>" +
        Portal.escapeHtml(c.name) +
        "</td><td>" +
        Portal.escapeHtml(c.location) +
        "</td>" +
        '<td><button type="button" class="btn btn-ghost btn-sm js-edit" data-id="' +
        c.company_id +
        '">Edit</button> <button type="button" class="btn btn-danger btn-sm js-delete" data-id="' +
        c.company_id +
        '">Del</button></td>';
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll(".js-delete").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        if (!confirm("Delete this company and dependents?")) return;
        var fd = new FormData();
        fd.set("company_id", btn.getAttribute("data-id"));
        var j = await Portal.fetchJson("php/admin-delete-company.php", {
          method: "POST",
          body: fd,
        });
        if (!j || !j.success) return Portal.toast((j && j.message) || "Delete failed", "err");
        Portal.toast(j.message, "ok");
        reloadTable();
      });
    });

    tbody.querySelectorAll(".js-edit").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        var id = btn.getAttribute("data-id");
        var d = await Portal.fetchJson("php/admin-get-company.php?id=" + id);
        document.getElementById("company_id").value =
          d.company.company_id || "";
        document.getElementById("name").value = d.company.name || "";
        document.getElementById("location").value = d.company.location || "";
        document.getElementById("short_description").value =
          d.company.short_description || "";
        document.getElementById("full_description").value =
          d.company.full_description || "";
        document.getElementById("work_culture").value =
          d.company.work_culture || "";
        document.getElementById("salary_packages").value =
          d.company.salary_packages || "";
        document.getElementById("gallery_paths").value =
          d.company.gallery_paths || "";
      });
    });
  }

  document.addEventListener("DOMContentLoaded", async function () {
    var ok = await guard();
    if (!ok) return;
    reloadTable();

    document.getElementById("company-form").addEventListener(
      "submit",
      async function (e) {
        e.preventDefault();
        var fd = new FormData(this);
        try {
          var j = await Portal.fetchJson("php/company-save.php", {
            method: "POST",
            body: fd,
          });
          if (!j || !j.success) throw new Error((j && j.message) || "Save failed.");
          Portal.toast(j.message, "ok");
          this.reset();
          document.getElementById("company_id").value = "";
          reloadTable();
        } catch (err) {
          Portal.toast(err.message, "err");
        }
      }
    );

    document
      .getElementById("btn-reset-co")
      .addEventListener("click", function () {
        document.getElementById("company-form").reset();
        document.getElementById("company_id").value = "";
      });
  });
})();
