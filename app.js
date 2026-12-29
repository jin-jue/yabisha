(function () {
  "use strict";

  /* ---------- Theme Toggle (Dark / Light labels only) ---------- */
  var root = document.documentElement;
  var toggle = document.getElementById("themeToggle");
  var themeLabel = document.getElementById("themeLabel");
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme, persist) {
    root.setAttribute("data-theme", theme);
    var isLight = theme === "light";
    if (themeLabel) themeLabel.textContent = isLight ? "Light" : "Dark";
    if (toggle) toggle.setAttribute("aria-label", isLight ? "Switch to Dark theme" : "Switch to Light theme");
    if (themeMeta) themeMeta.content = isLight ? "#faf7fd" : "#0b1220";
    if (persist) {
      try { localStorage.setItem("yabisha-theme", theme); } catch (e) {}
    }
  }

  applyTheme(root.getAttribute("data-theme") === "light" ? "light" : "dark", false);

  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(next, true);
    });
  }

  /* ---------- Gentle Snowfall Canvas (active in Dark theme) ---------- */
  var canvas = document.getElementById("snow");
  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (canvas && !prefersReduced) {
    var ctx = canvas.getContext("2d");
    var flakes = [];
    var W = 0, H = 0;

    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
      var count = Math.min(64, Math.max(24, Math.floor(W / 24)));
      flakes = [];
      for (var i = 0; i < count; i++) {
        flakes.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: 0.9 + Math.random() * 2.1,
          vy: 0.28 + Math.random() * 0.55,
          vx: (Math.random() - 0.5) * 0.35,
          a: 0.25 + Math.random() * 0.55
        });
      }
    }
    resize();
    window.addEventListener("resize", resize);

    function draw() {
      if (root.getAttribute("data-theme") !== "light") {
        ctx.clearRect(0, 0, W, H);
        for (var i = 0; i < flakes.length; i++) {
          var f = flakes[i];
          f.y += f.vy;
          f.x += f.vx + Math.sin(f.y * 0.01) * 0.18;
          if (f.y > H + 6) { f.y = -6; f.x = Math.random() * W; }
          if (f.x > W + 6) f.x = -6;
          if (f.x < -6) f.x = W + 6;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(226, 238, 255, " + f.a + ")";
          ctx.fill();
        }
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  /* ---------- Reading Progress Bar ---------- */
  var progressBar = document.getElementById("progressBar");
  function updateProgress() {
    if (!progressBar) return;
    var scrollTop = window.scrollY || document.documentElement.scrollTop;
    var docH = document.documentElement.scrollHeight - window.innerHeight;
    var pct = docH > 0 ? Math.min(100, Math.max(0, (scrollTop / docH) * 100)) : 0;
    progressBar.style.width = pct.toFixed(1) + "%";
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  /* ---------- Primary 3-Condition Tabs (Lung TB / Bipolar / Spine) ---------- */
  var mainTabs = Array.prototype.slice.call(document.querySelectorAll("[data-main-tab]"));
  var navTabs = Array.prototype.slice.call(document.querySelectorAll("[data-nav-tab]"));
  var validTabs = ["tb", "bipolar", "spine"];

  function activateMainTab(tabKey, opts) {
    if (validTabs.indexOf(tabKey) === -1) tabKey = "tb";
    mainTabs.forEach(function (btn) {
      var active = btn.getAttribute("data-main-tab") === tabKey;
      btn.setAttribute("aria-selected", active ? "true" : "false");
      btn.setAttribute("tabindex", active ? "0" : "-1");
      var panelId = btn.getAttribute("aria-controls");
      var panel = panelId ? document.getElementById(panelId) : null;
      if (panel) panel.hidden = !active;
    });
    navTabs.forEach(function (btn) {
      var active = btn.getAttribute("data-nav-tab") === tabKey;
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    if (opts && opts.updateUrl && history.replaceState) {
      try {
        var u = new URL(location.href);
        u.searchParams.set("tab", tabKey);
        history.replaceState(null, "", u.toString());
      } catch (e) {}
    }
    if (opts && opts.scrollToBar) {
      var bar = document.querySelector(".topic-bar-wrap");
      if (bar) bar.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setTimeout(updateProgress, 60);
  }

  mainTabs.forEach(function (btn, idx) {
    btn.addEventListener("click", function () {
      activateMainTab(btn.getAttribute("data-main-tab"), { updateUrl: true });
    });
    btn.addEventListener("keydown", function (e) {
      var nextIdx = null;
      if (e.key === "ArrowRight") nextIdx = (idx + 1) % mainTabs.length;
      else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + mainTabs.length) % mainTabs.length;
      else if (e.key === "Home") nextIdx = 0;
      else if (e.key === "End") nextIdx = mainTabs.length - 1;
      if (nextIdx !== null) {
        e.preventDefault();
        mainTabs[nextIdx].focus();
        activateMainTab(mainTabs[nextIdx].getAttribute("data-main-tab"), { updateUrl: true });
      }
    });
  });

  navTabs.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activateMainTab(btn.getAttribute("data-nav-tab"), { updateUrl: true, scrollToBar: true });
    });
  });

  // Read initial ?tab= query param
  try {
    var initTab = new URLSearchParams(location.search).get("tab");
    if (initTab && validTabs.indexOf(initTab) !== -1) {
      activateMainTab(initTab, { updateUrl: false });
    }
  } catch (e) {}

  /* ---------- TAB 1: Lung Interactive SVG ---------- */
  var lungData = {
    healthy: {
      label: "Healthy lungs",
      caption: "<strong>Healthy lungs:</strong> Both lungs expand fully inside their thin pleural lining, with only a tiny film of moisture so breathing feels easy and effortless."
    },
    fluid: {
      label: "Fluid around one lung",
      caption: "<strong>With pleural fluid:</strong> Fluid collects at the base of the pleural space and presses on the lower lung, making breathing feel short even while resting."
    },
    relief: {
      label: "After relief & medicine",
      caption: "<strong>After relief &amp; medicine:</strong> Draining excess fluid gives quick breathing comfort, and steady anti-TB medicines calm the inflammation so the lung expands comfortably again."
    }
  };
  var lungFig = document.getElementById("lungFigure");
  var lungCap = document.getElementById("lungCaption");
  var figStateLabel = document.getElementById("figStateLabel");
  var lungBtns = Array.prototype.slice.call(document.querySelectorAll("[data-lung]"));

  lungBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var st = btn.getAttribute("data-lung");
      var d = lungData[st];
      if (!d || !lungFig) return;
      lungFig.setAttribute("data-state", st);
      lungBtns.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      if (figStateLabel) figStateLabel.textContent = d.label;
      if (lungCap) lungCap.innerHTML = d.caption;
    });
  });

  /* ---------- TAB 1: 6-Month Treatment Milestones ---------- */
  var msData = [
    {
      kicker: "Stage 1 · Week 1",
      text: "You begin daily anti-TB medicines prescribed by your doctor. If fluid is making it hard to breathe, your doctor may also drain some fluid for quick comfort while the medicines start working."
    },
    {
      kicker: "Stage 2 · Weeks 2–6",
      text: "Fever, night sweats, and chest heaviness often start to ease. Some fluid can partly come back while inflammation settles, which is normal as the medicines do their work."
    },
    {
      kicker: "Stage 3 · Months 2–4",
      text: "Your body gradually reabsorbs the remaining fluid. Breathing feels lighter during everyday dorm-to-school walks, and follow-up visits track your steady progress."
    },
    {
      kicker: "Stage 4 · Month 6",
      text: "Completing the full prescribed course clears the TB bacteria thoroughly so the infection and fluid do not come back. Finishing every dose is the key to lasting recovery."
    }
  ];
  var msTabs = Array.prototype.slice.call(document.querySelectorAll(".ms[data-step]"));
  var msFill = document.getElementById("msFill");
  var msKicker = document.getElementById("msKicker");
  var msText = document.getElementById("msText");
  var msPanel = document.getElementById("ms-panel");

  function setMilestone(idx) {
    var d = msData[idx];
    if (!d) return;
    msTabs.forEach(function (b, i) {
      b.setAttribute("aria-selected", i === idx ? "true" : "false");
      b.setAttribute("tabindex", i === idx ? "0" : "-1");
      b.classList.toggle("done", i < idx);
    });
    if (msFill) msFill.style.width = ((idx / (msTabs.length - 1)) * 100) + "%";
    if (msKicker) msKicker.textContent = d.kicker;
    if (msText) msText.textContent = d.text;
    if (msPanel) msPanel.setAttribute("aria-labelledby", "ms-tab-" + idx);
  }
  msTabs.forEach(function (b) {
    b.addEventListener("click", function () {
      setMilestone(Number(b.getAttribute("data-step")));
    });
  });

  /* ---------- TAB 1: Thoracentesis Walkthrough ---------- */
  var wkData = [
    {
      kicker: "Step 1 of 4 · Ultrasound check",
      text: "You sit comfortably leaning forward slightly while the doctor uses a painless bedside ultrasound to find the exact, safest pocket of fluid."
    },
    {
      kicker: "Step 2 of 4 · Gentle numbing",
      text: "The skin on your back is cleaned and numbed with local anesthetic so you mostly feel gentle pressure rather than sharp pain."
    },
    {
      kicker: "Step 3 of 4 · Careful fluid removal",
      text: "A thin needle or small catheter gently drains fluid—usually up to 1–1.5 liters—and collects samples for lab tests (such as ADA). Tell the doctor right away if you feel chest tightness or coughing."
    },
    {
      kicker: "Step 4 of 4 · Needle removed & rest",
      text: "The needle is removed completely and a small bandage is placed. After a brief rest and check-in, most people notice easier breathing right away."
    }
  ];
  var wkTabs = Array.prototype.slice.call(document.querySelectorAll(".walk-tab[data-wk]"));
  var wkKicker = document.getElementById("wkKicker");
  var wkText = document.getElementById("wkText");
  var wkCount = document.getElementById("wkCount");
  var wkPrev = document.getElementById("wkPrev");
  var wkNext = document.getElementById("wkNext");
  var wkPanel = document.getElementById("wk-panel");
  var wkIdx = 0;

  function setWalk(idx) {
    wkIdx = Math.max(0, Math.min(wkData.length - 1, idx));
    var d = wkData[wkIdx];
    wkTabs.forEach(function (b, i) {
      b.setAttribute("aria-selected", i === wkIdx ? "true" : "false");
      b.setAttribute("tabindex", i === wkIdx ? "0" : "-1");
    });
    if (wkKicker) wkKicker.textContent = d.kicker;
    if (wkText) wkText.textContent = d.text;
    if (wkCount) wkCount.textContent = "Step " + (wkIdx + 1) + " of " + wkData.length;
    if (wkPrev) wkPrev.disabled = wkIdx === 0;
    if (wkNext) wkNext.disabled = wkIdx === wkData.length - 1;
    if (wkPanel) wkPanel.setAttribute("aria-labelledby", "wk-tab-" + wkIdx);
  }
  wkTabs.forEach(function (b) {
    b.addEventListener("click", function () { setWalk(Number(b.getAttribute("data-wk"))); });
  });
  if (wkPrev) wkPrev.addEventListener("click", function () { setWalk(wkIdx - 1); });
  if (wkNext) wkNext.addEventListener("click", function () { setWalk(wkIdx + 1); });

  /* ---------- TAB 1: Thoracentesis vs Chest Tube ---------- */
  var cmpGrid = document.getElementById("cmpGrid");
  var cmpBtns = Array.prototype.slice.call(document.querySelectorAll("[data-cmp]"));
  cmpBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var v = btn.getAttribute("data-cmp");
      cmpBtns.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      if (cmpGrid) cmpGrid.setAttribute("data-view", v);
    });
  });

  /* ---------- TAB 2: Bipolar Mood Wave ---------- */
  var waveStates = {
    steady: {
      x: 120, y: 95, zx: 28, zw: 184,
      badge: "Baseline · Euthymia",
      heading: "Steady Ground",
      inside: "Emotions rise and fall naturally with daily student life, sleep feels mostly restorative, and it is easier to think clearly and stay connected to your goals.",
      helps: "Keep your sleep and wake times steady, take prescribed medicines consistently, enjoy calm walks between your dorm and classes, and jot down what keeps you feeling anchored."
    },
    high: {
      x: 336, y: 38, zx: 244, zw: 184,
      badge: "Elevated · Hypomania / Mania",
      heading: "Rising / High Energy",
      inside: "Thoughts can move fast, sleep feels less necessary, and ideas or emotions can feel unusually bright, urgent, or irritable.",
      helps: "Lower stimulation in the evening (dim lights, quieter screens), protect sleep time, pause big decisions for 24 hours, and check in with your doctor early if sleep drops for 2+ nights."
    },
    low: {
      x: 504, y: 148, zx: 416, zw: 196,
      badge: "Depleted · Depressive Phase",
      heading: "Heavy / Low Energy",
      inside: "Even simple tasks can feel heavy, motivation dips, concentration slows down, and you may feel like pulling away from everyone.",
      helps: "Shrink the day to gentle basics: drink water, eat something simple, step outside for a short daylight walk when you can, avoid harsh self-criticism, and let your doctor know if heaviness lingers."
    }
  };
  var waveBtns = Array.prototype.slice.call(document.querySelectorAll("[data-wave]"));
  var waveZone = document.getElementById("waveZone");
  var waveMarker = document.getElementById("waveMarker");
  var waveLabels = Array.prototype.slice.call(document.querySelectorAll("[data-wlbl]"));
  var waveBadge = document.getElementById("waveBadge");
  var waveHeading = document.getElementById("waveHeading");
  var waveInside = document.getElementById("waveInside");
  var waveHelps = document.getElementById("waveHelps");
  var wavePanel = document.getElementById("wavePanel");

  waveBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var k = btn.getAttribute("data-wave");
      var d = waveStates[k];
      if (!d) return;
      waveBtns.forEach(function (b) { b.setAttribute("aria-selected", b === btn ? "true" : "false"); });
      if (waveZone) { waveZone.setAttribute("x", String(d.zx)); waveZone.setAttribute("width", String(d.zw)); }
      if (waveMarker) waveMarker.setAttribute("transform", "translate(" + d.x + ", " + d.y + ")");
      waveLabels.forEach(function (l) { l.classList.toggle("active", l.getAttribute("data-wlbl") === k); });
      if (waveBadge) waveBadge.textContent = d.badge;
      if (waveHeading) waveHeading.textContent = d.heading;
      if (waveInside) waveInside.textContent = d.inside;
      if (waveHelps) waveHelps.textContent = d.helps;
      if (wavePanel) wavePanel.setAttribute("aria-labelledby", btn.id);
    });
  });

  /* ---------- TAB 3: Mild Dextroscoliosis Spine Visual ---------- */
  var spineBtns = Array.prototype.slice.call(document.querySelectorAll("[data-spine]"));
  var spinePath = document.getElementById("spinePath");
  var vertebrae = Array.prototype.slice.call(document.querySelectorAll("#vertebraeGroup circle"));
  var spineCap = document.getElementById("spineCap");

  var spineData = {
    neutral: {
      d: "M 120 42 C 120 84, 120 120, 120 140 C 120 170, 120 205, 120 240",
      xs: [120, 120, 120, 120, 120, 120, 120, 120, 120, 120],
      cap: "<strong>Neutral Alignment:</strong> Viewed from behind, the spine lines up straight along the center reference line with balanced shoulders."
    },
    mild: {
      d: "M 120 42 C 120 74, 134 106, 134 134 C 134 162, 120 194, 120 240",
      xs: [120, 122, 127, 132, 134, 132, 127, 122, 120, 120],
      cap: "<strong>Mild Rightward Curve (10°–25°):</strong> A subtle, gentle curve toward the right in the mid-back. Often noticed only on an X-ray or as mild one-sided muscle tiredness after long study sessions."
    }
  };

  spineBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var k = btn.getAttribute("data-spine");
      var d = spineData[k];
      if (!d) return;
      spineBtns.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      if (spinePath) spinePath.setAttribute("d", d.d);
      vertebrae.forEach(function (c, i) {
        if (d.xs[i] !== undefined) c.setAttribute("cx", String(d.xs[i]));
      });
      if (spineCap) spineCap.innerHTML = d.cap;
    });
  });

  /* ---------- TAB 3: Everyday Student Spine Comfort Tabs ---------- */
  var comfortData = {
    desk: {
      title: "Dorm & Study Desk Comfort",
      items: [
        "Keep your laptop or notes near eye level and feet flat on the floor so your upper back doesn't hunch forward.",
        "Tuck a small rolled towel or soft cushion behind your lower back if your dorm chair feels hollow.",
        "Stand up for 1–2 minutes every 40–50 minutes of studying for a gentle shoulder roll and reach."
      ]
    },
    sleep: {
      title: "Sleeping Comfort",
      items: [
        "A medium-firm mattress generally supports the spine more evenly than a very saggy bed.",
        "If you sleep on your side, placing a pillow between your knees helps keep your hips and lower back relaxed.",
        "If you sleep on your back, a small pillow under your knees eases tension along the lower spine."
      ]
    },
    move: {
      title: "Campus Walks & Maleta",
      items: [
        "Walking between your dorm and school activities is wonderful, gentle movement—wear comfortable, cushioned shoes.",
        "Keep your maleta light, switch pulling hands every so often on longer walks, and bend your knees—not your back—when lifting it over steps or curbs.",
        "Notice your posture lightly as you walk—relaxed shoulders and easy breathing, never stiff or forced."
      ]
    }
  };
  var cfBtns = Array.prototype.slice.call(document.querySelectorAll("[data-comfort]"));
  var cfTitle = document.getElementById("cfTitle");
  var cfList = document.getElementById("cfList");
  var cfPanel = document.getElementById("cf-panel");

  cfBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var k = btn.getAttribute("data-comfort");
      var d = comfortData[k];
      if (!d) return;
      cfBtns.forEach(function (b) { b.setAttribute("aria-selected", b === btn ? "true" : "false"); });
      if (cfTitle) cfTitle.textContent = d.title;
      if (cfList) cfList.innerHTML = d.items.map(function (t) { return "<li>" + t + "</li>"; }).join("");
      if (cfPanel) cfPanel.setAttribute("aria-labelledby", btn.id);
    });
  });

  /* ---------- Per-Tab Do's & Don'ts Switchers ---------- */
  var ddBtns = Array.prototype.slice.call(document.querySelectorAll("[data-dd-group]"));
  ddBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var group = btn.getAttribute("data-dd-group");
      var view = btn.getAttribute("data-dd-view");
      ddBtns.forEach(function (b) {
        if (b.getAttribute("data-dd-group") === group) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        }
      });
      var container = document.querySelector('[data-dd-container="' + group + '"]');
      if (!container) return;
      var cards = Array.prototype.slice.call(container.querySelectorAll(".dd-card"));
      cards.forEach(function (card) {
        var kind = card.getAttribute("data-kind");
        card.hidden = view !== "both" && kind !== view;
      });
    });
  });

  /* ---------- Saved Daily Checklist ---------- */
  var STORAGE_KEY = "yabisha-duality-checklist-v2";
  var checks = Array.prototype.slice.call(document.querySelectorAll("#checklist input[type='checkbox']"));
  var cpText = document.getElementById("cpText");
  var cpReset = document.getElementById("cpReset");

  function updateChecklistUI() {
    var done = checks.filter(function (c) { return c.checked; }).length;
    if (cpText) cpText.textContent = done + " of " + checks.length + " checked";
  }

  function loadChecklist() {
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch (e) {}
    checks.forEach(function (c) {
      c.checked = Boolean(saved[c.getAttribute("data-id")]);
    });
    updateChecklistUI();
  }

  function saveChecklist() {
    var data = {};
    checks.forEach(function (c) {
      if (c.checked) data[c.getAttribute("data-id")] = true;
    });
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) {}
    updateChecklistUI();
  }

  checks.forEach(function (c) { c.addEventListener("change", saveChecklist); });
  if (cpReset) {
    cpReset.addEventListener("click", function () {
      checks.forEach(function (c) { c.checked = false; });
      saveChecklist();
    });
  }
  loadChecklist();
})();
