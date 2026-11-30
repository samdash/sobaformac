(function () {
  var root = document.documentElement;
  var $ = function (s) { return document.querySelector(s); };

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Theme toggle (initial theme is set inline in <head> to avoid a flash)
  var toggle = $(".theme-toggle");
  function syncToggle() {
    var next = root.dataset.theme === "dark" ? "light" : "dark";
    toggle.setAttribute("aria-label", "Switch to " + next + " mode");
    toggle.setAttribute("title", "Switch to " + next + " mode");
  }
  toggle.addEventListener("click", function () {
    var next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("soba-theme", next); } catch (e) {}
    syncToggle();
  });
  syncToggle();

  // Mobile menu
  var menuBtn = $(".menu-toggle");
  var nav = document.getElementById("primary-nav");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  }
  menuBtn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  // Scroll-spy for the feature rail (index only)
  var rail = $(".rail");
  if (rail) {
    var links = {};
    document.querySelectorAll("[data-spy]").forEach(function (a) { links[a.dataset.spy] = a; });
    var activate = function (id) {
      Object.keys(links).forEach(function (k) { links[k].classList.toggle("active", k === id); });
      var a = links[id];
      if (a && rail.scrollWidth > rail.clientWidth) {
        rail.scrollTo({ left: a.offsetLeft - rail.clientWidth / 2 + a.clientWidth / 2, behavior: "smooth" });
      }
    };
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) activate(en.target.id); });
      }, { rootMargin: "-35% 0px -55% 0px" });
      document.querySelectorAll(".feature").forEach(function (s) { io.observe(s); });
    }
  }

  // Lightbox (index only): shows the image matching the current theme
  var dlg = document.getElementById("lightbox");
  if (dlg) {
    var lbImg = document.getElementById("lb-img");
    document.querySelectorAll("[data-zoom]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cur = btn.querySelector(root.dataset.theme === "dark" ? ".shot-dark" : ".shot-light");
        lbImg.src = cur.src; lbImg.alt = cur.alt;
        if (dlg.showModal) dlg.showModal();
      });
    });
    dlg.addEventListener("click", function (e) { if (e.target !== lbImg) dlg.close(); });
  }

  // Support page: filter help topics
  var filter = document.getElementById("topic-filter");
  if (filter) {
    var topics = document.querySelectorAll(".topic");
    var groups = document.querySelectorAll(".topic-group");
    var none = document.getElementById("no-results");
    filter.addEventListener("input", function () {
      var q = filter.value.trim().toLowerCase(), shown = 0;
      topics.forEach(function (t) {
        var hit = !q || t.textContent.toLowerCase().indexOf(q) !== -1;
        t.hidden = !hit; if (hit) shown++;
      });
      groups.forEach(function (g) { g.hidden = !g.querySelector(".topic:not([hidden])"); });
      none.hidden = shown !== 0;
    });
  }
})();
