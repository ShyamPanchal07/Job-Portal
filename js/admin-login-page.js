(function () {
  document.addEventListener("DOMContentLoaded", function () {
    var form = document.getElementById("admin-login-form");
    var msg = document.getElementById("admin-msg");
    var modal = document.getElementById("not-admin-modal");
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      try {
        var fd = new FormData(form);
        var data = await Portal.fetchJson("php/admin-login.php", {
          method: "POST",
          body: fd,
        });
        if (!data || !data.success)
          throw new Error((data && data.message) || "Login denied.");
        Portal.toast(data.message, "ok");
        window.location.href = data.redirect || "admin-dashboard.html";
      } catch (err) {
        msg.className = "alert err";
        msg.style.display = "block";
        msg.textContent = err && err.message ? err.message : "Login denied.";
        Portal.toast(msg.textContent, "err");

        // Security UX requirement: show modal "YOU ARE NOT AN ADMIN" + redirect home
        if (modal) {
          modal.classList.add("show");
          setTimeout(function () {
            window.location.href = "index.html";
          }, 2000);
        }
      }
    });
  });
})();
