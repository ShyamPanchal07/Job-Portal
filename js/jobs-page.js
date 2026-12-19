/**
 * Jobs listing — dynamic cards + AJAX search/filter.
 */
(function () {
  window.Portal = window.Portal || {};
  Portal.escapeHtml = function (s) {
    if (s === null || s === undefined) return "";
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/"/g, "&quot;");
  };

  const grid = document.getElementById("job-cards");
  const q = document.getElementById("search-q");
  const loc = document.getElementById("search-location");
  const dept = document.getElementById("search-department");
  const typeRow = document.getElementById("job-type-row");
  let activeType = "All";
  let lastPayload = [];

  async function loadJobs() {
    if (!grid) return;
    const params = new URLSearchParams();
    if (q && q.value.trim()) params.set("q", q.value.trim());
    if (loc && loc.value.trim()) params.set("location", loc.value.trim());
    if (dept && dept.value.trim()) params.set("department", dept.value.trim());
    Portal.setInnerLoading(grid, true);
    try {
      const data = await Portal.fetchJson("php/get-jobs.php?" + params.toString());
      Portal.setInnerLoading(grid, false);
      lastPayload = (data.jobs || []).slice();
      renderJobs();
    } catch (e) {
      Portal.setInnerLoading(grid, false);
      grid.innerHTML = '<div class="panel alert err">' + Portal.escapeHtml(e.message) + "</div>";
      Portal.toast(e.message, "err");
    }
  }

  function filterByType(rows) {
    if (activeType === "All") return rows;
    return rows.filter(function (j) {
      return String(j.job_type || "").toLowerCase() === String(activeType).toLowerCase();
    });
  }

  function renderJobs() {
    if (!grid) return;
    grid.innerHTML = "";
    const jobs = filterByType(lastPayload);

      if (jobs.length === 0) {
        grid.innerHTML =
          '<div class="panel empty"><p>No Company Found</p></div>';
        return;
      }

      jobs.forEach(function (job) {
        const card = document.createElement("article");
        card.className = "job-card panel";
        card.setAttribute(
          "data-company-click",
          "company-details.html?id=" + encodeURIComponent(job.company_id)
        );

        var photosArr = Array.isArray(job.company_photos) ? job.company_photos : [];
        var photos = photosArr.length ? photosArr : ["images/gallery/slide-a.png"];
        var typeLabel = job.job_type || "Full Time";

        card.innerHTML =
          '<div class="job-card-head">' +
          '<img class="logo" alt="" loading="lazy" src="' +
          Portal.escapeHtml(job.logo_path) +
          '" />' +
          "<div>" +
          '<div class="company-title">' +
          Portal.escapeHtml(job.company_name) +
          "</div>" +
          '<div style="font-size:.88rem;color:var(--muted);">' +
          Portal.escapeHtml(job.job_role) +
          "</div>" +
          "</div>" +
          "</div>" +
          '<p class="mini-desc">' +
          Portal.escapeHtml(job.company_short_description || "") +
          "</p>" +
          '<div class="meta-tags">' +
          '<span class="badge">' +
          Portal.escapeHtml(typeLabel) +
          "</span>" +
          '<span class="badge">' +
          Portal.escapeHtml(job.location) +
          "</span>" +
          '<span class="badge">' +
          Portal.escapeHtml(job.department) +
          "</span>" +
          '<span class="badge">' +
          Portal.escapeHtml(job.salary) +
          "</span>" +
          "</div>" +
          '<div class="card-carousel mt-1" data-carousel>' +
          '<img class="main" alt="" src="' +
          Portal.escapeHtml(photos[0]) +
          '" />' +
          '<div class="ctrl">' +
          '<button type="button" class="js-prev" aria-label="Previous image">‹</button>' +
          '<button type="button" class="js-next" aria-label="Next image">›</button>' +
          "</div>" +
          "</div>" +
          '<div style="display:flex;gap:.5rem;margin-top:auto;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-ghost btn-sm js-view-company" data-url="company-details.html?id=' +
          encodeURIComponent(job.company_id) +
          '">' +
          "View Company" +
          "</button>" +
          '<a class="btn btn-primary btn-sm" href="' +
          "apply-job.html?job_id=" +
          encodeURIComponent(job.job_id) +
          '&company=' +
          encodeURIComponent(job.company_id) +
          '">Apply Now</a>' +
          "</div>";

        var viewBtn = card.querySelector(".js-view-company");
        if (viewBtn) {
          viewBtn.addEventListener("click", function (e) {
            e.stopPropagation();
            window.location.href = viewBtn.getAttribute("data-url") || "";
          });
        }

        var applyLink = card.querySelector("a.btn-primary");
        if (applyLink) {
          applyLink.addEventListener("click", function (e) {
            e.stopPropagation();
          });
        }

        // Carousel: next/prev + auto slide (pause on hover)
        (function attachCarousel() {
          var box = card.querySelector("[data-carousel]");
          if (!box) return;
          var img = box.querySelector("img.main");
          var prev = box.querySelector(".js-prev");
          var next = box.querySelector(".js-next");
          var idx = 0;

          function show(i) {
            idx = (i + photos.length) % photos.length;
            if (!img) return;
            img.style.opacity = "0.65";
            setTimeout(function () {
              img.src = photos[idx];
              img.style.opacity = "1";
            }, 120);
          }

          var timer = setInterval(function () {
            show(idx + 1);
          }, 2600);

          if (prev)
            prev.addEventListener("click", function (e) {
              e.stopPropagation();
              show(idx - 1);
            });
          if (next)
            next.addEventListener("click", function (e) {
              e.stopPropagation();
              show(idx + 1);
            });

          box.addEventListener("mouseenter", function () {
            clearInterval(timer);
          });
          box.addEventListener("mouseleave", function () {
            clearInterval(timer);
            timer = setInterval(function () {
              show(idx + 1);
            }, 2600);
          });
        })();

        card.addEventListener("click", function () {
          window.location.href =
            "company-details.html?id=" + encodeURIComponent(job.company_id);
        });

        grid.appendChild(card);
      });
  }

  var debounceTimer;
  function debounceLoad() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(loadJobs, 220);
  }

  document.addEventListener("DOMContentLoaded", loadJobs);

  ["input", "change"].forEach(function (evName) {
    if (q) q.addEventListener(evName, debounceLoad);
    if (loc) loc.addEventListener(evName, debounceLoad);
    if (dept) dept.addEventListener(evName, debounceLoad);
  });

  // Job type horizontal menu filter (no page reload)
  if (typeRow) {
    typeRow.addEventListener("click", function (e) {
      var btn = e.target && e.target.closest ? e.target.closest("button[data-type]") : null;
      if (!btn) return;
      activeType = btn.getAttribute("data-type") || "All";
      typeRow.querySelectorAll(".chip").forEach(function (c) {
        c.classList.toggle("active", c === btn);
      });
      renderJobs();
    });
  }

  // Deep link support from home menu (#type=Internship)
  document.addEventListener("DOMContentLoaded", function () {
    var hash = (window.location.hash || "").replace(/^#/, "");
    if (!hash) return;
    var p = new URLSearchParams(hash);
    var t = p.get("type");
    if (!t || !typeRow) return;
    var match = typeRow.querySelector('button[data-type="' + CSS.escape(t) + '"]');
    if (match) match.click();
  });
})();
