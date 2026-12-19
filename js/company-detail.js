/**
 * Company details + lightweight image slider (vanilla DOM).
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

  async function boot() {
    var params = new URLSearchParams(window.location.search);
    var id = params.get("id");
    var root = document.getElementById("company-detail-root");
    if (!id || !root) return;
    root.innerHTML = '<div class="loading-skel" style="height:320px;"></div>';
    try {
      var data = await Portal.fetchJson(
        "php/get-company-detail.php?id=" + encodeURIComponent(id)
      );
      var c = data.company;
      root.innerHTML = "";

      var wrap = document.createElement("section");
      wrap.innerHTML =
        '<div class="company-banner-wrap">' +
        '<img class="company-banner" alt="" src="' +
        Portal.escapeHtml(c.banner_path) +
        '" />' +
        '<div class="company-banner-overlay">' +
        '<div class="company-banner-logo">' +
        '<img alt="" src="' +
        Portal.escapeHtml(c.logo_path) +
        '" />' +
        "<div>" +
        "<h1 style=\"margin:.2rem 0 .4rem;font-size:clamp(1.6rem,3vw,2.25rem);\">" +
        Portal.escapeHtml(c.name) +
        "</h1>" +
        '<p style=\"margin:0;color:var(--muted);\">' +
        Portal.escapeHtml(c.location) +
        "</p>" +
        "</div>" +
        "</div>" +
        "</div>" +
        "</div>";

      root.appendChild(wrap.firstElementChild);

      var photos =
        Array.isArray(c.photos) && c.photos.length ? c.photos : [];

      var sliderSec = document.createElement("section");
      if (photos.length) {
        sliderSec.innerHTML =
          '<h2 style="margin-top:.5rem;font-size:1.15rem;">Office gallery</h2>' +
          '<div class="slider">' +
          '<img class="main" id="__slideMain" alt="Office preview" />' +
          '<div class="slider-controls">' +
          '<button type="button" class="btn btn-ghost btn-sm" id="__prev">&larr;</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" id="__next">&rarr;</button>' +
          "</div>" +
          "</div>";
      } else {
        sliderSec.innerHTML =
          '<h2 style="margin-top:.5rem;font-size:1.15rem;">Office gallery</h2>' +
          '<div class="panel empty">No campus photos uploaded for this employer yet.</div>';
      }

      var desc = document.createElement("section");
      desc.innerHTML =
        '<div class="panel mt-2"><h3>Overview</h3><p>' +
        Portal.escapeHtml(c.full_description || "") +
        "</p></div>";

      desc.innerHTML +=
        '<div class="panel mt-1"><h3>Salary packages</h3><p>' +
        Portal.escapeHtml(c.salary_packages || "") +
        "</p></div>";

      desc.innerHTML +=
        '<div class="panel mt-1"><h3>Work culture</h3><p>' +
        Portal.escapeHtml(c.work_culture || "") +
        "</p></div>";

      root.appendChild(sliderSec);
      root.appendChild(desc);

      if (photos.length) {
        var idx = 0;
        var timer = null;
        function showSlide(i) {
          idx = (i + photos.length) % photos.length;
          var img = document.getElementById("__slideMain");
          if (img) {
            img.style.opacity = "0.65";
            setTimeout(function () {
              img.src = photos[idx];
              img.style.opacity = "1";
            }, 120);
          }
        }
        showSlide(0);
        var prev = document.getElementById("__prev");
        var next = document.getElementById("__next");
        if (prev)
          prev.addEventListener("click", function () {
            showSlide(idx - 1);
          });
        if (next)
          next.addEventListener("click", function () {
            showSlide(idx + 1);
          });

        // Auto slider (pause on hover)
        timer = setInterval(function () {
          showSlide(idx + 1);
        }, 2800);

        var sliderBox = sliderSec.querySelector(".slider");
        if (sliderBox) {
          sliderBox.addEventListener("mouseenter", function () {
            clearInterval(timer);
          });
          sliderBox.addEventListener("mouseleave", function () {
            clearInterval(timer);
            timer = setInterval(function () {
              showSlide(idx + 1);
            }, 2800);
          });
        }
      }

      var jobsSec = document.createElement("section");
      jobsSec.className = "mt-2";
      jobsSec.innerHTML =
        "<h2>Open roles</h2><div id=\"roles-list\"></div>";
      root.appendChild(jobsSec);

      var list = jobsSec.querySelector("#roles-list");
      (data.jobs || []).forEach(function (j) {
        var row = document.createElement("div");
        row.className = "panel mt-1";
        row.innerHTML =
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:1rem;">' +
          "<div>" +
          "<strong>" +
          Portal.escapeHtml(j.job_role) +
          "</strong>" +
          '<div class="mini-desc">' +
          Portal.escapeHtml(j.short_description || "") +
          "</div>" +
          '<div class="meta-tags"><span class="badge">' +
          Portal.escapeHtml(j.department) +
          '</span><span class="badge">' +
          Portal.escapeHtml(j.salary) +
          "</span></div>" +
          "</div>" +
          '<div><a class="btn btn-primary" href="' +
          "apply-job.html?job_id=" +
          encodeURIComponent(j.job_id) +
          "&company=" +
          encodeURIComponent(c.company_id) +
          "\">Apply</a></div>" +
          "</div>";
        list.appendChild(row);
      });

      if (!data.jobs || !data.jobs.length) {
        list.innerHTML =
          '<div class="panel empty"><p>No open roles linked yet.</p></div>';
      }
    } catch (e) {
      root.innerHTML =
        '<div class="alert err panel">' +
        Portal.escapeHtml(e.message) +
        '</div>';
    }
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
