(function () {
  document.addEventListener("DOMContentLoaded", function () {
    var form = document.getElementById("register-form");
    var msg = document.getElementById("register-msg");

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (msg) {
        msg.style.display = "none";
        msg.textContent = "";
      }

      var p1 = document.getElementById("password").value;
      var p2 = document.getElementById("confirm_password").value;
      if (p1 !== p2) {
        if (msg) {
          msg.className = "alert err";
          msg.textContent = "Password confirmation does not match.";
          msg.style.display = "block";
        }
        return;
      }

      var fd = new FormData(form);
      try {
        var data = await Portal.fetchJson("php/register.php", {
          method: "POST",
          body: fd,
        });
        if (!data || !data.success) throw new Error((data && data.message) || "Registration failed");

        msg.className = "alert ok";
        msg.style.display = "block";
        msg.textContent = "Registration Successful";
        Portal.toast("Registration Successful", "ok");
        form.reset();
        setTimeout(function() {
            window.location.href = "login.html";
        }, 1500);
      } catch (err) {
        msg.className = "alert err";
        msg.style.display = "block";
        msg.textContent = err && err.message ? err.message : "Registration failed.";
        Portal.toast(msg.textContent, "err");
      }
    });
  });
})();
