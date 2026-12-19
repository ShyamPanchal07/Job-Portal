/**
 * Apply workflow — AJAX submit + optional session pre-fill.
 */
(function () {
  function qs(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  document.addEventListener("DOMContentLoaded", async function () {
    var form = document.getElementById("apply-form");
    var msgEl = document.getElementById("apply-msg");
    var hidden = document.getElementById("job_id_hidden");

    var jobFromUrl = qs("job_id");
    if (hidden && jobFromUrl) hidden.value = jobFromUrl;

    try {
      var st = await Portal.fetchJson("php/session-status.php");
      if (st.logged_in) {
        var dash = await Portal.fetchJson("php/user-dashboard-data.php");
        var p = dash.profile || {};
        var fn = document.getElementById("full_name");
        var em = document.getElementById("email");
        var ph = document.getElementById("phone");
        var dept = document.getElementById("department");
        if (fn && p.full_name) fn.value = p.full_name;
        if (em && p.email) em.value = p.email;
        if (ph && p.mobile) ph.value = p.mobile;

        // Department now uses the same full branch names across all pages
        if (dept && p.department) dept.value = p.department;
      }
    } catch (_) {
    }

    if (form) {
      form.addEventListener("submit", async function (e) {
        e.preventDefault();
        if (msgEl) {
          msgEl.style.display = "none";
          msgEl.textContent = "";
        }

        var fd = new FormData(form);

        try {
          var data = await Portal.fetchJson("php/apply-submit.php", {
            method: "POST",
            body: fd,
          });
          if (!data || !data.success)
            throw new Error((data && data.message) || "Submission failed.");

          var okMsg =
            data.message || "Resume Uploaded Successfully";
          if (msgEl) {
            msgEl.className = "alert ok";
            msgEl.style.display = "block";
            msgEl.textContent = okMsg;
          }
          Portal.toast(okMsg, "ok");

          var savedJob =
            (hidden && hidden.value) ||
            qs("job_id") ||
            "";
          form.reset();
          if (hidden && savedJob) hidden.value = savedJob;

          // Success flow: dedicated success page with return-home button
          window.location.href = "application-success.html";

        } catch (err) {
          var em = err && err.message ? err.message : "Error";
          if (msgEl) {
            msgEl.className = "alert err";
            msgEl.style.display = "block";
            msgEl.textContent = em;
          }
          Portal.toast(em, "err");
        }
      });
    }
  });
})();
