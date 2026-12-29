/* ==========================================================================
   MUSIC6 — main.js
   Header state · mobile drawer · scroll reveal · scroll spy · genre tabs · FAQ
   ========================================================================== */
(function () {
  "use strict";

  var doc = document;
  var body = doc.body;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header: scrolled state + hero parallax ---------- */
  var header = doc.getElementById("siteHeader");
  var heroMedia = doc.getElementById("heroMedia");
  var hero = doc.querySelector(".hero");
  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      var y = window.pageYOffset || doc.documentElement.scrollTop || 0;
      if (header) header.classList.toggle("is-scrolled", y > 40);
      if (y < window.innerHeight * 0.55 && navLinks) {
        navLinks.forEach(function (a) { a.classList.remove("is-active"); });
      }
      if (heroMedia && hero && !reduceMotion && y < window.innerHeight * 1.15) {
        heroMedia.style.transform = "translate3d(0, " + (y * 0.24).toFixed(1) + "px, 0)";
      }
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile drawer ---------- */
  var toggle = doc.getElementById("menuToggle");
  var drawer = doc.getElementById("drawer");

  function setMenu(open) {
    if (!toggle || !drawer) return;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", open ? "false" : "true");
    body.classList.toggle("menu-open", open);
  }

  if (toggle && drawer) {
    toggle.addEventListener("click", function () {
      var isOpen = drawer.classList.contains("is-open");
      setMenu(!isOpen);
      if (!isOpen) {
        var first = drawer.querySelector("a");
        if (first) window.setTimeout(function () { first.focus(); }, 260);
      }
    });

    drawer.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });

    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        setMenu(false);
        toggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1120 && drawer.classList.contains("is-open")) setMenu(false);
    });
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = Array.prototype.slice.call(doc.querySelectorAll(".reveal"));

  function showAll() {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  if (reduceMotion || !("IntersectionObserver" in window)) {
    showAll();
  } else {
    revealEls.forEach(function (el) {
      var d = el.getAttribute("data-delay");
      if (d) el.style.setProperty("--d", d + "ms");
    });
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- Scroll spy ---------- */
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll(".primary-nav a[data-nav]"));
  var spySections = navLinks
    .map(function (a) { return doc.getElementById(a.getAttribute("data-nav")); })
    .filter(Boolean);
  var contactSection = doc.getElementById("contact");
  if (contactSection) spySections.push(contactSection);

  if ("IntersectionObserver" in window && spySections.length) {
    var spyObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        navLinks.forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("data-nav") === id);
        });
      });
    }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });
    spySections.forEach(function (sec) { spyObserver.observe(sec); });
  }

  /* ---------- Genre tabs ---------- */
  var tabs = Array.prototype.slice.call(doc.querySelectorAll(".genre-tab"));
  var panels = Array.prototype.slice.call(doc.querySelectorAll(".genre-panel"));

  function activateTab(tab, focus) {
    tabs.forEach(function (t) {
      var active = t === tab;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
      t.setAttribute("tabindex", active ? "0" : "-1");
      var panel = doc.getElementById(t.getAttribute("aria-controls"));
      if (panel) {
        panel.hidden = !active;
        panel.classList.toggle("is-active", active);
      }
    });
    if (focus) tab.focus();
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () { activateTab(tab, false); });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
      else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
      else if (e.key === "Home") next = tabs[0];
      else if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) {
        e.preventDefault();
        activateTab(next, true);
      }
    });
  });

  /* ---------- FAQ accordion ---------- */
  var faqBtns = Array.prototype.slice.call(doc.querySelectorAll(".faq-btn"));

  faqBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".faq-item");
      var isOpen = item.classList.contains("is-open");
      faqBtns.forEach(function (other) {
        var otherItem = other.closest(".faq-item");
        if (other === btn) {
          otherItem.classList.toggle("is-open", !isOpen);
          other.setAttribute("aria-expanded", !isOpen ? "true" : "false");
        } else {
          otherItem.classList.remove("is-open");
          other.setAttribute("aria-expanded", "false");
        }
      });
    });
  });
})();
