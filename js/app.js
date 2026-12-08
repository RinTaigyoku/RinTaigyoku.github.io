(function () {
  const cfg = window.SITE_CONFIG;
  const $ = (sel) => document.querySelector(sel);

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ── 1. Scramble-Decode Text Engine ──────────────────────────────────── */
  const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>";
  const decodeRafs = new WeakMap();

  function decodeText(el, targetText, duration) {
    if (!el) return;
    const prev = decodeRafs.get(el);
    if (prev) cancelAnimationFrame(prev);

    const src = String(targetText);
    const total = duration || Math.min(680, 24 * src.length + 130);
    const tailLen = 3;
    const t0 = performance.now();

    function step(now) {
      const p = Math.min(1, (now - t0) / total);
      const n = Math.max(Math.min(src.length, tailLen), Math.floor(p * (src.length + tailLen)));
      const solid = Math.max(0, Math.min(src.length, n - tailLen));
      let tail = "";
      for (let i = solid; i < Math.min(src.length, n); i++) {
        tail +=
          src[i] === " "
            ? " "
            : GLYPHS[(i * 7 + Math.floor(now / 40) * 13 + src.charCodeAt(i)) % GLYPHS.length];
      }
      el.textContent = src.slice(0, solid) + tail;
      if (p < 1) {
        decodeRafs.set(el, requestAnimationFrame(step));
      } else {
        el.textContent = src;
        decodeRafs.delete(el);
      }
    }
    decodeRafs.set(el, requestAnimationFrame(step));
  }

  /* ── 2. Hydrate Content from SITE_CONFIG ─────────────────────────────── */
  if (cfg) {
    if (cfg.topBrand) {
      $("#tb1").textContent = cfg.topBrand.line1;
      $("#tb2").textContent = cfg.topBrand.line2;
      $("#tb3a").textContent = cfg.topBrand.line3Thin;
      $("#tb3b").textContent = cfg.topBrand.line3Bold;
    }
    if (cfg.coreBox) {
      $("#coreTag").textContent = cfg.coreBox.tag;
      $("#coreTitle1").textContent = cfg.coreBox.title1;
      $("#coreTitle2").textContent = cfg.coreBox.title2;
      $("#coreSub").textContent = cfg.coreBox.sub;
    }
    if (cfg.profile) {
      $("#avatarImg").src = cfg.profile.avatarUrl;
      $("#npBadge").textContent = cfg.profile.badge;
      $("#npName").textContent = cfg.profile.name;
      $("#npLine1").textContent = cfg.profile.line1;
    }
    if (cfg.about) {
      $("#aboutTitle").textContent = cfg.about.title;
      $("#aboutSummary").textContent = cfg.about.summary;
      $("#aboutRows").innerHTML = cfg.about.items
        .map((it) => `<div class="about-row"><span>${esc(it.k)}</span><span>${esc(it.v)}</span></div>`)
        .join("");
    }
    if (Array.isArray(cfg.navItems)) {
      $("#navMenu").innerHTML = cfg.navItems
        .map((item, idx) => {
          const code = item.code || String(idx + 1).padStart(2, "0");
          const isInternal = item.action === "about";
          const arrow = isInternal ? "→" : "↗";
          const inner = `
            <span class="rhine-nav-idx">${esc(code)}</span>
            <span class="rhine-nav-body">
              <span class="rhine-nav-zh">${esc(item.label)}</span>
              <span class="rhine-nav-en" data-en="${esc(item.en)}">${esc(item.en)}</span>
            </span>
            <span class="rhine-nav-arrow" aria-hidden="true">${arrow}</span>
          `;
          if (isInternal) {
            return `<button class="rhine-nav-item" style="--idx:${idx}" type="button" data-action="about">${inner}</button>`;
          }
          return `<a class="rhine-nav-item" style="--idx:${idx}" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${inner}</a>`;
        })
        .join("");
    }
    if (cfg.rightSign) {
      $("#signRole").textContent = cfg.rightSign.role;
      $("#signName").textContent = cfg.rightSign.name;
      $("#signCode").textContent = cfg.rightSign.code;
    }
    if (cfg.footer) {
      $("#footLeft").textContent = cfg.footer.left;
      $("#footRight").textContent = cfg.footer.right;
    }
  }

  /* ── 3. Initialize Native WebGL2 400-Fin 3D Rhine Sculpture ──────────── */
  const sculpture =
    typeof window.createRhineSculpture === "function"
      ? window.createRhineSculpture($("#rhineGL"))
      : null;

  if (sculpture) {
    // Lock diagonal asymmetric callouts directly onto moving 3D Möbius curve coordinates
    sculpture.bindAnchor($("#coTop"), 1.30 * Math.PI); // Upper-right descending span (clear above fins & right panel)
    sculpture.bindAnchor($("#coBot"), 0.74 * Math.PI); // Lower-center belly (right of rail, left of panel on both 16:9 & 16:10)
  }

  /* Hover decode + rail cursor + core-box telemetry sync + travelling wave pulse through 400 3D fins */
  const hasFinePointer = !!(window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  const railCursor = $("#railCursor");
  const coreSubEl = $("#coreSub");
  const coreBoxEl = $("#coreBox");
  const navMenu = $("#navMenu");
  const defaultCoreSub = cfg && cfg.coreBox ? cfg.coreBox.sub : "SAKURA TECH-RAIN";
  const cursorStops = ["24%", "66%", "79%"];
  const pulseOrigins = [0.22, 0.5, 0.78];
  const coreSubLabels = ["01 // ABOUT DOSSIER", "02 // GITHUB PROFILE", "03 // XIANYU SHOP"];
  let coreResetTimer = 0;

  function clearCoreResetTimer() {
    if (coreResetTimer) {
      clearTimeout(coreResetTimer);
      coreResetTimer = 0;
    }
  }

  if (hasFinePointer) {
    document.querySelectorAll(".rhine-nav-item").forEach((item, idx) => {
      const enEl = item.querySelector(".rhine-nav-en");
      const orig = enEl ? enEl.getAttribute("data-en") || enEl.textContent : "";
      item.addEventListener("mouseenter", () => {
        clearCoreResetTimer();
        if (enEl) decodeText(enEl, orig, 220);
        if (railCursor) railCursor.style.setProperty("--cursor-y", cursorStops[idx] || "24%");
        if (coreSubEl) decodeText(coreSubEl, coreSubLabels[idx] || defaultCoreSub, 240);
        if (sculpture) sculpture.triggerPulse(pulseOrigins[idx] || 0.25);
      });
    });

    if (navMenu && coreSubEl) {
      navMenu.addEventListener("mouseleave", () => {
        clearCoreResetTimer();
        decodeText(coreSubEl, defaultCoreSub, 260);
      });
    }
  }

  if (coreBoxEl) {
    coreBoxEl.addEventListener("click", () => {
      clearCoreResetTimer();
      if (sculpture) sculpture.triggerPulse(0.0);
      if (coreSubEl) decodeText(coreSubEl, "RESONANCE // PULSE", 260);
      coreResetTimer = setTimeout(() => {
        coreResetTimer = 0;
        if (coreSubEl) decodeText(coreSubEl, defaultCoreSub, 280);
      }, 900);
    });
  }

  /* Minimal Top-Right Rhine Clock (UTC+8, paused while tab is hidden) */
  const clockHM = $("#clockHM");
  const clockSec = $("#clockSec");
  const clockDate = $("#clockDate");
  const days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const pad2 = (n) => String(n).padStart(2, "0");
  let clockTimer = 0;

  function updateClock() {
    if (!clockHM) return;
    const now = new Date();
    const bj = new Date(now.getTime() + (now.getTimezoneOffset() + 480) * 60000);
    clockHM.textContent = `${pad2(bj.getHours())}:${pad2(bj.getMinutes())}`;
    if (clockSec) clockSec.textContent = pad2(bj.getSeconds());
    if (clockDate) {
      clockDate.textContent = `${days[bj.getDay()]} · ${pad2(bj.getDate())} ${months[bj.getMonth()]} · T2D`;
    }
  }

  function syncClockTimer() {
    if (clockTimer) {
      clearInterval(clockTimer);
      clockTimer = 0;
    }
    if (!document.hidden && clockHM) {
      updateClock();
      clockTimer = setInterval(updateClock, 1000);
    }
  }
  syncClockTimer();
  document.addEventListener("visibilitychange", syncClockTimer);

  /* ── 4. Adaptive System Light/Dark Mode + GPU Optical Wipe ───────────── */
  const mediaDark = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  const themeModeTag = $("#themeModeTag");
  const themeToggle = $("#themeToggle");
  const themeWave = $("#themeWave");
  let isThemeSwitching = false;

  function getStoredPref() {
    try {
      const v = localStorage.getItem("rl_theme_pref");
      return v === "light" || v === "dark" ? v : "auto";
    } catch (_) {
      return "auto";
    }
  }

  function resolveEffectiveTheme(pref) {
    return pref === "auto"
      ? mediaDark && mediaDark.matches
        ? "dark"
        : "light"
      : pref;
  }

  function commitThemeDom(pref, instantGL) {
    const effective = resolveEffectiveTheme(pref);
    document.documentElement.setAttribute("data-theme", effective);
    if (sculpture) sculpture.setDark(effective === "dark", !!instantGL);
    if (themeToggle) {
      themeToggle.setAttribute("data-mode", pref);
      const titles = {
        auto: `当前：跟随系统自适应 (${effective === "dark" ? "深色" : "浅色"}) · 点击切换 (T)`,
        light: "当前：浅色模式 · 点击切换 (T)",
        dark: "当前：深色模式 · 点击切换 (T)"
      };
      themeToggle.title = titles[pref] || titles.auto;
    }
    if (themeModeTag) {
      themeModeTag.textContent = pref === "auto" ? "AUTO" : effective.toUpperCase();
    }
    try {
      if (pref === "auto") localStorage.removeItem("rl_theme_pref");
      else localStorage.setItem("rl_theme_pref", pref);
    } catch (_) {}
  }

  function fireScanSweep() {
    if (!themeWave) return;
    themeWave.classList.remove("is-rippling");
    void themeWave.offsetWidth;
    themeWave.classList.add("is-rippling");
  }

  function applyThemePref(pref, animate) {
    const prevEffective = document.documentElement.getAttribute("data-theme") || "light";
    const nextEffective = resolveEffectiveTheme(pref);

    if (!animate || prevEffective === nextEffective) {
      commitThemeDom(pref, true);
      if (animate && themeModeTag) {
        decodeText(themeModeTag, pref === "auto" ? "AUTO" : nextEffective.toUpperCase(), 200);
      }
      return;
    }

    if (typeof document.startViewTransition === "function") {
      isThemeSwitching = true;
      if (sculpture) sculpture.setPaused(true);
      document.documentElement.classList.add("is-vt-switching");
      const vt = document.startViewTransition(() => {
        commitThemeDom(pref, true);
      });
      vt.ready
        .then(() => {
          fireScanSweep();
          document.documentElement.animate(
            { clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"] },
            {
              duration: 380,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)"
            }
          );
        })
        .catch(() => {});
      vt.finished.finally(() => {
        isThemeSwitching = false;
        if (sculpture) sculpture.setPaused(false);
        document.documentElement.classList.remove("is-vt-switching");
        if (themeModeTag) {
          decodeText(themeModeTag, pref === "auto" ? "AUTO" : nextEffective.toUpperCase(), 200);
        }
      });
    } else {
      fireScanSweep();
      commitThemeDom(pref, false);
      if (themeModeTag) {
        decodeText(themeModeTag, pref === "auto" ? "AUTO" : nextEffective.toUpperCase(), 200);
      }
    }
  }

  let themePref = getStoredPref();
  applyThemePref(themePref, false);

  if (mediaDark) {
    const onSystemChange = () => {
      if (themePref === "auto") applyThemePref("auto", true);
    };
    if (mediaDark.addEventListener) mediaDark.addEventListener("change", onSystemChange);
    else if (mediaDark.addListener) mediaDark.addListener(onSystemChange);
  }

  function cycleTheme() {
    if (isThemeSwitching) return;
    const currentEffective = document.documentElement.getAttribute("data-theme") || "light";
    if (themePref === "auto") {
      themePref = currentEffective === "dark" ? "light" : "dark";
    } else if (themePref === "dark") {
      themePref = mediaDark && mediaDark.matches ? "auto" : "light";
    } else {
      themePref = mediaDark && !mediaDark.matches ? "auto" : "dark";
    }
    applyThemePref(themePref, true);
  }

  if (themeToggle) themeToggle.addEventListener("click", () => cycleTheme());

  /* ── 5. Official Rhine Lab Access PV Opening -> 3D Fin Assembly ──────── */
  const scene = $("#scene");
  const boot = $("#bootCurtain");
  const bootDecode = $("#bootDecode");
  let timers = [];
  let bootFinished = false;

  function clearAllTimers() {
    clearCoreResetTimer();
    timers.forEach((id) => clearTimeout(id));
    timers = [];
  }

  function enterMainStage() {
    bootFinished = true;
    clearAllTimers();
    if (boot) {
      boot.classList.add("is-done");
      boot.classList.remove("b-act1", "b-act2");
    }

    // Trigger live WebGL2 400-fin 3D infinity sculpture pen-stroke assembly!
    document.body.classList.add("gl-on");
    if (sculpture) sculpture.playAssemble();

    // Beat 4: X-cross lines swing & lock into vertical architectural rail
    timers.push(
      setTimeout(() => {
        scene.classList.remove("is-unactive");
        scene.classList.add("is-preload");
        decodeText($("#signName"), cfg && cfg.rightSign ? cfg.rightSign.name : "RINTAIGYOKU", 480);
      }, 220)
    );

    // Beat 5: Frosted 3D Personnel Card unfolds + 3D-tracked callouts decode
    timers.push(
      setTimeout(() => {
        scene.classList.add("is-active");
        decodeText($("#coTitle1"), "ARKNIGHTS-T2D", 520);
        decodeText($("#coTitle2"), "GENERAL ACCESS", 560);
      }, 860)
    );
  }

  function runChoreography() {
    clearAllTimers();
    bootFinished = false;
    $("#navCol").classList.remove("is-about");
    document.body.classList.remove("gl-on");
    if (sculpture) sculpture.resetAssemble();

    scene.classList.remove("is-preload", "is-active");
    scene.classList.add("is-unactive");

    if (boot) {
      boot.classList.remove("is-done", "b-act1", "b-act2");
      void boot.offsetWidth;
    }

    // Act 1: Rhine Lab (+ ∞ -) vector path draw + concentric reticle + decode
    timers.push(
      setTimeout(() => {
        if (boot) boot.classList.add("b-act1");
        decodeText(bootDecode, "SYNTHESIZE INFORMATION // ANALYSIS OS", 620);
      }, 50)
    );

    // Act 2: Official "WELCOME TO [ ARKNIGHTS-T2D ] DATABASE" lockup
    timers.push(
      setTimeout(() => {
        if (boot) boot.classList.add("b-act2");
      }, 960)
    );

    // Act 3: Reveal main stage & assemble 400 WebGL2 3D ceramic fins
    timers.push(
      setTimeout(() => {
        enterMainStage();
      }, 1820)
    );
  }

  runChoreography();

  const bootSkip = $("#bootSkip");
  if (bootSkip) {
    bootSkip.addEventListener("click", (e) => {
      e.stopPropagation();
      enterMainStage();
    });
  }
  if (boot) {
    boot.addEventListener("click", () => {
      if (!bootFinished) enterMainStage();
    });
  }

  const replayBtn = $("#replayBtn");
  if (replayBtn) replayBtn.addEventListener("click", runChoreography);

  /* ── 6. On-Demand Crisp 2D Mouse Parallax (No 3D Text-Blurring Warp) ── */
  const stage3d = $("#stage3d");
  const panel3d = $("#panel3d");
  let targetX = 0;
  let targetY = 0;
  let curX = 0;
  let curY = 0;
  let lastShiftX = NaN;
  let lastShiftY = NaN;
  let tiltRaf = 0;
  let panelRect = null;
  let pendingSheenX = null;
  let pendingSheenY = null;

  function refreshPanelRect() {
    panelRect = panel3d ? panel3d.getBoundingClientRect() : null;
  }

  function scheduleTilt() {
    if (!tiltRaf) tiltRaf = requestAnimationFrame(tickTilt);
  }

  function tickTilt() {
    tiltRaf = 0;
    if (isThemeSwitching || document.hidden) return;

    curX += (targetX - curX) * 0.1;
    curY += (targetY - curY) * 0.1;

    if (stage3d) {
      // Integer-snapped 2D parallax; write DOM only when integer pixel changes
      const sx = Math.round(curX);
      const sy = Math.round(curY);
      if (sx !== lastShiftX) {
        lastShiftX = sx;
        stage3d.style.setProperty("--shift-x", `${sx}px`);
      }
      if (sy !== lastShiftY) {
        lastShiftY = sy;
        stage3d.style.setProperty("--shift-y", `${sy}px`);
      }
    }
    if (panel3d && pendingSheenX !== null) {
      panel3d.style.setProperty("--sheen-x", `${pendingSheenX.toFixed(1)}%`);
      panel3d.style.setProperty("--sheen-y", `${pendingSheenY.toFixed(1)}%`);
      pendingSheenX = null;
      pendingSheenY = null;
    }

    if (Math.abs(targetX - curX) > 0.08 || Math.abs(targetY - curY) > 0.08) {
      tiltRaf = requestAnimationFrame(tickTilt);
    }
  }

  if (hasFinePointer) {
    window.addEventListener(
      "mousemove",
      (e) => {
        if (window.innerWidth <= 1040 || !bootFinished) return;
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        targetX = -nx * 14;
        targetY = -ny * 10;
        if (sculpture) sculpture.setParallax(nx * 2, ny * 2);

        if (!panelRect && panel3d) refreshPanelRect();
        if (panelRect && panelRect.width > 0) {
          pendingSheenX = Math.max(0, Math.min(100, ((e.clientX - panelRect.left) / panelRect.width) * 100));
          pendingSheenY = Math.max(0, Math.min(100, ((e.clientY - panelRect.top) / panelRect.height) * 100));
        }
        scheduleTilt();
      },
      { passive: true }
    );

    window.addEventListener("resize", () => { panelRect = null; }, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && tiltRaf) {
        cancelAnimationFrame(tiltRaf);
        tiltRaf = 0;
      }
    });

    if (stage3d) {
      stage3d.addEventListener("mouseenter", () => {
        refreshPanelRect();
      });
      stage3d.addEventListener("mouseleave", () => {
        targetX = 0;
        targetY = 0;
        if (sculpture) sculpture.setParallax(0, 0);
        scheduleTilt();
      });
    }
  }

  /* ── 7. Inline About Toggle & Keyboard Shortcuts ─────────────────────── */
  const navCol = $("#navCol");
  const aboutBack = $("#aboutBack");

  if (navMenu && navCol) {
    navMenu.addEventListener("click", (e) => {
      const btn = e.target.closest('[data-action="about"]');
      if (!btn) return;
      navCol.classList.add("is-about");
      decodeText($("#aboutTitle"), cfg && cfg.about ? cfg.about.title : "关于 RinTaigyoku", 340);
    });
  }
  if (aboutBack && navCol) {
    aboutBack.addEventListener("click", () => navCol.classList.remove("is-about"));
  }

  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!bootFinished && (e.key === "Escape" || e.key === " " || e.key === "Enter")) {
      enterMainStage();
      return;
    }
    if (e.key === "Escape" && navCol && navCol.classList.contains("is-about")) {
      navCol.classList.remove("is-about");
      return;
    }
    if (e.key === "t" || e.key === "T") {
      cycleTheme();
    } else if (e.key === "r" || e.key === "R") {
      runChoreography();
    }
  });
})();
