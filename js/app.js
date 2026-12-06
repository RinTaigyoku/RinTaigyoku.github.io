(function () {
  const cfg = window.SITE_CONFIG;
  if (!cfg) return;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ------------------------------------------------------------------
     1. Boot Overlay (plays once per session for smooth UX)
     ------------------------------------------------------------------ */
  function initBoot() {
    const overlay = $("#bootOverlay");
    const fill = $("#bootBarFill");
    const pct = $("#bootPercent");
    if (!overlay) return;

    if (sessionStorage.getItem("str_boot_seen") === "1") {
      overlay.classList.add("is-hidden");
      return;
    }

    sessionStorage.setItem("str_boot_seen", "1");
    requestAnimationFrame(() => {
      if (fill) fill.style.width = "100%";
    });

    let p = 0;
    const timer = setInterval(() => {
      p = Math.min(100, p + 18);
      if (pct) pct.textContent = p + "%";
      if (p >= 100) {
        clearInterval(timer);
        setTimeout(() => overlay.classList.add("is-hidden"), 220);
      }
    }, 75);
  }

  /* ------------------------------------------------------------------
     2. Theme Toggle (Light Lab / Dark Night-Shift)
     ------------------------------------------------------------------ */
  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    const label = $("#themeLabel");
    const icon = $("#themeIcon");
    if (label) label.textContent = isDark ? "NIGHT SHIFT" : "DAY LAB";
    if (icon) icon.textContent = isDark ? "☾" : "◐";
    try {
      localStorage.setItem("str_theme", isDark ? "dark" : "light");
    } catch (_) {}
  }

  function initTheme() {
    let saved = "light";
    try {
      saved = localStorage.getItem("str_theme") || "light";
    } catch (_) {}
    applyTheme(saved);

    const btn = $("#themeToggle");
    if (btn) {
      btn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        applyTheme(current === "dark" ? "light" : "dark");
      });
    }
  }

  /* ------------------------------------------------------------------
     3. Live Lab Clock (UTC+8)
     ------------------------------------------------------------------ */
  function initClock() {
    const el = $("#labClock");
    if (!el) return;
    const update = () => {
      const now = new Date();
      const utc = now.getTime() + now.getTimezoneOffset() * 60000;
      const bj = new Date(utc + 8 * 3600000);
      const pad = (n) => String(n).padStart(2, "0");
      el.textContent = `${pad(bj.getHours())}:${pad(bj.getMinutes())}:${pad(bj.getSeconds())} UTC+8`;
    };
    update();
    setInterval(update, 1000);
  }

  /* ------------------------------------------------------------------
     4. Populate Static Sections from SITE_CONFIG
     ------------------------------------------------------------------ */
  function renderContent() {
    const { site, profile, t2dBriefing, identities, dossier, contacts } = cfg;

    $("#teleStatus").textContent = profile.status;
    $("#teleLabCode").textContent = site.labCode;
    $("#teleCoord").textContent = site.coordinates;
    $("#teleClearance").textContent = site.clearance;
    $("#brandName").textContent = site.brandName;
    $("#brandCn").textContent = site.brandCn;
    $("#footerCopy").textContent = site.copyright;
    $("#footerColophon").textContent = site.colophon;

    $("#heroAffiliation").textContent = profile.affiliation;
    $("#heroRolesEn").textContent = profile.rolesEn;
    $("#heroName").textContent = profile.displayName;
    $("#heroMotto").textContent = profile.motto;
    $("#heroIntroLead").textContent = profile.introLead;
    $("#heroGithubBtn").href = profile.githubUrl;

    $("#specUid").textContent = profile.uid;
    $("#specCode").textContent = profile.codename;
    $("#specLoc").textContent = profile.location;
    $("#profileAvatar").src = profile.avatarUrl;

    $("#heroTags").innerHTML = profile.tags
      .map((t) => `<span class="tag-chip">${esc(t)}</span>`)
      .join("");

    $("#heroKpis").innerHTML = profile.quickStats
      .map(
        (k) => `
        <div class="kpi-item">
          <span class="kpi-label">${esc(k.label)}</span>
          <span class="kpi-value ${esc(k.accent)}">${esc(k.value)}</span>
        </div>`
      )
      .join("");

    $("#aboutLead").textContent = profile.introLead;
    $("#aboutBody").textContent = profile.introBody;

    if (t2dBriefing) {
      $("#t2dCode").textContent = t2dBriefing.code;
      $("#t2dBadge").textContent = t2dBriefing.badge;
      $("#t2dTitle").textContent = t2dBriefing.title;
      $("#t2dSub").textContent = t2dBriefing.subtitle;
      $("#t2dSummary").textContent = t2dBriefing.summary;
      $("#t2dBullets").innerHTML = t2dBriefing.bullets
        .map((line) => `<li>${esc(line)}</li>`)
        .join("");
    }

    $("#identitiesGrid").innerHTML = identities
      .map(
        (item) => `
        <article class="lab-panel identity-card reveal" data-accent="${esc(item.accent)}">
          <div class="identity-head">
            <span class="identity-code">${esc(item.code)}</span>
            <span class="identity-en">${esc(item.titleEn)}</span>
          </div>
          <h3>${esc(item.titleCn)}</h3>
          <p>${esc(item.desc)}</p>
        </article>`
      )
      .join("");

    $("#profileKvGrid").innerHTML = dossier.basicInfo
      .map(
        (row) => `
        <div class="kv-card">
          <span class="k">${esc(row.k)}</span>
          <span class="v">${esc(row.v)}</span>
        </div>`
      )
      .join("");

    $("#notesList").innerHTML = dossier.notes
      .map(
        (n) => `
        <article class="note-item">
          <div class="note-meta">
            <span>${esc(n.code)}</span>
            <span>// ${esc(n.tag)}</span>
          </div>
          <h4>${esc(n.title)}</h4>
          <p>${esc(n.body)}</p>
        </article>`
      )
      .join("");

    $("#commsGrid").innerHTML = contacts
      .map((c) => {
        if (c.url) {
          return `
            <a class="lab-panel comm-card is-link reveal" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">
              <div>
                <div class="comm-head">
                  <span>${esc(c.code)}</span>
                  <span>ACTIVE</span>
                </div>
                <h3>${esc(c.name)}</h3>
                <div class="comm-handle">${esc(c.handle)}</div>
                <p>${esc(c.desc)}</p>
              </div>
              <div class="comm-action">${esc(c.actionText)}</div>
            </a>`;
        }
        return `
          <div class="lab-panel comm-card is-placeholder reveal">
            <div>
              <div class="comm-head">
                <span>${esc(c.code)}</span>
                <span>STANDBY</span>
              </div>
              <h3>${esc(c.name)}</h3>
              <div class="comm-handle">${esc(c.handle)}</div>
              <p>${esc(c.desc)}</p>
            </div>
            <div class="comm-action">${esc(c.actionText)}</div>
          </div>`;
      })
      .join("");
  }

  /* ------------------------------------------------------------------
     5. Interactive Domains Filter
     ------------------------------------------------------------------ */
  function renderDomains(filter = "all") {
    const list =
      filter === "all"
        ? cfg.domains
        : cfg.domains.filter((d) => d.category === filter);

    $("#domainCount").textContent = String(list.length).padStart(2, "0");

    $("#domainsGrid").innerHTML = list
      .map(
        (d) => `
        <article class="lab-panel domain-card" data-accent="${esc(d.accent)}">
          <div>
            <div class="domain-top">
              <span class="domain-code">${esc(d.code)}</span>
              <span class="domain-pill">${esc(d.level)}</span>
            </div>
            <h3 class="domain-title" style="margin-top:12px;">${esc(d.title)}</h3>
            <div class="domain-sub">${esc(d.subtitle)}</div>
            <p class="domain-desc">${esc(d.desc)}</p>
          </div>
          <div class="domain-foot">
            <span>${esc(d.categoryLabel)}</span>
            <span>STATUS: OK</span>
          </div>
        </article>`
      )
      .join("");
  }

  function initFilters() {
    renderDomains("all");
    $$(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        $$(".filter-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        renderDomains(btn.dataset.filter || "all");
      });
    });
  }

  /* ------------------------------------------------------------------
     6. Dossier Tabs
     ------------------------------------------------------------------ */
  function initDossierTabs() {
    $$(".dossier-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.dataset.tab;
        $$(".dossier-tab").forEach((t) => t.classList.remove("is-active"));
        $$(".dossier-pane").forEach((p) => p.classList.remove("is-active"));
        tab.classList.add("is-active");
        const pane = $(`#pane-${target}`);
        if (pane) pane.classList.add("is-active");
      });
    });
  }

  /* ------------------------------------------------------------------
     7. Interactive Rhine-style Terminal
     ------------------------------------------------------------------ */
  function initTerminal() {
    const out = $("#termOutput");
    const form = $("#termForm");
    const input = $("#termInput");
    if (!out || !form || !input) return;

    const pushLine = (text, cls = "") => {
      const div = document.createElement("div");
      div.className = `term-line ${cls}`.trim();
      div.textContent = text;
      out.appendChild(div);
      out.scrollTop = out.scrollHeight;
    };

    const runCommand = (raw) => {
      const cmd = raw.trim().toLowerCase();
      if (!cmd) return;
      pushLine(`rintaigyoku@t2d:~$ ${raw.trim()}`, "cmd");

      switch (cmd) {
        case "help":
          pushLine("可用指令列表：", "ok");
          pushLine("  whoami   - 显示基本身份信息");
          pushLine("  t2d      - 显示 Arknights-T2D (T2D) 档案索引说明");
          pushLine("  skills   - 列出技术栈与创作方向");
          pushLine("  games    - 查看常玩游戏清单");
          pushLine("  contact  - 获取公开联络方式");
          pushLine("  theme    - 切换日间实验室 / 夜间观测模式");
          pushLine("  clear    - 清空终端屏幕");
          break;
        case "t2d":
        case "arknights-t2d":
          pushLine("ARKNIGHTS-T2D (T2D) // OFFICIAL IDENTITY ANCHOR", "ok");
          pushLine(`维护者：${cfg.profile.displayName} (${cfg.profile.affiliation})`);
          pushLine(cfg.t2dBriefing ? cfg.t2dBriefing.summary : "Arknights-T2D 个人主页标识入口。");
          break;
        case "whoami":
          pushLine(`${cfg.profile.displayName} // ${cfg.profile.affiliation}`, "ok");
          pushLine(`角色：${cfg.profile.rolesCn}`);
          pushLine(`坐标：${cfg.profile.location}`);
          break;
        case "skills":
          pushLine("TECH & CREATIVE STACK:", "ok");
          pushLine("  " + cfg.profile.tags.join(" · "));
          break;
        case "games":
          pushLine("REGISTERED GAME WORLDS:", "ok");
          pushLine("  [01] 明日方舟 Arknights");
          pushLine("  [02] 彩虹六号 Rainbow Six Siege");
          pushLine("  [03] 第五人格 Identity V");
          pushLine("  [04] 王者荣耀 Honor of Kings");
          break;
        case "contact":
          pushLine("PUBLIC CHANNELS:", "ok");
          pushLine(`  GitHub: ${cfg.profile.githubUrl}`);
          break;
        case "theme": {
          const cur = document.documentElement.getAttribute("data-theme");
          const next = cur === "dark" ? "light" : "dark";
          applyTheme(next);
          pushLine(`视觉模式已切换为：${next === "dark" ? "NIGHT SHIFT (深色)" : "DAY LAB (浅色)"}`, "ok");
          break;
        }
        case "clear":
          out.innerHTML = "";
          pushLine("TERMINAL CLEARED // 输入 help 获取指令帮助。", "muted");
          break;
        default:
          pushLine(`未识别指令 "${cmd}"。输入 help 查看可用指令。`, "muted");
      }
    };

    pushLine("STR-TERMINAL INITIALIZED // RHINE-STYLE PROFILE INTERFACE", "ok");
    pushLine("欢迎访问 RinTaigyoku 个人档案终端，点击上方快捷按钮或输入 help 开始。", "muted");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = input.value;
      input.value = "";
      runCommand(val);
    });

    $$(".term-chip").forEach((chip) => {
      chip.addEventListener("click", () => runCommand(chip.dataset.cmd || ""));
    });
  }

  /* ------------------------------------------------------------------
     8. Acoustic & Signal Telemetry Waveform Canvas
     ------------------------------------------------------------------ */
  function initWaveform() {
    const canvas = $("#telemetryCanvas");
    const freqLabel = $("#waveFreq");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let phase = 0;
    let energy = 1;

    const stage = $("#orbitalStage");
    if (stage) {
      stage.addEventListener("mousemove", () => {
        energy = 1.85;
        if (freqLabel) freqLabel.textContent = "48.0 kHz · ACTIVE";
      });
      stage.addEventListener("mouseleave", () => {
        energy = 1;
        if (freqLabel) freqLabel.textContent = "44.1 kHz";
      });
    }

    function draw() {
      const w = canvas.width;
      const h = canvas.height;
      const styles = getComputedStyle(document.documentElement);
      const accent = styles.getPropertyValue("--accent").trim() || "#e65c2e";
      const teal = styles.getPropertyValue("--teal").trim() || "#0e9f96";
      const border = styles.getPropertyValue("--border").trim() || "#cfd4cc";

      ctx.clearRect(0, 0, w, h);

      // Center baseline
      ctx.strokeStyle = border;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      // Primary teal carrier wave
      ctx.strokeStyle = teal;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let x = 0; x < w; x += 2) {
        const env = Math.sin((x / w) * Math.PI);
        const y =
          h / 2 +
          Math.sin(x * 0.045 + phase) * 11 * env * energy +
          Math.sin(x * 0.11 - phase * 1.4) * 4 * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Secondary orange harmonic
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let x = 0; x < w; x += 3) {
        const env = Math.sin((x / w) * Math.PI);
        const y = h / 2 + Math.cos(x * 0.07 - phase * 1.1) * 7 * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      phase += 0.045;
      energy += (1 - energy) * 0.04;
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ------------------------------------------------------------------
     9. Navigation Active Highlight, Mobile Menu & Scroll Reveal
     ------------------------------------------------------------------ */
  function initNavigationAndReveal() {
    const menuBtn = $("#menuToggle");
    const nav = $("#siteNav");
    if (menuBtn && nav) {
      menuBtn.addEventListener("click", () => nav.classList.toggle("is-open"));
      $$(".nav-link", nav).forEach((link) => {
        link.addEventListener("click", () => nav.classList.remove("is-open"));
      });
    }

    const reveals = $$(".reveal");
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08 }
      );
      reveals.forEach((el) => io.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add("is-visible"));
    }

    const sections = ["overview", "about", "domains", "dossier", "contact"]
      .map((id) => $(`#${id}`))
      .filter(Boolean);
    const navLinks = $$(".nav-link");

    window.addEventListener(
      "scroll",
      () => {
        const y = window.scrollY + 140;
        let activeId = "overview";
        for (const sec of sections) {
          if (sec.offsetTop <= y) activeId = sec.id;
        }
        navLinks.forEach((a) => {
          a.classList.toggle("is-active", a.getAttribute("href") === `#${activeId}`);
        });
      },
      { passive: true }
    );
  }

  /* Initialize */
  renderContent();
  initTheme();
  initClock();
  initFilters();
  initDossierTabs();
  initTerminal();
  initWaveform();
  initNavigationAndReveal();
  initBoot();
})();
