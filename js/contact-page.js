/**
 * Contact form AJAX submit with PHP validation feedback.
 */
(function () {
  document.addEventListener("DOMContentLoaded", function () {
    var form = document.getElementById("contact-form");
    var msg = document.getElementById("contact-msg");
    if (!form) return;

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (msg) {
        msg.style.display = "none";
        msg.textContent = "";
      }
      try {
        var fd = new FormData(form);
        var data = await Portal.fetchJson("php/contact-submit.php", {
          method: "POST",
          body: fd,
        });
        if (!data || !data.success) throw new Error((data && data.message) || "Submit failed");
        msg.className = "alert ok";
        msg.textContent = data.message || "Message sent successfully.";
        msg.style.display = "block";
        Portal.toast(msg.textContent, "ok");
        form.reset();
      } catch (err) {
        msg.className = "alert err";
        msg.textContent = (err && err.message) || "Submit failed.";
        msg.style.display = "block";
        Portal.toast(msg.textContent, "err");
      }
    });
  });
})();

