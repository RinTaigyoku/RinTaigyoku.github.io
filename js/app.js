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

  /* ── 1. Hydrate Text & Navigation from SITE_CONFIG ───────────────────── */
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
        .map((item) => {
          const dots = `<i class="dot d1"></i><i class="dot d2"></i><i class="dot d3"></i><i class="dot d4"></i>`;
          const inner = `${dots}<span class="rhine-nav-zh">${esc(item.label)}</span><span class="rhine-nav-en">${esc(item.en)}</span>`;
          if (item.action === "about") {
            return `<button class="rhine-nav-item" type="button" data-action="about">${inner}</button>`;
          }
          return `<a class="rhine-nav-item" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${inner}</a>`;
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

  /* ── 2. Three-Stage Choreographed Rhine Lab Animation ────────────────── */
  const scene = $("#scene");
  let timers = [];

  function runChoreography() {
    timers.forEach((id) => clearTimeout(id));
    timers = [];

    $("#navCol").classList.remove("is-about");
    scene.classList.remove("is-preload", "is-active");
    scene.classList.add("is-unactive");

    // Stage 2: Diagonal X lines swing to vertical rail, box glides left, brand focuses
    timers.push(
      setTimeout(() => {
        scene.classList.remove("is-unactive");
        scene.classList.add("is-preload");
      }, 650)
    );

    // Stage 3: 3D tilted Rhine showcase frame unfolds & left icon dock slides in
    timers.push(
      setTimeout(() => {
        scene.classList.add("is-active");
      }, 1550)
    );
  }

  runChoreography();

  const replayBtn = $("#replayBtn");
  if (replayBtn) {
    replayBtn.addEventListener("click", runChoreography);
  }

  /* ── 3. Smooth Mouse Parallax Tilt on 3D Panel ───────────────────────── */
  const stage3d = $("#stage3d");
  let targetY = -14;
  let targetX = 0;
  let curY = -14;
  let curX = 0;

  window.addEventListener("mousemove", (e) => {
    if (window.innerWidth <= 1040) return;
    const nx = e.clientX / window.innerWidth - 0.5;
    const ny = e.clientY / window.innerHeight - 0.5;
    targetY = -13 + nx * 10;
    targetX = -ny * 5;
  });

  if (stage3d) {
    stage3d.addEventListener("mouseenter", () => {
      targetY = -6;
    });
    stage3d.addEventListener("mouseleave", () => {
      targetY = -14;
      targetX = 0;
    });
  }

  function tickTilt() {
    curY += (targetY - curY) * 0.08;
    curX += (targetX - curX) * 0.08;
    if (stage3d) {
      stage3d.style.setProperty("--tilt-y", `${curY.toFixed(2)}deg`);
      stage3d.style.setProperty("--tilt-x", `${curX.toFixed(2)}deg`);
    }
    requestAnimationFrame(tickTilt);
  }
  tickTilt();

  /* ── 4. Inline About Toggle ──────────────────────────────────────────── */
  const navCol = $("#navCol");
  const aboutTrigger = document.querySelector('[data-action="about"]');
  const aboutBack = $("#aboutBack");

  if (aboutTrigger && navCol) {
    aboutTrigger.addEventListener("click", () => navCol.classList.add("is-about"));
  }
  if (aboutBack && navCol) {
    aboutBack.addEventListener("click", () => navCol.classList.remove("is-about"));
  }

  /* ── 5. Theme Toggle & Shortcuts (T / R) ─────────────────────────────── */
  function setTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    try {
      localStorage.setItem("rl_idx_theme", isDark ? "dark" : "light");
    } catch (_) {}
  }

  let savedTheme = "light";
  try {
    savedTheme = localStorage.getItem("rl_idx_theme") || "light";
  } catch (_) {}
  setTheme(savedTheme);

  const themeToggle = $("#themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme");
      setTheme(cur === "dark" ? "light" : "dark");
    });
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "t" || e.key === "T") {
      const cur = document.documentElement.getAttribute("data-theme");
      setTheme(cur === "dark" ? "light" : "dark");
    } else if (e.key === "r" || e.key === "R") {
      runChoreography();
    } else if (e.key === "Escape" && navCol) {
      navCol.classList.remove("is-about");
    }
  });
})();
