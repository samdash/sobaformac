(function () {
  var root = document.documentElement;
  var $ = function (s) { return document.querySelector(s); };

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Theme toggle (initial theme is set inline in <head> to avoid a flash).
  // There can be more than one toggle: the header and the floating pill on the home page.
  var toggles = document.querySelectorAll(".theme-toggle");
  function syncToggle() {
    var next = root.dataset.theme === "dark" ? "light" : "dark";
    toggles.forEach(function (t) {
      t.setAttribute("aria-label", "Switch to " + next + " mode");
      t.setAttribute("title", "Switch to " + next + " mode");
    });
  }
  toggles.forEach(function (t) {
    t.addEventListener("click", function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("soba-theme", next); } catch (e) {}
      syncToggle();
    });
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

  // Only one bar at a time: while the feature bar is pinned (the tour), the top bar stays hidden.
  // It returns above the tour (hero/overview) and after it (daily use, FAQ). Index only.
  if (rail) {
    var header = $(".site-header"), wrap = document.getElementById("rail-wrap"), tour = $(".tour"), ticking = false;
    var setHidden = function (hide) { root.classList.toggle("nav-hidden", hide); };
    var update = function () {
      var pinned = wrap.getBoundingClientRect().top <= 84 && tour.getBoundingClientRect().bottom > 90;
      setHidden(pinned && !nav.classList.contains("open"));
      ticking = false;
    };
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener("resize", update);
    header.addEventListener("focusin", function () { setHidden(false); });
    update();

    // Edge arrows on the feature bar, shown only when there is more to scroll to
    var prev = $(".rail-prev"), next = $(".rail-next");
    var syncArrows = function () {
      prev.hidden = rail.scrollLeft < 4;
      next.hidden = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4;
    };
    prev.addEventListener("click", function () { rail.scrollBy({ left: -rail.clientWidth * 0.6, behavior: "smooth" }); });
    next.addEventListener("click", function () { rail.scrollBy({ left: rail.clientWidth * 0.6, behavior: "smooth" }); });
    rail.addEventListener("scroll", syncArrows, { passive: true });
    window.addEventListener("resize", syncArrows);
    syncArrows();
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

  // Quick answers: click a card and its answer opens in a div right under that card's row
  var grid = document.getElementById("faq-grid");
  if (grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll(".faq-card"));
    var panel = document.getElementById("faq-panel"), open = -1, closeTimer = null;
    var cols = function () { return getComputedStyle(grid).gridTemplateColumns.split(" ").length; };
    var fill = function (i) {
      var c = cards[i];
      document.getElementById("fp-icon").innerHTML = c.querySelector(".badge").innerHTML;
      document.getElementById("fp-count").textContent = "Quick answer " + (i + 1) + " of " + cards.length;
      document.getElementById("fp-title").textContent = c.querySelector("h3").textContent;
      document.getElementById("fp-body").innerHTML = document.querySelector('[data-faq-a="' + i + '"]').innerHTML;
    };
    // put the panel after the last card in the clicked card's row
    var place = function (i) {
      var n = cols(), last = Math.min(cards.length - 1, (Math.floor(i / n) + 1) * n - 1);
      cards[last].after(panel);
    };
    var finishClose = function () { if (open === -1) panel.hidden = true; };
    var closePanel = function () {
      if (open === -1) return;
      cards[open].setAttribute("aria-expanded", "false");
      open = -1; panel.classList.remove("open");
      clearTimeout(closeTimer); closeTimer = setTimeout(finishClose, 450);
    };
    var openPanel = function (i) {
      clearTimeout(closeTimer);
      if (open !== -1) cards[open].setAttribute("aria-expanded", "false");
      open = i; cards[i].setAttribute("aria-expanded", "true");
      fill(i); place(i); panel.hidden = false;
      panel.classList.remove("open"); void panel.offsetHeight;
      requestAnimationFrame(function () {
        panel.classList.add("open");
        setTimeout(function () { panel.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, 120);
      });
    };
    cards.forEach(function (c, i) {
      c.addEventListener("click", function () { if (open === i) closePanel(); else openPanel(i); });
    });
    panel.querySelector(".faq-close").addEventListener("click", function () { var c = cards[open]; closePanel(); if (c) c.focus(); });
    panel.querySelector(".fp-next").addEventListener("click", function () { openPanel((open + 1) % cards.length); });
    grid.addEventListener("keydown", function (e) { if (e.key === "Escape" && open !== -1) { var c = cards[open]; closePanel(); c.focus(); } });
    window.addEventListener("resize", function () { if (open !== -1) place(open); });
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
  // Page-edge navigation, shared by all pages.
  var jumps = document.createElement("nav");
  jumps.className = "page-jumps";
  jumps.setAttribute("aria-label", "Page scrolling");
  function jumpButton(label, path, bottom) {
    var button = document.createElement("button");
    button.type = "button";
    button.hidden = true;
    button.setAttribute("aria-label", label);
    button.title = label;
    button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + path + '"/></svg>';
    button.addEventListener("click", function () {
      window.scrollTo({ top: bottom ? root.scrollHeight : 0,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    });
    jumps.appendChild(button);
    return button;
  }
  var up = jumpButton("Back to top", "M12 19V5m-7 7 7-7 7 7", false);
  var down = jumpButton("Go to bottom", "M12 5v14m-7-7 7 7 7-7", true);
  document.body.appendChild(jumps);
  var jumpFrame = 0;
  function syncJumps() {
    jumpFrame = 0;
    var range = Math.max(0, root.scrollHeight - root.clientHeight);
    var y = window.scrollY;
    up.hidden = range < 160 || y <= 8;
    down.hidden = range < 160 || y >= range - 8;
  }
  function queueJumps() {
    if (!jumpFrame) jumpFrame = requestAnimationFrame(syncJumps);
  }
  window.addEventListener("scroll", queueJumps, { passive: true });
  window.addEventListener("resize", queueJumps);
  window.addEventListener("load", queueJumps);
  window.addEventListener("pageshow", queueJumps);
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(queueJumps).observe(document.body);
  syncJumps();
})();
