(function () {
  document.addEventListener("DOMContentLoaded", function () {
    var form = document.getElementById("login-form");
    var msg = document.getElementById("login-msg");

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (msg) {
        msg.style.display = "none";
      }

      var fd = new FormData(form);
      try {
        var data = await Portal.fetchJson("php/login.php", {
          method: "POST",
          body: fd,
        });
        if (!data || !data.success) throw new Error((data && data.message) || "Login failed.");

        Portal.toast(data.message, "ok");

        window.location.href = data.redirect || "jobs.html";
      } catch (err) {
        if (msg) {
          msg.className = "alert err";
          msg.style.display = "block";
          msg.textContent = err && err.message ? err.message : "Invalid Email or Password";
        }
        Portal.toast((err && err.message) || "Invalid Email or Password", "err");
      }
    });
  });
})();
