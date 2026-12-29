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

  /* ---------- Scenario Tabs ---------- */
  var scenarios = {
    tb: {
      intro: "When pleural fluid or anti-TB medicines make her winded or wiped out, slowing the pace with her brings immediate comfort.",
      tryItems: [
        "&ldquo;No rush at all—let's walk slow and take a breather whenever you want.&rdquo;",
        "Help pull or lift her maleta up stairs, or bring warm food and water to her dorm so she can save her energy.",
        "Offer gentle, warm check-ins on her 6-month medicine routine without sounding like you're policing her.",
        "Know the urgent signs: if shortness of breath suddenly worsens or chest pain spikes, calmly help her get evaluated right away."
      ],
      skipItems: [
        "Rushing her up stairs, across campus, or through errands while she is catching her breath.",
        "Minimizing fatigue with &ldquo;you looked fine yesterday&rdquo;—TB healing comes in waves.",
        "Panicking about thoracentesis or fluid returning partly; stay calm and let her doctor guide the plan."
      ]
    },
    low: {
      intro: "When a low wave hits, she often doesn't need a pep talk—she needs quiet warmth and zero pressure to pretend she's okay.",
      tryItems: [
        "&ldquo;You don't have to force a smile with me. I'm right here—want quiet company or a little rest?&rdquo;",
        "Offer tiny, concrete care: a glass of water, a favorite snack, or sitting nearby while she rests.",
        "Remind her gently that low days are temporary and that you still love her just as much on quiet days."
      ],
      skipItems: [
        "Saying &ldquo;just think positive&rdquo; or &ldquo;you have nothing to be sad about.&rdquo;",
        "Taking quietness or shorter replies personally as rejection.",
        "Piling on big advice lists when her energy is already near zero."
      ]
    },
    high: {
      intro: "When energy rises or sleep drops, a calm, grounded voice from you helps soften the rush without sparking a power struggle.",
      tryItems: [
        "Keep your tone soft, steady, and unhurried—calmness is contagious.",
        "Gently encourage winding down at night (dimmer lights, calmer hangout, protecting sleep).",
        "Suggest pausing big purchases, big commitments, or intense conversations until after a good night's sleep.",
        "If sleep drops for 2+ nights in a row, warmly offer to help her check in with her doctor."
      ],
      skipItems: [
        "Arguing loudly or matching fast, intense energy with frustration.",
        "Encouraging late-night plans, caffeine, or all-nighters when she already seems wired.",
        "Shaming or lecturing her—save deeper reflections for a calm, steady day."
      ]
    },
    spine: {
      intro: "Long study days and walking around campus can leave her mid-back sore—thoughtful, understated support helps her stay comfortable.",
      tryItems: [
        "Quietly offer to pull her maleta or lift it up stairs during longer walks between dorm and school.",
        "Suggest short sit-down breaks or a cozy cushion behind her back when studying together.",
        "Keep walks relaxed and at her pace—gentle movement helps her back feel loose and supported."
      ],
      skipItems: [
        "Repeatedly pointing out her posture or telling her to &ldquo;sit up straight.&rdquo;",
        "Treating mild dextroscoliosis as scary or fragile—it is common and very manageable.",
        "Rushing her through long days with a heavy maleta and no breaks."
      ]
    },
    love: {
      intro: "The strongest support is everyday love that sees all of who she is—her humor, faith, dreams, and tenderness—far beyond any diagnosis.",
      tryItems: [
        "Talk about how she likes to be supported on calm, steady days—before a hard day arrives.",
        "Celebrate ordinary good days, quiet walks, and small wins together.",
        "Be honest and gentle about your own energy too: &ldquo;I love you and want to listen well—give me 20 minutes to recharge.&rdquo;"
      ],
      skipItems: [
        "Reducing every bad mood or tired evening to a medical symptom.",
        "Trying to act as her therapist or doctor instead of her loving partner.",
        "Bottling up your own exhaustion until you feel overwhelmed."
      ]
    }
  };

  var scBtns = Array.prototype.slice.call(document.querySelectorAll("[data-sc]"));
  var scIntro = document.getElementById("scIntro");
  var scTry = document.getElementById("scTry");
  var scSkip = document.getElementById("scSkip");
  var scPanel = document.getElementById("scPanel");

  scBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var k = btn.getAttribute("data-sc");
      var d = scenarios[k];
      if (!d) return;
      scBtns.forEach(function (b) { b.setAttribute("aria-selected", b === btn ? "true" : "false"); });
      if (scIntro) scIntro.textContent = d.intro;
      if (scTry) scTry.innerHTML = d.tryItems.map(function (t) { return "<li>" + t + "</li>"; }).join("");
      if (scSkip) scSkip.innerHTML = d.skipItems.map(function (t) { return "<li>" + t + "</li>"; }).join("");
      if (scPanel) scPanel.setAttribute("aria-labelledby", btn.id);
    });
  });

  /* ---------- Partner Do's & Don'ts Filter ---------- */
  var activeCat = "all";
  var activeView = "both";
  var catBtns = Array.prototype.slice.call(document.querySelectorAll("[data-pcat]"));
  var viewBtns = Array.prototype.slice.call(document.querySelectorAll("[data-pview]"));
  var ddCards = Array.prototype.slice.call(document.querySelectorAll("#partnerDdGrid .dd-card"));

  function filterPartnerDD() {
    ddCards.forEach(function (card) {
      var catMatch = activeCat === "all" || card.getAttribute("data-cat") === activeCat;
      var viewMatch = activeView === "both" || card.getAttribute("data-kind") === activeView;
      card.hidden = !(catMatch && viewMatch);
    });
  }

  catBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeCat = btn.getAttribute("data-pcat");
      catBtns.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      filterPartnerDD();
    });
  });

  viewBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeView = btn.getAttribute("data-pview");
      viewBtns.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      filterPartnerDD();
    });
  });
})();
