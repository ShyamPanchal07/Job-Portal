/**
 * Populates all branch/department dropdowns from MySQL (via php/branches.php).
 * Keeps lists synchronized across register/apply/search/admin forms.
 */
(function () {
  function fillSelect(sel, branches, placeholder) {
    var current = sel.value;
    sel.innerHTML = "";
    var ph = document.createElement("option");
    ph.value = "";
    ph.textContent = placeholder || "Select...";
    sel.appendChild(ph);
    branches.forEach(function (b) {
      var o = document.createElement("option");
      o.value = b;
      o.textContent = b;
      sel.appendChild(o);
    });
    if (current) sel.value = current;
  }

  document.addEventListener("DOMContentLoaded", async function () {
    var selects = Array.from(document.querySelectorAll("[data-branch-select]"));
    if (!selects.length) return;
    try {
      var data = await Portal.fetchJson("php/branches.php");
      var branches = (data && data.branches) || [];
      selects.forEach(function (sel) {
        fillSelect(sel, branches, sel.getAttribute("data-branch-placeholder") || "Select branch...");
      });
    } catch (e) {
      // fallback: do nothing, but avoid breaking pages
      Portal.toast(e.message || "Branches load failed", "err");
    }
  });
})();

