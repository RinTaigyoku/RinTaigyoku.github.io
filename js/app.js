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

  /* ── 1. Hydrate Content from SITE_CONFIG ─────────────────────────────── */
  if (cfg) {
    const { header, rail, callouts, panel, footer } = cfg;
    if (header) {
      $("#brand1").textContent = header.line1;
      $("#brand2").textContent = header.line2;
      $("#brand3a").textContent = header.line3a;
      $("#brand3b").textContent = header.line3b;
    }
    if (rail) {
      $("#railDbChip").textContent = rail.dbChip;
      $("#railDbCopy").textContent = rail.dbCopy;
      $("#railLogChip").textContent = rail.logChip;
      $("#railSectionLabel").textContent = rail.sectionLabel;
      $("#railFeed").innerHTML = rail.logs
        .map(
          (line, idx) =>
            `<div class="rail-feed-row" style="opacity:${(0.45 + (0.55 * (idx + 1)) / rail.logs.length).toFixed(2)}"><i></i><span>${esc(line)}</span></div>`
        )
        .join("");
    }
    if (callouts) {
      $("#callTopChip").textContent = callouts.topChip;
      $("#callTopTitle").textContent = callouts.topTitle;
      $("#callTopSub").textContent = callouts.topSub;
      $("#callBotChip").textContent = callouts.bottomChip;
      $("#callBotTitle").textContent = callouts.bottomTitle;
      $("#callBotSub").textContent = callouts.bottomSub;
    }
    if (panel) {
      $("#ghostName").textContent = panel.displayName;
      $("#panelSecTag").textContent = panel.sectionTag;
      $("#panelAccessTag").textContent = panel.accessTag;
      $("#panelOrgBadge").textContent = panel.orgBadge;
      $("#panelAvatar").src = panel.avatarUrl;
      $("#photoStamp").textContent = panel.photoStamp;
      $("#panelRank").textContent = panel.rank;
      $("#panelState").textContent = panel.state;
      $("#panelName").textContent = panel.displayName;
      $("#tileCode").textContent = panel.tileCode;
      $("#loadedLabel").textContent = panel.loadedLabel;
      $("#fileMeta").textContent = panel.fileMeta;
      $("#profileFoot").textContent = panel.profileFoot;
      $("#barTitle").textContent = panel.barTitle;
      $("#barMeta").textContent = panel.barMeta;
      $("#bioLine").textContent = panel.bioLine;
      $("#primaryBtn").href = panel.primaryUrl;
      $("#primaryBtn").textContent = panel.primaryText;
      $("#ftGithub").href = panel.primaryUrl;
      $("#ftReadme").href = panel.readmeUrl;

      $("#ringsRow").innerHTML = panel.rings
        .map(
          (r) =>
            `<div class="ring-item"><i class="ring-dot ${r.active ? "is-on" : ""}"></i><span>${esc(r.label)}</span></div>`
        )
        .join("");

      $("#profileDl").innerHTML = panel.profileRows
        .map((row) => `<dt>${esc(row.key)}</dt><dd>${esc(row.value)}</dd>`)
        .join("");
    }
    if (footer) {
      $("#subZh").textContent = footer.subtitleZh;
      $("#subEn").textContent = footer.subtitleEn;
      $("#poweredLeft").textContent = footer.poweredByLeft;
      $("#poweredRight").textContent = footer.poweredByRight;
    }
  }

  /* ── 2. Theme Toggle & Keyboard Shortcuts (T / G) ────────────────────── */
  function setTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    const lbl = $("#themeLabel");
    if (lbl) lbl.textContent = isDark ? "LIGHT MODE" : "DARK MODE";
    try {
      localStorage.setItem("rl_theme", isDark ? "dark" : "light");
    } catch (_) {}
  }

  let savedTheme = "light";
  try {
    savedTheme = localStorage.getItem("rl_theme") || "light";
  } catch (_) {}
  setTheme(savedTheme);

  const themeBtn = $("#themeBtn");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme");
      setTheme(cur === "dark" ? "light" : "dark");
    });
  }

  window.addEventListener("keydown", (e) => {
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.key === "t" || e.key === "T") {
      const cur = document.documentElement.getAttribute("data-theme");
      setTheme(cur === "dark" ? "light" : "dark");
    } else if (e.key === "g" || e.key === "G") {
      const url = cfg && cfg.panel ? cfg.panel.primaryUrl : "https://github.com/RinTaigyoku";
      window.open(url, "_blank", "noopener,noreferrer");
    }
  });

  /* ── 3. Large Rhine Clock (UTC+8) ────────────────────────────────────── */
  const days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

  function updateClock() {
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const bj = new Date(utc + 8 * 3600000);
    const pad = (n) => String(n).padStart(2, "0");
    $("#clockHM").textContent = `${pad(bj.getHours())}:${pad(bj.getMinutes())}`;
    $("#clockSec").textContent = pad(bj.getSeconds());
    $("#clockDate").textContent =
      `${days[bj.getDay()]} · ${pad(bj.getDate())} ${months[bj.getMonth()]} ${bj.getFullYear()}`;
  }
  updateClock();
  setInterval(updateClock, 1000);

  /* ── 4. 3D Stacked-Slab Rhine Infinity Ribbon (Zero-Dependency Canvas) ─ */
  function initInfinitySculpture() {
    const canvas = $("#ribbonCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let w = 0;
    let h = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    let targetMx = 0;
    let targetMy = 0;
    let mx = 0;
    let my = 0;
    window.addEventListener("mousemove", (e) => {
      targetMx = (e.clientX / w - 0.5) * 0.24;
      targetMy = (e.clientY / h - 0.5) * 0.18;
    });

    const N = 168; // Architectural slices along lemniscate Möbius path
    let t = 0;

    function project(x, y, z, cx, cy, scale) {
      const fov = 4.6;
      const p = fov / (fov + z);
      return { x: cx + x * scale * p, y: cy + y * scale * p, p, z };
    }

    function rotY(x, y, z, a) {
      const c = Math.cos(a), s = Math.sin(a);
      return [x * c + z * s, y, -x * s + z * c];
    }

    function rotX(x, y, z, a) {
      const c = Math.cos(a), s = Math.sin(a);
      return [x, y * c - z * s, y * s + z * c];
    }

    function render() {
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      ctx.clearRect(0, 0, w, h);

      mx += (targetMx - mx) * 0.04;
      my += (targetMy - my) * 0.04;

      const cx = w * 0.51;
      const cy = h * 0.5;
      const scale = Math.min(w, h) * 0.3;

      const ay = 0.22 + Math.sin(t * 0.35) * 0.14 + mx;
      const ax = -0.2 + Math.cos(t * 0.28) * 0.09 + my;

      const slices = [];

      for (let i = 0; i < N; i++) {
        const u = (i / N) * Math.PI * 2 + t * 0.08;
        // Smooth 3D figure-8 / infinity loop curve
        const sinU = Math.sin(u);
        const cosU = Math.cos(u);
        const denom = 1 + sinU * sinU * 0.48;
        const px = (1.68 * cosU) / denom;
        const py = (1.35 * sinU * cosU) / denom;
        const pz = 0.42 * Math.sin(u * 2 + 0.4);

        // Local twist for Möbius architectural slab orientation
        const twist = u * 1.5 + t * 0.22;
        const hw = 0.24; // half-width of slab
        const hh = 0.085; // half-thickness

        const nx = Math.cos(twist);
        const ny = Math.sin(twist);
        const bx = -Math.sin(u);
        const by = Math.cos(u);

        const corners3D = [
          [px + nx * hw, py + ny * hw, pz + hh],
          [px - nx * hw, py - ny * hw, pz + hh],
          [px - nx * hw + bx * 0.03, py - ny * hw + by * 0.03, pz - hh],
          [px + nx * hw + bx * 0.03, py + ny * hw + by * 0.03, pz - hh]
        ].map(([x, y, z]) => {
          let r = rotY(x, y, z, ay);
          r = rotX(r[0], r[1], r[2], ax);
          return project(r[0], r[1], r[2], cx, cy, scale);
        });

        const avgZ = (corners3D[0].z + corners3D[1].z + corners3D[2].z + corners3D[3].z) * 0.25;
        const shade = Math.max(0, Math.min(1, 0.56 - avgZ * 0.36 + ny * 0.22));
        const orangeGlint = Math.pow(Math.max(0, Math.sin(u * 2 - t * 0.6)), 8);
        slices.push({ corners: corners3D, z: avgZ, shade, orangeGlint });
      }

      // Painter's depth sort (far to near)
      slices.sort((a, b) => b.z - a.z);

      for (let i = 0; i < slices.length; i++) {
        const s = slices[i];
        const c = s.corners;
        ctx.beginPath();
        ctx.moveTo(c[0].x, c[0].y);
        ctx.lineTo(c[1].x, c[1].y);
        ctx.lineTo(c[2].x, c[2].y);
        ctx.lineTo(c[3].x, c[3].y);
        ctx.closePath();

        if (isDark) {
          const v = Math.round(24 + s.shade * 34);
          ctx.fillStyle = `rgb(${v + 2}, ${v + 1}, ${v})`;
          ctx.strokeStyle =
            s.orangeGlint > 0.35
              ? `rgba(255, 123, 0, ${(0.25 + s.orangeGlint * 0.45).toFixed(2)})`
              : `rgba(255, 255, 255, ${(0.06 + s.shade * 0.1).toFixed(2)})`;
        } else {
          const r = Math.round(196 + s.shade * 54);
          const g = Math.round(192 + s.shade * 55);
          const b = Math.round(184 + s.shade * 56);
          ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
          ctx.strokeStyle =
            s.orangeGlint > 0.38
              ? `rgba(227, 93, 0, ${(0.18 + s.orangeGlint * 0.42).toFixed(2)})`
              : `rgba(88, 78, 66, ${(0.14 + (1 - s.shade) * 0.18).toFixed(2)})`;
        }
        ctx.lineWidth = 0.8;
        ctx.fill();
        ctx.stroke();
      }

      t += 0.008;
      requestAnimationFrame(render);
    }

    render();
  }

  initInfinitySculpture();

  /* ── 5. Smooth Entrance ──────────────────────────────────────────────── */
  requestAnimationFrame(() => {
    setTimeout(() => {
      document.body.classList.add("is-ready");
      const stage = $("#stage");
      if (stage) stage.classList.add("is-ready");
    }, 60);
  });
})();
