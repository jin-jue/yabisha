(function () {
  "use strict";
  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Theme ---------- */
  var toggle = document.getElementById("themeToggle");
  var label = document.getElementById("themeLabel");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function currentTheme() { return root.getAttribute("data-theme") === "light" ? "light" : "dark"; }
  function applyTheme(t, persist) {
    root.setAttribute("data-theme", t);
    if (themeMeta) themeMeta.content = t === "light" ? "#f7f3ea" : "#0b1220";
    if (toggle) {
      toggle.setAttribute("aria-label", t === "dark" ? "Switch to Warm Light theme" : "Switch to Snowy Dark theme");
      toggle.setAttribute("aria-pressed", t === "light" ? "true" : "false");
    }
    if (label) label.textContent = t === "dark" ? "Snowy Dark" : "Warm Light";
    if (persist) { try { localStorage.setItem("yabisha-theme", t); } catch (e) {} }
    document.dispatchEvent(new CustomEvent("themechange", { detail: t }));
  }
  applyTheme(currentTheme(), false);
  if (toggle) toggle.addEventListener("click", function () { applyTheme(currentTheme() === "dark" ? "light" : "dark", true); });

  /* ---------- Snowfall ---------- */
  var canvas = document.getElementById("snow");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var flakes = [], raf = null, w = 0, h = 0, dpr = 1;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(90, Math.max(28, (w * h) / 22000)));
      flakes = [];
      for (var i = 0; i < count; i++) flakes.push(makeFlake(true));
    }
    function makeFlake(anywhere) {
      var r = Math.random() * 2.2 + 0.6;
      return { x: Math.random() * w, y: anywhere ? Math.random() * h : -6, r: r, vy: 0.25 + r * 0.22, drift: Math.random() * 0.6 + 0.15, phase: Math.random() * Math.PI * 2, a: 0.25 + Math.random() * 0.5 };
    }
    function draw(move) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        if (move) {
          f.y += f.vy;
          f.phase += 0.01;
          f.x += Math.sin(f.phase) * f.drift * 0.6;
          if (f.y - f.r > h) flakes[i] = f = makeFlake(false);
        }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(226, 240, 255," + f.a + ")";
        ctx.fill();
      }
    }
    function loop() { draw(true); raf = requestAnimationFrame(loop); }
    function sync() {
      var active = currentTheme() === "dark" && !document.hidden;
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      if (!active) { if (currentTheme() !== "dark") ctx.clearRect(0, 0, w, h); return; }
      if (reduceMotion.matches) draw(false); else loop();
    }
    resize();
    sync();
    window.addEventListener("resize", function () { resize(); if (!raf) sync(); });
    document.addEventListener("visibilitychange", sync);
    document.addEventListener("themechange", sync);
    if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", sync);
  }

  /* ---------- Reading progress + active section ---------- */
  var bar = document.getElementById("progressBar");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".pills a[data-nav]"));
  var sections = navLinks.map(function (a) { return document.getElementById(a.getAttribute("data-nav")); });
  var ticking = false;
  function onScroll() {
    var de = document.documentElement;
    var max = de.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (bar) bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    var offset = (parseFloat(getComputedStyle(de).scrollPaddingTop) || 90) + 8;
    var active = -1;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i] && sections[i].getBoundingClientRect().top <= offset + 40) active = i;
    }
    if (window.innerHeight + window.scrollY >= de.scrollHeight - 4) active = sections.length - 1;
    navLinks.forEach(function (a, i) {
      if (i === active) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    if (active >= 0 && navLinks[active]) {
      var link = navLinks[active], nav = link.parentElement;
      if (nav.scrollWidth > nav.clientWidth) {
        var l = link.offsetLeft - nav.offsetLeft;
        if (l < nav.scrollLeft || l + link.offsetWidth > nav.scrollLeft + nav.clientWidth) {
          nav.scrollTo({ left: l - 12, behavior: reduceMotion.matches ? "auto" : "smooth" });
        }
      }
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    root.classList.add("reveal-ready");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Tabs helper with arrow keys ---------- */
  function wireTabs(tabs, activate) {
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { activate(i); });
      tab.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % tabs.length;
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") n = 0;
        else if (e.key === "End") n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); activate(n); tabs[n].focus(); }
      });
    });
  }
  function selectTabs(tabs, panels, idx) {
    tabs.forEach(function (t, i) {
      var on = i === idx;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      if (panels[i]) panels[i].hidden = !on;
    });
  }

  /* ---------- Lung states ---------- */
  var fig = document.getElementById("lungFigure");
  var lungBtns = Array.prototype.slice.call(document.querySelectorAll("[data-lung]"));
  var caption = document.getElementById("lungCaption");
  var stateLabel = document.getElementById("figStateLabel");
  var lungCopy = {
    healthy: { label: "Healthy lungs", cap: "<strong>Healthy lungs:</strong> both lungs are fully expanded, with only a thin, clear pleural lining around them. Breathing is easy." },
    fluid: { label: "Fluid around one lung", cap: "<strong>With pleural fluid:</strong> fluid collects at the base of the pleural space and presses on the lower part of the lung, so it cannot fully expand — breathing feels short, even while resting." },
    relief: { label: "After relief & medicine", cap: "<strong>After relief &amp; medicine:</strong> draining fluid can ease breathing quickly, and as anti-TB treatment settles the inflammation, the remaining fluid is gradually reabsorbed and the lung re-expands." }
  };
  function setLung(state) {
    if (!fig || !lungCopy[state]) return;
    fig.setAttribute("data-state", state);
    lungBtns.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-lung") === state ? "true" : "false"); });
    if (caption) caption.innerHTML = lungCopy[state].cap;
    if (stateLabel) stateLabel.textContent = lungCopy[state].label;
  }
  lungBtns.forEach(function (b) { b.addEventListener("click", function () { setLung(b.getAttribute("data-lung")); }); });

  /* ---------- Treatment journey ---------- */
  var msTabs = Array.prototype.slice.call(document.querySelectorAll(".ms"));
  var msPanels = msTabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
  var msFill = document.getElementById("msFill");
  function setMilestone(i) {
    selectTabs(msTabs, msPanels, i);
    msTabs.forEach(function (t, k) { t.classList.toggle("done", k < i); });
    if (msFill) {
      var frac = msTabs.length > 1 ? i / (msTabs.length - 1) : 0;
      msFill.style.width = (frac * 100) + "%";
      msFill.style.setProperty("--fill-v", (frac * 100) + "%");
    }
  }
  wireTabs(msTabs, setMilestone);
  if (msTabs.length) setMilestone(0);

  /* ---------- Thoracentesis walkthrough ---------- */
  var wkTabs = Array.prototype.slice.call(document.querySelectorAll(".walk-tab"));
  var wkPanels = wkTabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
  var wkPrev = document.getElementById("wkPrev"), wkNext = document.getElementById("wkNext"), wkCount = document.getElementById("wkCount");
  var wkIdx = 0;
  function setWalk(i) {
    wkIdx = Math.max(0, Math.min(wkTabs.length - 1, i));
    selectTabs(wkTabs, wkPanels, wkIdx);
    if (wkPrev) wkPrev.disabled = wkIdx === 0;
    if (wkNext) { wkNext.disabled = false; wkNext.textContent = wkIdx === wkTabs.length - 1 ? "Start over ↺" : "Next →"; }
    if (wkCount) wkCount.textContent = "Step " + (wkIdx + 1) + " of " + wkTabs.length;
  }
  wireTabs(wkTabs, setWalk);
  if (wkPrev) wkPrev.addEventListener("click", function () { setWalk(wkIdx - 1); });
  if (wkNext) wkNext.addEventListener("click", function () { setWalk(wkIdx === wkTabs.length - 1 ? 0 : wkIdx + 1); });
  if (wkTabs.length) setWalk(0);

  /* ---------- Compare ---------- */
  var cmpGrid = document.getElementById("cmpGrid");
  var cmpBtns = Array.prototype.slice.call(document.querySelectorAll("[data-cmp]"));
  cmpBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      var v = b.getAttribute("data-cmp");
      if (cmpGrid) cmpGrid.setAttribute("data-view", v);
      cmpBtns.forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
    });
  });

  /* ---------- Checklist ---------- */
  var checks = Array.prototype.slice.call(document.querySelectorAll("#checklist input[type=checkbox]"));
  var cpFill = document.getElementById("cpFill"), cpText = document.getElementById("cpText");
  var KEY = "yabisha-doctor-checklist";
  function loadChecks() {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || "[]");
      checks.forEach(function (c, i) { c.checked = !!saved[i]; });
    } catch (e) {}
  }
  function saveChecks() {
    try { localStorage.setItem(KEY, JSON.stringify(checks.map(function (c) { return c.checked; }))); } catch (e) {}
  }
  function updateChecks() {
    var n = checks.filter(function (c) { return c.checked; }).length;
    if (cpFill) cpFill.style.width = (checks.length ? (n / checks.length) * 100 : 0) + "%";
    if (cpText) cpText.textContent = n === checks.length && n > 0 ? "All " + n + " checked — ready for your visit" : n + " of " + checks.length + " checked";
  }
  loadChecks(); updateChecks();
  checks.forEach(function (c) { c.addEventListener("change", function () { saveChecks(); updateChecks(); }); });
  var clearBtn = document.getElementById("clearChecks");
  if (clearBtn) clearBtn.addEventListener("click", function () { checks.forEach(function (c) { c.checked = false; }); saveChecks(); updateChecks(); });

  /* ---------- Print ---------- */
  var printBtn = document.getElementById("printBtn");
  if (printBtn) printBtn.addEventListener("click", function () { window.print(); });
  var openedForPrint = [];
  window.addEventListener("beforeprint", function () {
    openedForPrint = [];
    document.querySelectorAll("details.qa-item:not([open])").forEach(function (d) { d.open = true; openedForPrint.push(d); });
  });
  window.addEventListener("afterprint", function () {
    openedForPrint.forEach(function (d) { d.open = false; });
    openedForPrint = [];
  });
})();
