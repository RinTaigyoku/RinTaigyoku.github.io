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

  /* Populate from SITE_CONFIG */
  if (cfg) {
    if (cfg.brand) {
      $("#brand1").textContent = cfg.brand.line1;
      $("#brand2").textContent = cfg.brand.line2;
      $("#brand3Left").textContent = cfg.brand.line3Left;
      $("#brand3Right").textContent = cfg.brand.line3Right;
      $("#brandRev").textContent = cfg.brand.rev;
    }
    if (cfg.hero) {
      $("#heroTitle").textContent = cfg.hero.title;
      $("#heroSubEn").textContent = cfg.hero.subtitleEn;
      $("#introTagline").textContent = cfg.hero.tagline;
      $("#introDesc").textContent = cfg.hero.intro;
    }
    if (Array.isArray(cfg.specs)) {
      $("#specList").innerHTML = cfg.specs
        .map(
          (s) =>
            `<div class="spec-row"><span class="spec-key">${esc(s.key)}</span><span class="spec-val">${esc(s.value)}</span></div>`
        )
        .join("");
    }
    if (Array.isArray(cfg.links)) {
      $("#actionRow").innerHTML = cfg.links
        .map(
          (l) =>
            `<a class="rl-btn" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer"><span class="rl-btn-zh">${esc(l.labelZh)}</span><span class="rl-btn-en">${esc(l.labelEn)}</span></a>`
        )
        .join("");
    }
    if (cfg.footer) {
      $("#footerIndex").textContent = cfg.footer.indexLabel;
      $("#captionZh").textContent = cfg.footer.captionZh;
      $("#captionEn").textContent = cfg.footer.captionEn;
      $("#idConfirmed").textContent = cfg.footer.idConfirmed;
      $("#poweredBy").textContent = cfg.footer.poweredBy;
    }
  }

  /* Theme Switcher (Light Archival Paper / Dark Carbon) */
  function setTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    const txt = $("#themeText");
    if (txt) txt.textContent = isDark ? "LIGHT" : "DARK";
    try {
      localStorage.setItem("t2d_theme", isDark ? "dark" : "light");
    } catch (_) {}
  }

  let initialTheme = "light";
  try {
    initialTheme = localStorage.getItem("t2d_theme") || "light";
  } catch (_) {}
  setTheme(initialTheme);

  const toggleBtn = $("#themeToggle");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme");
      setTheme(cur === "dark" ? "light" : "dark");
    });
  }

  window.addEventListener("keydown", (e) => {
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.key === "t" || e.key === "T") {
      const cur = document.documentElement.getAttribute("data-theme");
      setTheme(cur === "dark" ? "light" : "dark");
    }
  });

  /* Live Clock (UTC+8) */
  const clockEl = $("#hudClock");
  function updateClock() {
    if (!clockEl) return;
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const bj = new Date(utc + 8 * 3600000);
    const pad = (n) => String(n).padStart(2, "0");
    clockEl.textContent = `${pad(bj.getHours())}:${pad(bj.getMinutes())}:${pad(bj.getSeconds())}`;
  }
  updateClock();
  setInterval(updateClock, 1000);

  /* Smooth Entrance Choreography */
  requestAnimationFrame(() => {
    setTimeout(() => {
      const stage = $("#stage");
      if (stage) stage.classList.add("is-ready");
    }, 60);
  });
})();
