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

  /* ── 1. Rhine Lab Scramble-Decode Text Engine (from rhine-lock) ─────── */
  const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>";
  const decodeRafs = new WeakMap();

  function decodeText(el, targetText, duration) {
    if (!el) return;
    const prev = decodeRafs.get(el);
    if (prev) cancelAnimationFrame(prev);

    const src = String(targetText);
    const total = duration || Math.min(720, 26 * src.length + 140);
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
      $("#npLine2").textContent = cfg.profile.line2;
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
          const dots = `<i class="dot d1"></i><i class="dot d2"></i><i class="dot d3"></i><i class="dot d4"></i>`;
          const inner = `${dots}<span class="rhine-nav-zh">${esc(item.label)}</span><span class="rhine-nav-en" data-en="${esc(item.en)}">${esc(item.en)}</span>`;
          if (item.action === "about") {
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

  /* Hover decode micro-motion + synchronized left-rail Rhine lime cursor */
  const railCursor = $("#railCursor");
  const cursorStops = ["24%", "66%", "79%"];
  document.querySelectorAll(".rhine-nav-item").forEach((item, idx) => {
    const enEl = item.querySelector(".rhine-nav-en");
    const orig = enEl ? enEl.getAttribute("data-en") || enEl.textContent : "";
    item.addEventListener("mouseenter", () => {
      if (enEl) decodeText(enEl, orig, 240);
      if (railCursor) railCursor.style.setProperty("--cursor-y", cursorStops[idx] || "26%");
    });
  });

  /* Minimal Top-Right Rhine Clock (UTC+8) */
  const clockHM = $("#clockHM");
  const clockSec = $("#clockSec");
  const clockDate = $("#clockDate");
  const days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  function updateClock() {
    if (!clockHM) return;
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const bj = new Date(utc + 8 * 3600000);
    const pad = (n) => String(n).padStart(2, "0");
    clockHM.textContent = `${pad(bj.getHours())}:${pad(bj.getMinutes())}`;
    if (clockSec) clockSec.textContent = pad(bj.getSeconds());
    if (clockDate) {
      clockDate.textContent = `${days[bj.getDay()]} · ${pad(bj.getDate())} ${months[bj.getMonth()]} · T2D`;
    }
  }
  updateClock();
  setInterval(updateClock, 1000);

  /* ── 3. Adaptive System Light/Dark Mode with Optical Aperture Motion ─── */
  const mediaDark = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  const themeModeTag = $("#themeModeTag");
  const themeToggle = $("#themeToggle");
  const themeWave = $("#themeWave");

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

  let cachedIsDark = false;

  function commitThemeDom(pref) {
    const effective = resolveEffectiveTheme(pref);
    cachedIsDark = effective === "dark";
    document.documentElement.setAttribute("data-theme", effective);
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

  let isThemeSwitching = false;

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
      commitThemeDom(pref);
      if (animate && themeModeTag) {
        decodeText(themeModeTag, pref === "auto" ? "AUTO" : nextEffective.toUpperCase(), 200);
      }
      return;
    }

    if (typeof document.startViewTransition === "function") {
      isThemeSwitching = true;
      document.documentElement.classList.add("is-vt-switching");
      const vt = document.startViewTransition(() => {
        commitThemeDom(pref);
      });
      vt.ready
        .then(() => {
          fireScanSweep();
          document.documentElement.animate(
            {
              clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"]
            },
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
        document.documentElement.classList.remove("is-vt-switching");
        if (themeModeTag) {
          decodeText(themeModeTag, pref === "auto" ? "AUTO" : nextEffective.toUpperCase(), 220);
        }
      });
    } else {
      fireScanSweep();
      commitThemeDom(pref);
      if (themeModeTag) {
        decodeText(themeModeTag, pref === "auto" ? "AUTO" : nextEffective.toUpperCase(), 220);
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

  /* ── 4. Five-Beat Cinematic Rhine Lab Entrance Choreography ─────────── */
  const scene = $("#scene");
  const boot = $("#bootCurtain");
  const flash = $("#exposureFlash");
  const bootCaption = $("#bootCaption");
  const bootLine1 = $("#bootLine1");
  const bootLine2 = $("#bootLine2");
  let timers = [];
  let bootFinished = false;

  function clearAllTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
  }

  function enterMainStage(skipToActive) {
    bootFinished = true;
    clearAllTimers();
    if (boot) {
      boot.classList.add("is-done");
      boot.classList.remove("b-draw", "b-shift", "b-zoom");
    }

    if (skipToActive) {
      scene.classList.remove("is-unactive");
      scene.classList.add("is-preload", "is-active");
      document.body.classList.add("ambient-on");
      return;
    }

    // Beat 4: X-cross lines swing & lock into vertical rail
    timers.push(
      setTimeout(() => {
        scene.classList.remove("is-unactive");
        scene.classList.add("is-preload");
        decodeText($("#signName"), cfg && cfg.rightSign ? cfg.rightSign.name : "RINTAIGYOKU", 520);
      }, 260)
    );

    // Beat 5: 3D tilted Rhine frame + portrait wipe + nameplate wipe + nav stagger
    timers.push(
      setTimeout(() => {
        scene.classList.add("is-active");
        document.body.classList.add("ambient-on");
        if (cfg && cfg.profile) {
          decodeText($("#npLine2"), cfg.profile.line2, 620);
        }
      }, 920)
    );
  }

  function runChoreography() {
    clearAllTimers();
    bootFinished = false;
    $("#navCol").classList.remove("is-about");
    document.body.classList.remove("ambient-on");

    // Reset main stage to Beat 4 starting state (X-cross centered)
    scene.classList.remove("is-preload", "is-active");
    scene.classList.add("is-unactive");

    // Reset flash & boot curtain
    if (flash) {
      flash.classList.remove("is-flashing");
      void flash.offsetWidth;
    }
    if (boot) {
      boot.classList.remove("is-done", "b-draw", "b-shift", "b-zoom");
      void boot.offsetWidth;
    }
    if (bootLine1) bootLine1.textContent = "";
    if (bootLine2) bootLine2.textContent = "";

    // Beat 1: Infinity vector draw + luminous sweep + decode caption
    timers.push(
      setTimeout(() => {
        if (boot) boot.classList.add("b-draw");
        decodeText(bootCaption, "INITIALIZING PERSONAL DOSSIER // ARKNIGHTS-T2D", 680);
      }, 60)
    );

    // Beat 2: Shift mark left & decode ID confirmed lines
    timers.push(
      setTimeout(() => {
        if (boot) boot.classList.add("b-shift");
        decodeText(bootLine1, "ID CONFIRMED : RINTAIGYOKU", 440);
        decodeText(bootLine2, "INDEX LOCKED · ARKNIGHTS-T2D", 480);
      }, 760)
    );

    // Beat 3: Lens zoom-through + soft exposure flash -> reveal Stage
    timers.push(
      setTimeout(() => {
        if (boot) boot.classList.add("b-zoom");
        if (flash) flash.classList.add("is-flashing");
      }, 1360)
    );

    timers.push(
      setTimeout(() => {
        enterMainStage(false);
      }, 1620)
    );
  }

  runChoreography();

  const bootSkip = $("#bootSkip");
  if (bootSkip) {
    bootSkip.addEventListener("click", (e) => {
      e.stopPropagation();
      enterMainStage(false);
    });
  }
  if (boot) {
    boot.addEventListener("click", () => {
      if (!bootFinished) enterMainStage(false);
    });
  }

  const replayBtn = $("#replayBtn");
  if (replayBtn) replayBtn.addEventListener("click", runChoreography);

  /* ── 5. On-Demand Mouse Parallax 3D Tilt + Cached-Rect Specular Sheen ── */
  const stage3d = $("#stage3d");
  const panel3d = $("#panel3d");
  let targetY = -13;
  let targetX = 0;
  let curY = -13;
  let curX = 0;
  let hoverPanel = false;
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

    curY += (targetY - curY) * 0.095;
    curX += (targetX - curX) * 0.095;

    if (stage3d) {
      stage3d.style.setProperty("--tilt-y", `${curY.toFixed(2)}deg`);
      stage3d.style.setProperty("--tilt-x", `${curX.toFixed(2)}deg`);
    }
    if (panel3d && pendingSheenX !== null) {
      panel3d.style.setProperty("--sheen-x", `${pendingSheenX.toFixed(1)}%`);
      panel3d.style.setProperty("--sheen-y", `${pendingSheenY.toFixed(1)}%`);
      pendingSheenX = null;
      pendingSheenY = null;
    }

    if (Math.abs(targetY - curY) > 0.015 || Math.abs(targetX - curX) > 0.015) {
      tiltRaf = requestAnimationFrame(tickTilt);
    }
  }

  window.addEventListener(
    "mousemove",
    (e) => {
      if (window.innerWidth <= 1040 || !bootFinished) return;
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      targetY = (hoverPanel ? -6 : -13) + nx * 9;
      targetX = -ny * 5;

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

  if (stage3d) {
    stage3d.addEventListener("mouseenter", () => {
      hoverPanel = true;
      refreshPanelRect();
      scheduleTilt();
    });
    stage3d.addEventListener("mouseleave", () => {
      hoverPanel = false;
      targetY = -13;
      targetX = 0;
      scheduleTilt();
    });
  }

  /* ── 6. Visibility-Aware 3D Rhine Infinity Sculpture & Orbital Canvas ── */
  function initAmbientCanvas() {
    const canvas = $("#ambientCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const marks = Array.from({ length: 16 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00012,
      vy: -0.00008 - Math.random() * 0.00012,
      size: 3 + (i % 3) * 1.3,
      isLime: i % 6 === 0
    }));

    const SLICES = 200; // High-density smooth architectural porcelain/titanium slices
    let t = 0;
    let rafId = 0;

    function project(x, y, z, cx, cy, sc) {
      const fov = 4.8;
      const p = fov / (fov + z);
      return { x: cx + x * sc * p, y: cy + y * sc * p, z };
    }

    function rotY(x, y, z, a) {
      const c = Math.cos(a), s = Math.sin(a);
      return [x * c + z * s, y, -x * s + z * c];
    }

    function rotX(x, y, z, a) {
      const c = Math.cos(a), s = Math.sin(a);
      return [x, y * c - z * s, y * s + z * c];
    }

    function draw() {
      rafId = 0;
      if (document.hidden) return;
      if (!isThemeSwitching && bootFinished) {
        ctx.clearRect(0, 0, w, h);

        // 1) Silky Porcelain/Titanium 3D Stacked-Slab Rhine Infinity Sculpture (ZERO orange)
        const rCx = w * 0.49;
        const rCy = h * 0.52;
        const rScale = Math.min(w, h) * 0.315;
        const ay = 0.24 + Math.sin(t * 0.3) * 0.13;
        const ax = -0.22 + Math.cos(t * 0.24) * 0.08;
        const slabs = [];

        for (let i = 0; i < SLICES; i++) {
          const u = (i / SLICES) * Math.PI * 2 + t * 0.07;
          const sinU = Math.sin(u);
          const cosU = Math.cos(u);
          const denom = 1 + sinU * sinU * 0.48;
          const px = (1.68 * cosU) / denom;
          const py = (1.26 * sinU * cosU) / denom;
          const pz = 0.42 * Math.sin(u * 2 + 0.35);

          const twist = u * 1.5 + t * 0.18;
          const hw = 0.2;
          const hh = 0.062;
          const nx = Math.cos(twist);
          const ny = Math.sin(twist);

          const pts = [
            [px + nx * hw, py + ny * hw, pz + hh],
            [px - nx * hw, py - ny * hw, pz + hh],
            [px - nx * hw, py - ny * hw, pz - hh],
            [px + nx * hw, py + ny * hw, pz - hh]
          ].map(([x, y, z]) => {
            let r = rotY(x, y, z, ay);
            r = rotX(r[0], r[1], r[2], ax);
            return project(r[0], r[1], r[2], rCx, rCy, rScale);
          });

          const avgZ = (pts[0].z + pts[1].z + pts[2].z + pts[3].z) * 0.25;
          const shade = Math.max(0, Math.min(1, 0.54 - avgZ * 0.38 + ny * 0.24));
          const rim = Math.pow(Math.max(0, Math.sin(u * 2 - t * 0.5)), 10);
          slabs.push({ pts, z: avgZ, shade, rim });
        }

        slabs.sort((a, b) => b.z - a.z);

        for (let i = 0; i < slabs.length; i++) {
          const s = slabs[i];
          const c = s.pts;
          ctx.beginPath();
          ctx.moveTo(c[0].x, c[0].y);
          ctx.lineTo(c[1].x, c[1].y);
          ctx.lineTo(c[2].x, c[2].y);
          ctx.lineTo(c[3].x, c[3].y);
          ctx.closePath();

          if (cachedIsDark) {
            const v = Math.round(32 + s.shade * 52);
            ctx.fillStyle = `rgba(${v + 4}, ${v + 8}, ${v + 15}, 0.84)`;
            ctx.strokeStyle =
              s.rim > 0.36
                ? `rgba(185, 228, 50, ${(0.18 + s.rim * 0.34).toFixed(2)})`
                : `rgba(226, 234, 244, ${(0.05 + s.shade * 0.14).toFixed(2)})`;
          } else {
            const rv = Math.round(212 + s.shade * 41);
            const gv = Math.round(210 + s.shade * 42);
            const bv = Math.round(205 + s.shade * 43);
            ctx.fillStyle = `rgba(${rv}, ${gv}, ${bv}, 0.88)`;
            ctx.strokeStyle =
              s.rim > 0.38
                ? `rgba(125, 168, 30, ${(0.16 + s.rim * 0.26).toFixed(2)})`
                : `rgba(92, 88, 82, ${(0.07 + (1 - s.shade) * 0.11).toFixed(2)})`;
          }
          ctx.lineWidth = 0.65;
          ctx.fill();
          ctx.stroke();
        }

        // 2) Whisper-thin rotating calibration arc behind the 3D panel
        const cx = w * 0.64;
        const cy = h * 0.5;
        const rad = Math.min(w, h) * 0.42;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.16);
        ctx.strokeStyle = cachedIsDark ? "rgba(241,240,236,0.09)" : "rgba(17,18,20,0.08)";
        ctx.lineWidth = 1;
        ctx.setLineDash([8, 12]);
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 1.65);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.fillStyle = cachedIsDark ? "rgba(185, 228, 50, 0.82)" : "rgba(125, 168, 30, 0.82)";
        ctx.beginPath();
        ctx.arc(rad, 0, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 3) Drifting tiny '+' micro-crosshairs (Pure Silver & Subtle Rhine Lime)
        for (const m of marks) {
          m.x = (m.x + m.vx + 1) % 1;
          m.y = (m.y + m.vy + 1) % 1;
          const px = m.x * w;
          const py = m.y * h;
          ctx.strokeStyle = m.isLime
            ? cachedIsDark
              ? "rgba(185, 228, 50, 0.35)"
              : "rgba(125, 168, 30, 0.34)"
            : cachedIsDark
              ? "rgba(241, 240, 236, 0.14)"
              : "rgba(17, 18, 20, 0.12)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px - m.size, py);
          ctx.lineTo(px + m.size, py);
          ctx.moveTo(px, py - m.size);
          ctx.lineTo(px, py + m.size);
          ctx.stroke();
        }

        t += 0.007;
      }
      rafId = requestAnimationFrame(draw);
    }

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && !rafId) {
        rafId = requestAnimationFrame(draw);
      }
    });

    rafId = requestAnimationFrame(draw);
  }
  initAmbientCanvas();

  /* ── 7. Inline About Toggle & Keyboard Shortcuts ─────────────────────── */
  const navCol = $("#navCol");
  const aboutTrigger = document.querySelector('[data-action="about"]');
  const aboutBack = $("#aboutBack");

  if (aboutTrigger && navCol) {
    aboutTrigger.addEventListener("click", () => {
      navCol.classList.add("is-about");
      decodeText($("#aboutTitle"), cfg && cfg.about ? cfg.about.title : "关于 RinTaigyoku", 360);
    });
  }
  if (aboutBack && navCol) {
    aboutBack.addEventListener("click", () => navCol.classList.remove("is-about"));
  }

  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!bootFinished && (e.key === "Escape" || e.key === " " || e.key === "Enter")) {
      enterMainStage(false);
      return;
    }
    if (e.key === "t" || e.key === "T") {
      cycleTheme();
    } else if (e.key === "r" || e.key === "R") {
      runChoreography();
    } else if (e.key === "Escape" && navCol) {
      navCol.classList.remove("is-about");
    }
  });
})();
