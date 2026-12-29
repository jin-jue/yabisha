(function () {
  "use strict";

  /* ---------- Theme Toggle (Snowy Dark default / Lavender Light) ---------- */
  var root = document.documentElement;
  var toggle = document.getElementById("themeToggle");
  var themeLabel = document.getElementById("themeLabel");
  var metaColor = document.querySelector('meta[name="theme-color"]');

  function currentTheme() {
    return root.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  function applyTheme(t, persist) {
    root.setAttribute("data-theme", t);
    if (metaColor) metaColor.content = t === "light" ? "#faf7fd" : "#0b1220";
    if (themeLabel) themeLabel.textContent = t === "light" ? "Lavender Light" : "Snowy Dark";
    if (toggle) {
      toggle.setAttribute("aria-label", t === "light" ? "Switch to Snowy Dark theme" : "Switch to Lavender Light theme");
    }
    if (persist) {
      try { localStorage.setItem("yabisha-theme", t); } catch (e) {}
      if (location.search.indexOf("theme=") !== -1 && history.replaceState) {
        var u = new URL(location.href);
        u.searchParams.delete("theme");
        history.replaceState(null, "", u.pathname + u.search + u.hash);
      }
    }
  }

  applyTheme(currentTheme(), false);
  if (toggle) {
    toggle.addEventListener("click", function () {
      applyTheme(currentTheme() === "dark" ? "light" : "dark", true);
    });
  }

  /* ---------- Gentle Snowfall Canvas (Snowy Dark only, respects reduced-motion) ---------- */
  var canvas = document.getElementById("snow");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (canvas && canvas.getContext && !reduceMotion) {
    var ctx = canvas.getContext("2d");
    var flakes = [], w = 0, h = 0, dpr = 1;

    function makeFlake(anywhere) {
      var r = Math.random() * 2.1 + 0.6;
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -10,
        r: r,
        vy: 0.25 + r * 0.24,
        vx: (Math.random() - 0.5) * 0.35,
        a: 0.22 + Math.random() * 0.5,
        sway: Math.random() * Math.PI * 2
      };
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(80, Math.max(24, (w * h) / 24000)));
      flakes = [];
      for (var i = 0; i < count; i++) flakes.push(makeFlake(true));
    }

    function tick() {
      if (currentTheme() === "dark" && !document.hidden) {
        ctx.clearRect(0, 0, w, h);
        for (var i = 0; i < flakes.length; i++) {
          var f = flakes[i];
          f.sway += 0.012;
          f.x += f.vx + Math.sin(f.sway) * 0.22;
          f.y += f.vy;
          if (f.y > h + 8) flakes[i] = makeFlake(false);
          if (f.x < -8) f.x = w + 6;
          if (f.x > w + 8) f.x = -6;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(226, 240, 255, " + f.a.toFixed(2) + ")";
          ctx.fill();
        }
      }
      requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener("resize", resize);
    requestAnimationFrame(tick);
  }

  /* ---------- Reading Progress & Active Nav Pill ---------- */
  var progressBar = document.getElementById("progressBar");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".pills a[data-nav]"));
  var sections = navLinks.map(function (a) { return document.getElementById(a.getAttribute("data-nav")); }).filter(Boolean);

  function updateScroll() {
    var doc = document.documentElement;
    var max = Math.max(1, doc.scrollHeight - window.innerHeight);
    var ratio = Math.min(1, Math.max(0, window.scrollY / max));
    if (progressBar) progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";

    var current = sections[0] ? sections[0].id : "";
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= 160) current = sections[i].id;
    }
    navLinks.forEach(function (a) {
      if (a.getAttribute("data-nav") === current) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  /* ---------- Reveal on Scroll ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.04 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- Section 1: Interactive Mood & Energy Wave ---------- */
  var moodData = {
    steady: {
      x: 120, y: 95, zoneX: 28, zoneW: 184,
      cap: "<strong>Steady Ground:</strong> Balanced energy, restful sleep, and clear day-to-day focus—the best time to build gentle routines.",
      inside: "Thoughts feel paced, sleep is reasonably restorative, and daily tasks feel manageable. Ordinary ups and downs still happen, without pulling you to extremes.",
      helps: "Keep your sleep and wake times steady, stay consistent with medication and therapy, and note your personal early warning signs while everything feels calm.",
      loved: "Enjoy ordinary moments together, celebrate consistency, and gently talk about a 'support plan' while you're both relaxed—so you already know what helps on harder days."
    },
    high: {
      x: 336, y: 38, zoneX: 244, zoneW: 184,
      cap: "<strong>Rising / High Energy (Hypomania or Mania):</strong> Thoughts, speech, and plans speed up while the need for sleep drops.",
      inside: "You may feel unusually energized, creative, confident, or irritable—like your mind has ten tabs open at once and sleep feels unnecessary.",
      helps: "Lower stimulation (dim lights, quieter rooms), pause big financial or life decisions for 48 hours, prioritize sleep, and check in with your doctor early.",
      loved: "Stay calm and unhurried, speak in a gentle tone, avoid arguing over ideas, and softly invite a restful wind-down or a check-in with their care plan."
    },
    low: {
      x: 504, y: 148, zoneX: 432, zoneW: 184,
      cap: "<strong>Heavy / Low Energy (Depression):</strong> Energy drains away, focus slows, and even small everyday tasks can feel like climbing uphill.",
      inside: "Everything can feel muted, heavy, or exhausting. Interest in favorite things may fade, sleep can swing too much or too little, and self-criticism gets louder.",
      helps: "Shrink the day to one gentle anchor (a shower, water, sunlight by a window, a meal), stay on your care plan, and reach out to a trusted person or clinician.",
      loved: "Offer warm, quiet presence instead of pep talks. Bring a snack or sit nearby, remind them they're loved, and let them know they don't have to mask how tired they feel."
    }
  };

  var moodCard = document.getElementById("moodWaveCard");
  var moodBtns = Array.prototype.slice.call(document.querySelectorAll("[data-mood].seg-btn"));
  var waveMarker = document.getElementById("waveMarker");
  var waveZone = document.getElementById("waveZone");
  var waveCap = document.getElementById("waveCap");
  var moodInside = document.getElementById("moodInside");
  var moodHelps = document.getElementById("moodHelps");
  var moodLoved = document.getElementById("moodLoved");
  var moodPanel = document.getElementById("mood-panel");

  function setMood(key) {
    var d = moodData[key];
    if (!d || !moodCard) return;
    moodCard.setAttribute("data-mood", key);
    moodBtns.forEach(function (b) {
      b.setAttribute("aria-selected", b.getAttribute("data-mood") === key ? "true" : "false");
    });
    if (waveMarker) waveMarker.setAttribute("transform", "translate(" + d.x + ", " + d.y + ")");
    if (waveZone) {
      waveZone.setAttribute("x", String(d.zoneX));
      waveZone.setAttribute("width", String(d.zoneW));
    }
    if (waveCap) waveCap.innerHTML = d.cap;
    if (moodInside) moodInside.textContent = d.inside;
    if (moodHelps) moodHelps.textContent = d.helps;
    if (moodLoved) moodLoved.textContent = d.loved;
    if (moodPanel) moodPanel.setAttribute("aria-labelledby", "mood-tab-" + key);
  }

  moodBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setMood(btn.getAttribute("data-mood"));
    });
  });

  /* ---------- Section 2: Interactive Spine Visual & Comfort Focus ---------- */
  var spineCard = document.getElementById("spineCard");
  var spineBtns = Array.prototype.slice.call(document.querySelectorAll("[data-spine].seg-btn"));
  var spinePath = document.getElementById("spinePath");
  var spineCap = document.getElementById("spineCap");
  var vertebrae = Array.prototype.slice.call(document.querySelectorAll("#vertebraeGroup circle"));

  var spineStates = {
    neutral: {
      d: "M 120 42 C 120 82, 120 112, 120 134 C 120 162, 120 194, 120 240",
      xs: [120, 120, 120, 120, 120, 120, 120, 120, 120, 120],
      cap: "<strong>Neutral Alignment:</strong> Viewed from behind, the spine stacks straight along the center line, sharing load evenly across back muscles."
    },
    mild: {
      d: "M 120 42 C 120 74, 134 106, 134 134 C 134 162, 120 194, 120 240",
      xs: [120, 122, 127, 132, 134, 132, 127, 122, 120, 120],
      cap: "<strong>Mild Rightward Curve (10°–25°):</strong> A subtle, gentle curve toward the right in the mid-back. Mostly noticeable only on an X-ray or as mild muscle tiredness on one side."
    }
  };

  function setSpine(mode) {
    var s = spineStates[mode];
    if (!s || !spineCard) return;
    spineCard.setAttribute("data-spine", mode);
    spineBtns.forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-spine") === mode ? "true" : "false");
    });
    if (spinePath) spinePath.setAttribute("d", s.d);
    vertebrae.forEach(function (c, idx) {
      if (s.xs[idx] !== undefined) c.setAttribute("cx", String(s.xs[idx]));
    });
    if (spineCap) spineCap.innerHTML = s.cap;
  }

  spineBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setSpine(btn.getAttribute("data-spine"));
    });
  });

  var comfortData = {
    desk: {
      title: "Sitting & Desk Comfort",
      items: [
        "Keep screens near eye level and feet resting flat so your upper back doesn't have to crane forward.",
        "Tuck a small rolled towel or soft cushion behind your lower back if your chair feels hollow.",
        "Change positions every 45–60 minutes—stand, roll your shoulders, or walk for two minutes."
      ],
      note: "Remember: relaxed, supported movement beats forcing yourself into a stiff 'military straight' posture."
    },
    sleep: {
      title: "Restful Sleep Posture",
      items: [
        "A medium-firm mattress supports the spine's natural curves without letting the mid-back sag.",
        "If you sleep on your side, place a soft pillow between your knees (and a small folded towel under your waist if it feels unsupported).",
        "If you sleep on your back, tuck a pillow under your knees to take gentle pressure off the lower spine."
      ],
      note: "Good sleep posture helps both back muscles and bipolar mood stability recover overnight."
    },
    move: {
      title: "Moving & Carrying Gently",
      items: [
        "Choose a two-strap backpack over a heavy one-shoulder tote so weight stays balanced.",
        "Bend at the hips and knees—keeping items close to your body—when lifting anything heavier than a grocery bag.",
        "Favor low-impact, symmetric exercises like walking, swimming, Pilates, bridges, and PT-guided core work."
      ],
      note: "A mild curve doesn't mean you are fragile—gentle, steady strength is your spine's best friend."
    }
  };

  var cfBtns = Array.prototype.slice.call(document.querySelectorAll("[data-comfort]"));
  var cfTitle = document.getElementById("cfTitle");
  var cfList = document.getElementById("cfList");
  var cfNote = document.getElementById("cfNote");
  var cfPanel = document.getElementById("cf-panel");

  cfBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-comfort");
      var d = comfortData[key];
      if (!d) return;
      cfBtns.forEach(function (b) { b.setAttribute("aria-selected", b === btn ? "true" : "false"); });
      if (cfTitle) cfTitle.textContent = d.title;
      if (cfList) {
        cfList.innerHTML = d.items.map(function (t) { return "<li>" + t + "</li>"; }).join("");
      }
      if (cfNote) cfNote.textContent = d.note;
      if (cfPanel) cfPanel.setAttribute("aria-labelledby", btn.id);
    });
  });

  /* ---------- Section 3: Filterable Do's & Don'ts ---------- */
  var catBtns = Array.prototype.slice.call(document.querySelectorAll(".pill-filter[data-cat]"));
  var viewBtns = Array.prototype.slice.call(document.querySelectorAll(".view-btn[data-side]"));
  var ddGrid = document.getElementById("doDontGrid");
  var ddItems = Array.prototype.slice.call(document.querySelectorAll(".dd-list li[data-topic]"));

  catBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var cat = btn.getAttribute("data-cat");
      catBtns.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      ddItems.forEach(function (li) {
        li.hidden = (cat !== "all" && li.getAttribute("data-topic") !== cat);
      });
    });
  });

  viewBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var side = btn.getAttribute("data-side");
      viewBtns.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      if (ddGrid) ddGrid.setAttribute("data-view", side);
    });
  });

  /* ---------- Section 4: Relationship Scenarios ---------- */
  var scenarios = {
    low: {
      intro: "Low days can make even simple replies feel heavy. Presence and gentleness matter far more than pep talks.",
      tryItems: [
        "<em>“You don't have to pretend you're okay with me. I'm right here—want quiet company or a warm drink?”</em>",
        "Offer tiny, low-pressure help (bringing water, sitting nearby, handling one small chore).",
        "Remind them gently that this heavy wave will pass, without rushing them out of it."
      ],
      skipItems: [
        "<em>“Just cheer up”</em> or <em>“Everyone gets sad sometimes”</em>—it can make them feel unseen.",
        "Taking quietness or low energy personally as a sign they don't care about you.",
        "Listing five rapid-fire fixes when they mostly need a safe place to exhale."
      ]
    },
    high: {
      intro: "When energy rises quickly or sleep drops, a calm, grounded tone helps keep things safe and steady.",
      tryItems: [
        "<em>“I love your energy—let's pause, grab some water, and see how we feel after a good night's rest.”</em>",
        "Keep the environment calmer (softer lighting, fewer loud errands) and gently encourage their sleep routine.",
        "If you've agreed on an early-warning plan together, kindly suggest checking in with their doctor."
      ],
      skipItems: [
        "Arguing loudly, mocking big ideas, or matching rapid-fire energy with confrontation.",
        "Saying <em>“You're being manic again”</em> as an accusation—speak about specific care signs instead.",
        "Agreeing to impulsive big commitments or late-night marathons just to keep the peace."
      ]
    },
    back: {
      intro: "Mild back fatigue or upper-back tightness can quietly drain patience and mood—small physical kindnesses go a long way.",
      tryItems: [
        "<em>“Want to pause for a quick stretch, or switch who carries the heavier bag?”</em>",
        "Offer a warm compress, a supportive pillow, or a short unhurried walk instead of long sitting marathons.",
        "Validate discomfort without turning it into fear—reassure them that taking a rest break is smart."
      ],
      skipItems: [
        "Constantly policing their posture with <em>“Sit up straight!”</em>—it adds stress and muscle tension.",
        "Dismissing aches because the curve is labeled 'mild'—mild curves can still cause real muscle tiredness.",
        "Pushing through long, uncomfortable rides or heavy errands without brief stretch stops."
      ]
    },
    love: {
      intro: "Strong relationships separate the person you love from their symptoms—and protect both people's well-being.",
      tryItems: [
        "Ask open, curious questions on calm days: <em>“What helps you feel most supported when you're tired?”</em>",
        "Celebrate ordinary joy, laughter, and cozy rituals that have nothing to do with health labels.",
        "Hold kind, clear boundaries about your own rest and needs—healthy care goes both ways."
      ],
      skipItems: [
        "Treating every ordinary mood or bad day as a medical episode.",
        "Trying to be their therapist or doctor instead of their loving partner or friend.",
        "Burning yourself out silently—get your own support and downtime too."
      ]
    }
  };

  var scBtns = Array.prototype.slice.call(document.querySelectorAll("[data-scenario]"));
  var scIntro = document.getElementById("scIntro");
  var scTry = document.getElementById("scTry");
  var scSkip = document.getElementById("scSkip");
  var scPanel = document.getElementById("sc-panel");

  scBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-scenario");
      var d = scenarios[key];
      if (!d) return;
      scBtns.forEach(function (b) { b.setAttribute("aria-selected", b === btn ? "true" : "false"); });
      if (scIntro) scIntro.textContent = d.intro;
      if (scTry) scTry.innerHTML = d.tryItems.map(function (t) { return "<li>" + t + "</li>"; }).join("");
      if (scSkip) scSkip.innerHTML = d.skipItems.map(function (t) { return "<li>" + t + "</li>"; }).join("");
      if (scPanel) scPanel.setAttribute("aria-labelledby", btn.id);
    });
  });

  /* ---------- Section 5: Saved Daily Checklist ---------- */
  var STORAGE_KEY = "yabisha-duality-checklist";
  var checks = Array.prototype.slice.call(document.querySelectorAll("#checklist input[type='checkbox']"));
  var cpText = document.getElementById("cpText");
  var cpReset = document.getElementById("cpReset");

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

  function updateChecklistUI() {
    var done = checks.filter(function (c) { return c.checked; }).length;
    if (cpText) cpText.textContent = done + " of " + checks.length + " checked";
  }

  checks.forEach(function (c) { c.addEventListener("change", saveChecklist); });
  if (cpReset) {
    cpReset.addEventListener("click", function () {
      checks.forEach(function (c) { c.checked = false; });
      saveChecklist();
    });
  }
  loadChecklist();

  /* ---------- Print Button ---------- */
  var printBtn = document.getElementById("printBtn");
  if (printBtn) {
    printBtn.addEventListener("click", function () { window.print(); });
  }
})();
