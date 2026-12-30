(function () {
  "use strict";

  const IMG_BASE = "media/native_figs/";
  const VID_BASE = "media/fig_vids/";
  const REAL_BASE = "media/real_uncut/";
  const V = "?v=20261230i";

  // Harmonized Warm-Ivory x Galbot Cobalt x Claude Terracotta Palette
  const C = {
    canvas:     "#FAF9F5",
    surface:    "#F3F1EA",
    surfaceAlt: "#ECEAE1",
    white:      "#FFFFFF",
    ink:        "#141413",
    inkSoft:    "#3D3D3A",
    muted:      "#6E6C64",
    subtle:     "#8C897F",
    line:       "#DDD9CE",
    lineStrong: "#C8C3B6",
    grid:       "#E7E4DA",
    spine:      "#9A968B",

    blue:       "#1D56A8",
    blueDark:   "#153F7D",
    blueMid:    "#3B76C4",
    blueLight:  "#8CB4E2",
    blueSoft:   "#EAF1FA",
    blueLine:   "#B9CEE8",

    teal:       "#256670",
    tealBar:    "#6FA3B0",
    tealSoft:   "#EBF3F4",
    tealLine:   "#B6D1D6",

    coral:      "#C85A3F",
    coralDark:  "#A84028",
    coralSoft:  "#FAECE8",
    coralLine:  "#E8B5A7",

    greyBar:    "#DCD9CE",
    greyMid:    "#A8A498",
    greyEdge:   "#9B978B",

    cyan:       "#0284C7",
    green:      "#15803D",
    gold:       "#D97706",
  };

  let cockpitCache = null;
  let currentLang = "en";
  let tipEl = null;

  function ensureTooltip() {
    if (tipEl) return tipEl;
    tipEl = document.createElement("div");
    tipEl.className = "nfig-tooltip";
    tipEl.setAttribute("role", "tooltip");
    document.body.appendChild(tipEl);
    return tipEl;
  }

  function bindTooltips(root) {
    const tip = ensureTooltip();
    root.querySelectorAll("[data-tip]").forEach((el) => {
      if (el.dataset.tipBound === "1") return;
      el.dataset.tipBound = "1";
      el.addEventListener("mouseenter", () => {
        tip.innerHTML = el.getAttribute("data-tip") || "";
        tip.classList.add("is-vis");
      });
      el.addEventListener("mousemove", (e) => {
        const pad = 14;
        let x = e.clientX + pad;
        let y = e.clientY - 10;
        const rect = tip.getBoundingClientRect();
        if (x + rect.width > window.innerWidth - 12) x = e.clientX - rect.width - pad;
        if (y + rect.height > window.innerHeight - 12) y = window.innerHeight - rect.height - 12;
        if (y < 10) y = 10;
        tip.style.left = `${x}px`;
        tip.style.top = `${y}px`;
      });
      el.addEventListener("mouseleave", () => {
        tip.classList.remove("is-vis");
      });
    });
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function t(en, zh) {
    return currentLang === "zh" ? zh : en;
  }

  function imgUrl(fn) {
    return `${IMG_BASE}${fn}${V}`;
  }

  function figVidUrl(fn) {
    return `${VID_BASE}${fn}${V}`;
  }

  function realVidUrl(fn) {
    return `${REAL_BASE}${fn}${V}`;
  }

  function renderVidTile(src, poster, modalSrc, label, extraCls = "") {
    return `
      <div class="nf-vid-wrap ${extraCls}" data-zoom-video="${esc(modalSrc)}" data-zoom-label="${esc(label)}" title="${esc(t("Click to enlarge video", "点击放大播放视频"))}">
        <video src="${src}" poster="${poster}" autoplay loop muted playsinline preload="metadata"></video>
        <span class="nf-vid-expand" aria-hidden="true">⤢</span>
      </div>
    `;
  }

  // ==================== FIGURE 1: OVERVIEW + PARETO + 5-BENCHMARK ====================
  function renderFig1() {
    const mount = document.getElementById("nfig-1");
    if (!mount) return;

    // --- Panel (b) Interactive Accuracy-Speedup Pareto SVG ---
    const pw = 456, ph = 272;
    const pL = 56, pR = 20, pT = 22, pB = 46;
    const pW = pw - pL - pR, pH = ph - pT - pB;
    const px = (v) => pL + ((v - 0.68) / (3.62 - 0.68)) * pW;
    const py = (v) => pT + (1 - (v - 77.2) / (100.8 - 77.2)) * pH;

    const pts = [
      { id: "eef",  x: 1.00, y: 81.20, name: "Direct-EEF",             sub: "81.2% · 1.0×", fc: C.greyBar, ec: C.greyEdge, r: 6.4, dx: 13,  dy: 14,  anchor: "start",  col: C.inkSoft, bold: false },
      { id: "ser",  x: 1.58, y: 89.16, name: "Galbot-RUA (Serial)",    sub: "89.2% · 1.6×", fc: C.tealBar, ec: C.teal,     r: 7.0, dx: -10, dy: -16, anchor: "middle", col: C.teal,    bold: true  },
      { id: "full", x: 3.00, y: 93.33, name: "Galbot-RUA (Streaming)", sub: "93.3% · 3.0×", fc: C.blue,    ec: C.blueDark, r: 8.0, dx: -12, dy: -16, anchor: "middle", col: C.blue,    bold: true  },
    ];

    const xTicks = [1.0, 1.5, 2.0, 2.5, 3.0, 3.5];
    const yTicks = [80, 85, 90, 95];

    const paretoSvg = `
      <svg class="nfig-svg" viewBox="0 0 ${pw} ${ph}" role="img" aria-label="Accuracy-Speedup Pareto Frontier">
        <defs>
          <marker id="f1-arr-grey" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
            <path d="M0 1.5 L9 5 L0 8.5 z" fill="${C.spine}"/>
          </marker>
          <marker id="f1-arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 1.5 L9 5 L0 8.5 z" fill="${C.blueMid}"/>
          </marker>
        </defs>
        <rect x="${pL}" y="${pT}" width="${pW}" height="${pH}" fill="${C.canvas}" rx="4"/>
        ${yTicks.map((v) => `
          <line x1="${pL}" y1="${py(v)}" x2="${pL + pW}" y2="${py(v)}" stroke="${C.grid}" stroke-width="1"/>
          <text x="${pL - 8}" y="${py(v) + 3.5}" text-anchor="end" class="nf-tick">${v}%</text>
        `).join("")}
        ${xTicks.map((v) => `
          <line x1="${px(v)}" y1="${pT}" x2="${px(v)}" y2="${pT + pH}" stroke="${C.grid}" stroke-width="1"/>
          <text x="${px(v)}" y="${pT + pH + 16}" text-anchor="middle" class="nf-tick">${v.toFixed(1)}×</text>
        `).join("")}
        <rect x="${pL}" y="${pT}" width="${pW}" height="${pH}" fill="none" stroke="${C.spine}" stroke-width="1" rx="2"/>
        <text x="${pL + pW / 2}" y="${ph - 7}" text-anchor="middle" class="nf-axis">${t("Mean speedup vs. Direct-EEF (×)", "相对 Direct-EEF 平均加速比 (×)")}</text>
        <text x="15" y="${pT + pH / 2}" text-anchor="middle" transform="rotate(-90 15 ${pT + pH / 2})" class="nf-axis">${t("Macro mean success (%)", "四基准平均成功率 (%)")}</text>

        <!-- Animated progression arrows -->
        <line class="nf-flow" x1="${px(1.06)}" y1="${py(82.0)}" x2="${px(1.51)}" y2="${py(88.2)}" stroke="${C.spine}" stroke-width="1.6" stroke-dasharray="5 3.5" marker-end="url(#f1-arr-grey)"/>
        <line class="nf-flow" x1="${px(1.68)}" y1="${py(89.5)}" x2="${px(2.88)}" y2="${py(93.0)}" stroke="${C.blueMid}" stroke-width="1.9" stroke-dasharray="6 3.5" marker-end="url(#f1-arr-blue)"/>

        ${pts.map((pt) => {
          const cx = px(pt.x), cy = py(pt.y);
          const tip = esc(`<strong>${pt.name}</strong><br/>${t("4-Benchmark Macro Success", "四基准平均成功率")}: <b>${pt.y.toFixed(1)}%</b><br/>${t("Mean Speedup", "平均加速比")}: <b>${pt.x.toFixed(2)}×</b>`);
          return `
            <g class="nf-hover" data-tip="${tip}">
              ${pt.id === "full" ? `<circle cx="${cx}" cy="${cy}" r="13" fill="${C.blue}" opacity="0.13"/>` : ""}
              <circle cx="${cx}" cy="${cy}" r="${pt.r}" fill="${pt.fc}" stroke="${pt.ec}" stroke-width="1.6"/>
              <text x="${cx + pt.dx}" y="${cy + pt.dy - 11}" text-anchor="${pt.anchor}" fill="${pt.col}" font-size="10.0" font-weight="${pt.bold ? 700 : 500}" paint-order="stroke" stroke="${C.canvas}" stroke-width="4" stroke-linejoin="round">${pt.name}</text>
              <text x="${cx + pt.dx}" y="${cy + pt.dy + 1}" text-anchor="${pt.anchor}" fill="${pt.col}" font-size="9.5" font-family="var(--font-mono)" font-weight="${pt.bold ? 700 : 500}" paint-order="stroke" stroke="${C.canvas}" stroke-width="4" stroke-linejoin="round">${pt.sub}</text>
            </g>
          `;
        }).join("")}
      </svg>
    `;

    // --- Panel (c) Interactive Five-Benchmark Grouped Bar SVG ---
    const bwSvgW = 556, bwSvgH = 272;
    const bL = 48, bR = 26, bT = 22, bB = 46;
    const bW = bwSvgW - bL - bR, bH = bwSvgH - bT - bB;
    const by = (v) => bT + (1 - v / 114) * bH;
    const groups = [
      { name: "LIBERO-PRO",      unit: "%",     vals: [95.7, 99.0, 99.0] },
      { name: "RoboTwin 2.0",    unit: "%",     vals: [80.0, 90.0, 93.7] },
      { name: "RoboCasa365",     unit: "%",     vals: [68.9, 72.0, 89.8] },
      { name: "RoboDojo",        unit: "%",     vals: [80.2, 95.7, 90.8] },
      { name: "RoboColiseum II", unit: " eqPBW",vals: [39.3, 59.3, 54.6] },
    ];
    const mNames = [
      t("Direct-EEF / Base", "Direct-EEF / 基座"),
      t("Galbot-RUA (Serial)", "Galbot-RUA (串行)"),
      t("Galbot-RUA (Streaming)", "Galbot-RUA (守卫流式)"),
    ];
    const mCols = [C.greyBar, C.tealBar, C.blue];
    const mEdgs = [C.greyEdge, C.teal, C.blueDark];
    const step = bW / groups.length;
    const barW = 19.5;
    const barGap = 3.0;

    const barsSvg = `
      <svg class="nfig-svg" viewBox="0 0 ${bwSvgW} ${bwSvgH}" role="img" aria-label="Five-Benchmark Evaluation">
        ${[0, 25, 50, 75, 100].map((v) => `
          <line x1="${bL}" y1="${by(v)}" x2="${bL + bW}" y2="${by(v)}" stroke="${C.grid}" stroke-width="1"/>
          <text x="${bL - 8}" y="${by(v) + 3.5}" text-anchor="end" class="nf-tick">${v}</text>
        `).join("")}
        <line x1="${bL}" y1="${bT}" x2="${bL}" y2="${bT + bH}" stroke="${C.spine}" stroke-width="1"/>
        <line x1="${bL}" y1="${bT + bH}" x2="${bL + bW}" y2="${bT + bH}" stroke="${C.spine}" stroke-width="1"/>
        <text x="14" y="${bT + bH / 2}" text-anchor="middle" transform="rotate(-90 14 ${bT + bH / 2})" class="nf-axis">${t("Score (% / eqPBW)", "评测得分 (% / eqPBW)")}</text>
        ${groups.map((g, gi) => {
          const cx = bL + (gi + 0.5) * step;
          const active = g.vals.map((val, k) => ({ val, k })).filter((it) => it.val !== null);
          const maxV = Math.max(...active.map((it) => it.val));
          const peakK = active.reduce((best, it) => (it.val === maxV ? it.k : best), active[0].k);
          return `
            <g>
              ${active.map(({ val, k }, ai) => {
                const bx = cx + (ai - (active.length - 1) / 2) * (barW + barGap) - barW / 2;
                const yTop = by(val);
                const h = bT + bH - yTop;
                const tip = esc(`<strong>${g.name}</strong><br/>${mNames[k]}: <b>${val.toFixed(1)}${g.unit}</b>`);
                return `
                  <rect class="nf-hover" data-tip="${tip}" x="${bx.toFixed(1)}" y="${yTop.toFixed(1)}" width="${barW}" height="${Math.max(2, h).toFixed(1)}" rx="2.5" fill="${mCols[k]}" stroke="${mEdgs[k]}" stroke-width="0.9"/>
                  ${k === peakK ? `<text x="${(bx + barW / 2).toFixed(1)}" y="${(yTop - 5).toFixed(1)}" text-anchor="middle" fill="${k === 2 ? C.blue : C.teal}" font-size="10.4" font-weight="700" font-family="var(--font-mono)">${val.toFixed(1)}</text>` : ""}
                `;
              }).join("")}
              <text x="${cx.toFixed(1)}" y="${bT + bH + 17}" text-anchor="middle" font-size="9.8" class="nf-cat">${g.name}</text>
            </g>
          `;
        }).join("")}
      </svg>
    `;

    mount.innerHTML = `
      <div class="nf-section-hdr">
        <span class="nf-part">(a)</span>
        <span class="nf-title">${t("Dual-Mode Execution over One Code Interface", "同一具身代码接口上的双模式执行")}</span>
      </div>

      <div class="nf1-top-grid">
        <!-- Col 1: General-Purpose VLM -->
        <div class="nf-card nf-vlm-card">
          <div class="nf-vlm-head">
            <div>
              <div class="nf-vlm-name">${t("Foundation VLM", "通用视觉语言模型")}</div>
              <div class="nf-vlm-sub">${t("No policy training", "零策略训练 / 零微调")}</div>
            </div>
          </div>
          <div class="nf-vlm-brains">
            <div class="nf-brain-pill is-slow">
              <div class="nf-bp-title">${t("Slow Brain", "慢脑规划")}</div>
              <div class="nf-bp-tag mono">high / max · plan</div>
            </div>
            <div class="nf-brain-arrow">↕</div>
            <div class="nf-brain-pill is-fast">
              <div class="nf-bp-title">${t("Fast Brain", "快脑前瞻")}</div>
              <div class="nf-bp-tag mono">low / none · lookahead</div>
            </div>
          </div>
          <div class="nf-kv-bar mono">Shared KV Prefix</div>
        </div>

        <!-- Connector 1 (Animated Flowing Arrows aligned to Serial top & Streaming bottom) -->
        <div class="nf-conn-col" aria-hidden="true">
          <svg viewBox="0 0 28 280" width="28" height="100%" preserveAspectRatio="none">
            <defs>
              <marker id="nf1-at" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 1.5 L9 5 L0 8.5 z" fill="${C.teal}"/></marker>
              <marker id="nf1-ab" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 1.5 L9 5 L0 8.5 z" fill="${C.blue}"/></marker>
            </defs>
            <path id="nf1-c1-t" class="nf-flow" d="M 2 52 L 24 52" stroke="${C.teal}" stroke-width="2" stroke-dasharray="5 3" fill="none" marker-end="url(#nf1-at)"/>
            <circle r="2.5" fill="${C.teal}"><animateMotion dur="1.6s" repeatCount="indefinite" path="M 2 52 L 23 52"/></circle>
            <path id="nf1-c1-b" class="nf-flow" d="M 2 192 L 24 192" stroke="${C.blue}" stroke-width="2" stroke-dasharray="5 3" fill="none" marker-end="url(#nf1-ab)"/>
            <circle r="2.5" fill="${C.blue}"><animateMotion dur="1.4s" repeatCount="indefinite" path="M 2 192 L 23 192"/></circle>
          </svg>
        </div>

        <!-- Col 2: Serial (compact) & Streaming (expanded height for clear arrows) -->
        <div class="nf1-modes-col">
          <div class="nf-mode-card is-serial">
            <div class="nf-mode-hdr">
              <span class="nf-mode-name">${t("Galbot-RUA (Serial)", "Galbot-RUA（串行模式）")}</span>
              <span class="nf-mode-badge is-teal">${t("High Precision", "高精度闭环")}</span>
            </div>
            <svg class="nfig-svg" viewBox="0 0 364 58" role="img" aria-label="Serial Mode Schedule">
              <text x="36" y="17" text-anchor="end" class="nf-mini-lbl">VLM</text>
              <text x="36" y="42" text-anchor="end" class="nf-mini-lbl">Robot</text>
              <rect x="42" y="4" width="316" height="20" rx="4" fill="${C.surface}"/>
              <rect x="42" y="29" width="316" height="20" rx="4" fill="${C.surface}"/>
              <line x1="106" y1="3" x2="106" y2="51" stroke="${C.line}" stroke-dasharray="2.5 2"/>
              <line x1="198" y1="3" x2="198" y2="51" stroke="${C.line}" stroke-dasharray="2.5 2"/>
              <line x1="260" y1="3" x2="260" y2="51" stroke="${C.line}" stroke-dasharray="2.5 2"/>
              <rect x="45" y="6" width="59" height="16" rx="3" fill="${C.tealSoft}" stroke="${C.tealLine}"/><text x="74.5" y="17.5" text-anchor="middle" class="nf-blk-t" fill="${C.teal}">Slow</text>
              <text x="74.5" y="42" text-anchor="middle" class="nf-wait-t">wait</text>
              <rect x="108" y="31" width="42" height="16" rx="3" fill="${C.teal}"/><text x="129" y="42.5" text-anchor="middle" class="nf-blk-t" fill="#FFF">Act</text>
              <rect x="153" y="31" width="43" height="16" rx="3" fill="${C.canvas}" stroke="${C.tealLine}"/><text x="174.5" y="42.5" text-anchor="middle" class="nf-blk-t" fill="${C.teal}">Verify</text>
              <rect x="201" y="6" width="57" height="16" rx="3" fill="${C.tealSoft}" stroke="${C.tealLine}"/><text x="229.5" y="17.5" text-anchor="middle" class="nf-blk-t" fill="${C.teal}">Slow</text>
              <text x="229.5" y="42" text-anchor="middle" class="nf-wait-t">wait</text>
              <rect x="262" y="31" width="42" height="16" rx="3" fill="${C.teal}"/><text x="283" y="42.5" text-anchor="middle" class="nf-blk-t" fill="#FFF">Act</text>
              <rect x="307" y="31" width="47" height="16" rx="3" fill="${C.canvas}" stroke="${C.tealLine}"/><text x="330.5" y="42.5" text-anchor="middle" class="nf-blk-t" fill="${C.teal}">Verify</text>
            </svg>
            <div class="nf-mode-foot is-teal">${t("Full-turn closed-loop verification", "整轮闭环视觉核验 · 追求极限成功率")}</div>
          </div>

          <div class="nf-mode-card is-stream">
            <div class="nf-mode-hdr">
              <span class="nf-mode-name">${t("Galbot-RUA (Streaming)", "Galbot-RUA（守卫流式）")}</span>
              <span class="nf-mode-badge is-blue">${t("Speed & Guard", "并发提速 + 守卫")}</span>
            </div>
            <svg class="nfig-svg" viewBox="0 0 364 128" role="img" aria-label="Streaming Mode Schedule">
              <defs>
                <marker id="nf1-sb" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0 1 L7.5 4 L0 7 z" fill="${C.blueMid}"/></marker>
                <marker id="nf1-sg" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="4.8" markerHeight="4.8" orient="auto"><path d="M0 1 L7.5 4 L0 7 z" fill="${C.spine}"/></marker>
                <marker id="nf1-sc" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6.0" markerHeight="6.0" orient="auto"><path d="M0 1 L7.5 4 L0 7 z" fill="${C.coral}"/></marker>
              </defs>
              <text x="36" y="21" text-anchor="end" class="nf-mini-lbl">VLM</text>
              <text x="36" y="63" text-anchor="end" class="nf-mini-lbl">Robot</text>
              <text x="36" y="108" text-anchor="end" class="nf-mini-lbl" fill="${C.coralDark}">Guard</text>
              <rect x="42" y="6" width="316" height="24" rx="4" fill="${C.surface}"/>
              <rect x="42" y="48" width="316" height="24" rx="4" fill="${C.surface}"/>
              <rect x="42" y="92" width="316" height="24" rx="4" fill="${C.surface}"/>
              <!-- Finish earlier region -->
              <rect x="304" y="6" width="54" height="110" rx="4" fill="${C.blueSoft}" stroke="${C.blueLine}" stroke-dasharray="3 2"/>
              <text x="331" y="58" text-anchor="middle" class="nf-blk-t" fill="${C.blue}">Finish</text>
              <text x="331" y="70" text-anchor="middle" class="nf-blk-t" fill="${C.blue}">earlier</text>
              <!-- VLM blocks -->
              <rect x="45" y="8" width="66" height="20" rx="3.5" fill="${C.blueSoft}" stroke="${C.blueLine}"/><text x="78" y="21.5" text-anchor="middle" class="nf-blk-t" fill="${C.blue}">Slow</text>
              <rect x="130" y="8" width="56" height="20" rx="3.5" fill="${C.blueSoft}" stroke="${C.blueLine}"/><text x="158" y="21.5" text-anchor="middle" class="nf-blk-t" fill="${C.blueMid}">Fast</text>
              <rect x="218" y="8" width="80" height="20" rx="3.5" fill="${C.blueSoft}" stroke="${C.coral}" stroke-width="1.2"/><text x="258" y="21.5" text-anchor="middle" font-size="8.6" font-weight="700" fill="${C.blue}">Slow (Replan)</text>
              <!-- Robot blocks -->
              <rect x="75" y="50" width="48" height="20" rx="3.5" fill="${C.blueMid}"/><text x="99" y="63.5" text-anchor="middle" class="nf-blk-t" fill="#FFF">Stg 1</text>
              <rect x="126" y="50" width="42" height="20" rx="3.5" fill="${C.blue}"/><text x="147" y="63.5" text-anchor="middle" class="nf-blk-t" fill="#FFF">Act</text>
              <rect x="171" y="50" width="42" height="20" rx="3.5" fill="${C.blueMid}"/><text x="192" y="63.5" text-anchor="middle" class="nf-blk-t" fill="#FFF">Next</text>
              <rect x="240" y="50" width="56" height="20" rx="3.5" fill="${C.blue}"/><text x="268" y="63.5" text-anchor="middle" class="nf-blk-t" fill="#FFF">Act</text>
              <!-- Tall, clearly legible dispatch arrows (VLM -> Robot) -->
              <line class="nf-flow" x1="82" y1="29" x2="82" y2="48" stroke="${C.blueMid}" stroke-width="1.8" stroke-dasharray="4 2.5" marker-end="url(#nf1-sb)"/>
              <line class="nf-flow" x1="178" y1="29" x2="178" y2="48" stroke="${C.blueMid}" stroke-width="1.8" stroke-dasharray="4 2.5" marker-end="url(#nf1-sb)"/>
              <line class="nf-flow" x1="252" y1="29" x2="252" y2="48" stroke="${C.coral}" stroke-width="1.8" stroke-dasharray="4 2.5" marker-end="url(#nf1-sc)"/>
              <!-- Tall monitoring taps (Robot -> Guard) -->
              <line class="nf-flow" x1="99" y1="71" x2="99" y2="91" stroke="${C.spine}" stroke-width="1.3" stroke-dasharray="3 2.5" marker-end="url(#nf1-sg)"/>
              <line class="nf-flow" x1="192" y1="71" x2="192" y2="91" stroke="${C.spine}" stroke-width="1.3" stroke-dasharray="3 2.5" marker-end="url(#nf1-sg)"/>
              <!-- Guard lane -->
              <rect x="45" y="94" width="168" height="20" rx="3.5" fill="${C.canvas}" stroke="${C.blueLine}"/><text x="129" y="107.5" text-anchor="middle" font-size="9.0" font-weight="600" fill="${C.blue}">Guard (Local CPU)</text>
              <rect x="218" y="94" width="80" height="20" rx="3.5" fill="${C.coralSoft}" stroke="${C.coralLine}" stroke-width="1.2"/><text x="258" y="107.5" text-anchor="middle" class="nf-blk-t" fill="${C.coralDark}">⚡ Abort</text>
              <!-- Tall unmistakable Coral Abort -> Replan return arrow -->
              <path class="nf-flow" d="M 225 94 L 225 30" stroke="${C.coral}" stroke-width="2.0" stroke-dasharray="4.5 2.5" fill="none" marker-end="url(#nf1-sc)"/>
              <circle r="2.6" fill="${C.coral}"><animateMotion dur="1.6s" repeatCount="indefinite" path="M 225 94 L 225 31"/></circle>
            </svg>
            <div class="nf-mode-foot is-blue">${t("Overlapped execution + Guard", "流式并发执行 + 本地 Guard 守卫")}</div>
          </div>
        </div>

        <!-- Connector 2 (Animated Flowing Bi-Directional Arrows) -->
        <div class="nf-conn-col" aria-hidden="true">
          <svg viewBox="0 0 28 280" width="28" height="100%" preserveAspectRatio="none">
            <defs>
              <marker id="nf1-bt" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 1.5 L9 5 L0 8.5 z" fill="${C.teal}"/></marker>
              <marker id="nf1-bb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 1.5 L9 5 L0 8.5 z" fill="${C.blue}"/></marker>
              <marker id="nf1-bs" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 1.5 L9 5 L0 8.5 z" fill="${C.muted}"/></marker>
            </defs>
            <path class="nf-flow" d="M 2 45 L 24 45" stroke="${C.teal}" stroke-width="1.9" stroke-dasharray="5 3" fill="none" marker-end="url(#nf1-bt)"/>
            <circle r="2.4" fill="${C.teal}"><animateMotion dur="1.7s" repeatCount="indefinite" path="M 2 45 L 23 45"/></circle>
            <path class="nf-flow" d="M 26 58 L 4 58" stroke="${C.muted}" stroke-width="1.5" stroke-dasharray="4 3" fill="none" marker-end="url(#nf1-bs)"/>
            <path class="nf-flow" d="M 2 186 L 24 186" stroke="${C.blue}" stroke-width="1.9" stroke-dasharray="5 3" fill="none" marker-end="url(#nf1-bb)"/>
            <circle r="2.4" fill="${C.blue}"><animateMotion dur="1.35s" repeatCount="indefinite" path="M 2 186 L 23 186"/></circle>
            <path class="nf-flow" d="M 26 199 L 4 199" stroke="${C.muted}" stroke-width="1.5" stroke-dasharray="4 3" fill="none" marker-end="url(#nf1-bs)"/>
          </svg>
        </div>

        <!-- Col 3: Unified Embodied Code Interface + Live Clickable Video Gallery -->
        <div class="nf-card nf1-gallery-card">
          <div class="nf-gal-title">${t("Unified Embodied Code Interface", "统一具身代码接口")}</div>
          <div class="nf-gal-kicker">${t("2 Real Robots (click video to enlarge)", "2 套真实物理硬件（点击视频放大）")}</div>
          <div class="nf1-real-pair">
            <div class="nf-thumb">
              ${renderVidTile(figVidUrl("g3_breakfast_loop.mp4"), imgUrl("fig1_g3.jpg"), realVidUrl("g3_breakfast_main.mp4"), t("Galbot G3 · Making Breakfast", "Galbot G3 · 制作早餐"))}
              <span>Galbot G3</span>
            </div>
            <div class="nf-thumb">
              ${renderVidTile(figVidUrl("arx_egg_loop.mp4"), imgUrl("fig1_arx.jpg"), realVidUrl("arx_egg_high.mp4"), t("Dual-Arm ARX-X5 · Fragile Eggs", "双臂 ARX-X5 · 易碎鸡蛋装托"))}
              <span>Dual-Arm ARX-X5</span>
            </div>
          </div>
          <div class="nf-gal-kicker" style="margin-top:8px;">${t("5 Simulation Benchmarks", "5 大仿真评测基准")}</div>
          <div class="nf1-sim-strip">
            <div class="nf-mini-thumb">
              ${renderVidTile(figVidUrl("libero_pro.mp4"), imgUrl("fig1_sim_libero.jpg"), figVidUrl("libero_pro.mp4"), "LIBERO-PRO · Franka")}
              <strong>LIBERO-PRO</strong>
              <span>Franka</span>
            </div>
            <div class="nf-mini-thumb">
              ${renderVidTile(figVidUrl("robotwin2.mp4"), imgUrl("fig1_sim_robotwin.jpg"), figVidUrl("robotwin2.mp4"), "RoboTwin 2.0 · Dual-Arm AgileX")}
              <strong>RoboTwin 2.0</strong>
              <span>Dual Arm</span>
            </div>
            <div class="nf-mini-thumb">
              ${renderVidTile(figVidUrl("robocasa365.mp4"), imgUrl("fig1_sim_robocasa.jpg"), figVidUrl("robocasa365.mp4"), "RoboCasa365 · Mobile Panda")}
              <strong>RoboCasa365</strong>
              <span>Mobile</span>
            </div>
            <div class="nf-mini-thumb">
              ${renderVidTile(figVidUrl("robodojo_classify_objects.mp4"), imgUrl("fig1_sim_robodojo.jpg"), figVidUrl("robodojo_classify_objects.mp4"), "RoboDojo · Dual-Arm ARX-X5")}
              <strong>RoboDojo</strong>
              <span>ARX-X5</span>
            </div>
            <div class="nf-mini-thumb">
              ${renderVidTile(figVidUrl("dex_stack_bowls.mp4"), imgUrl("fig1_sim_rc2.jpg"), figVidUrl("dex_stack_bowls.mp4"), "RoboColiseum II · 20-DoF Dexterous")}
              <strong>RoboColiseum II</strong>
              <span>20-DoF</span>
            </div>
          </div>
        </div>
      </div>

      <div class="nf-divider"></div>

      <div class="nf1-bot-grid">
        <div class="nf-subpanel">
          <div class="nf-section-hdr">
            <span class="nf-part">(b)</span>
            <span class="nf-title">${t("Accuracy vs. Speedup Pareto", "准确率与加速比帕累托前沿")}</span>
          </div>
          ${paretoSvg}
          <div class="nf-bench-note">
            <span class="nf-bn-k">${t("4 Wall-Clock Timed Benchmarks:", "四项实时计时基准：")}</span>
            <span class="nf-bn-v">LIBERO-PRO · RoboTwin 2.0 · RoboCasa365 · RoboDojo</span>
          </div>
        </div>
        <div class="nf-subpanel">
          <div class="nf-section-hdr">
            <span class="nf-part">(c)</span>
            <span class="nf-title">${t("Five-Benchmark Evaluation", "五大基准统一评测")}</span>
          </div>
          <div class="nf-legend-row">
            ${mNames.map((nm, idx) => `
              <span class="nf-leg-chip">
                <i style="background:${mCols[idx]};border-color:${mEdgs[idx]};"></i>
                <span style="${idx === 2 ? `color:${C.blue};font-weight:600;` : ""}">${nm}</span>
              </span>
            `).join("")}
          </div>
          ${barsSvg}
        </div>
      </div>
    `;
    bindTooltips(mount);
  }

  // ==================== FIGURE 2: CLOSED-LOOP ARCHITECTURE (CONTINUOUS FLOW LIKE FIGURE 1) ====================
  function renderFig2() {
    const mount = document.getElementById("nfig-2");
    if (!mount) return;

    const fbLabel = t("Closed-loop feedback (next observation & state)", "闭环状态反馈（下一帧观测与本体状态）");
    const abLabel = t("Abort & Replan (< 32 ms)", "抢占回滚与慢脑重规划（< 32 ms）");
    const fbW = currentLang === "zh" ? 248 : 306;
    const abW = currentLang === "zh" ? 206 : 178;
    const topLoopPath = "M 884 44 L 884 18 Q 884 14 880 14 L 88 14 Q 84 14 84 18 L 84 40";
    const botLoopPath = "M 716 348 L 716 402 Q 716 406 712 406 L 253 406 Q 249 406 249 402 L 249 348";

    mount.innerHTML = `
      <div class="nf-card nf2-svg-shell" id="nf2-shell">
        <svg class="nfig-svg" viewBox="0 0 980 426" role="img" aria-label="Closed-loop execution over the unified embodied code interface">
          <defs>
            <marker id="f2-arr-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
              <path d="M0 1.4 L9.2 5 L0 8.6 z" fill="${C.inkSoft}"/>
            </marker>
            <marker id="f2-arr-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.8" markerHeight="5.8" orient="auto">
              <path d="M0 1.4 L9.2 5 L0 8.6 z" fill="${C.teal}"/>
            </marker>
            <marker id="f2-arr-coral" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.8" markerHeight="5.8" orient="auto">
              <path d="M0 1.4 L9.2 5 L0 8.6 z" fill="${C.coral}"/>
            </marker>
            <marker id="f2-arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M0 1.4 L9.2 5 L0 8.6 z" fill="${C.blueMid}"/>
            </marker>

            <linearGradient id="f2-grad-vlm" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#EDF4FD"/>
              <stop offset="100%" stop-color="#E3EEFB"/>
            </linearGradient>

            <clipPath id="f2-clip-obs"><rect x="18" y="70" width="132" height="122" rx="6"/></clipPath>
            <clipPath id="f2-clip-gnd"><rect x="548" y="106" width="96" height="92" rx="5"/></clipPath>
          </defs>

          <!-- ==================== CAMERA OBS + PROMPT + ROBOT STATE ==================== -->
          <g>
            <rect x="10" y="44" width="148" height="158" rx="9" fill="${C.canvas}" stroke="${C.lineStrong}" stroke-width="1"/>
            <text x="84" y="61" text-anchor="middle" font-size="10.8" font-weight="700" fill="${C.ink}">${t("Camera Observation", "多视角相机观测")}</text>
            <image href="${imgUrl("fig2_obs.jpg")}" x="18" y="70" width="132" height="122" preserveAspectRatio="xMidYMid slice" clip-path="url(#f2-clip-obs)" class="f2-zoom-img" data-src="${imgUrl("fig2_obs.jpg")}" data-label="Camera Observation"/>
            <rect x="18" y="70" width="132" height="122" rx="6" fill="none" stroke="${C.line}" stroke-width="1"/>
          </g>

          <g>
            <rect x="10" y="214" width="148" height="72" rx="9" fill="${C.canvas}" stroke="${C.lineStrong}" stroke-width="1"/>
            <text x="84" y="245" text-anchor="middle" font-size="10.8" font-weight="600" fill="${C.ink}">“Sort the toys</text>
            <text x="84" y="262" text-anchor="middle" font-size="10.8" font-weight="600" fill="${C.ink}">into the bins.”</text>
          </g>

          <g>
            <rect x="10" y="298" width="148" height="76" rx="9" fill="${C.tealSoft}" stroke="${C.tealLine}" stroke-width="1.1"/>
            <g transform="translate(17,321) scale(0.88)">
              <line x1="2" y1="30" x2="18" y2="30" stroke="${C.muted}" stroke-width="2.2" stroke-linecap="round"/>
              <polyline points="10,30 19,9 33,17" fill="none" stroke="${C.teal}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="10" cy="30" r="3" fill="${C.canvas}" stroke="${C.teal}" stroke-width="1.6"/>
              <circle cx="19" cy="9" r="3" fill="${C.canvas}" stroke="${C.teal}" stroke-width="1.6"/>
              <path d="M33 12 L39 12 M33 22 L39 22 M33 12 L33 22" fill="none" stroke="${C.teal}" stroke-width="1.9" stroke-linecap="round"/>
            </g>
            <text x="58" y="331" font-size="10.4" font-weight="700" fill="${C.teal}">${t("Robot State", "本体状态")}</text>
            <text x="58" y="348" font-size="8.2" font-family="var(--font-mono)" fill="${C.inkSoft}">joints · gripper</text>
          </g>

          <!-- Converging Bus: Inputs -> VLM -->
          <g>
            <path d="M 159 123 H 172 M 159 250 H 172 M 159 336 H 172 M 172 123 V 336" fill="none" stroke="${C.inkSoft}" stroke-width="1.5" stroke-linejoin="round"/>
            <line x1="172" y1="210" x2="185" y2="210" stroke="${C.inkSoft}" stroke-width="1.8" marker-end="url(#f2-arr-ink)"/>
          </g>

          <!-- ==================== FOUNDATION VLM ==================== -->
          <g>
            <rect x="188" y="76" width="122" height="268" rx="11" fill="url(#f2-grad-vlm)" stroke="${C.blueLine}" stroke-width="1.35"/>
            <text x="249" y="132" text-anchor="middle" font-size="12.2" font-weight="700" fill="${C.blue}">${t("Foundation VLM", "通用 VLM")}</text>
            <text x="249" y="150" text-anchor="middle" font-size="9.4" fill="${C.inkSoft}">${t("No policy training", "零策略微调")}</text>

            <rect x="197" y="196" width="44" height="44" rx="7" fill="${C.canvas}" stroke="${C.tealLine}" stroke-width="1.1"/>
            <text x="219" y="222" text-anchor="middle" font-size="10.8" font-weight="700" fill="${C.teal}">Slow</text>
            <text x="249" y="222" text-anchor="middle" font-size="11.5" font-weight="700" fill="${C.blue}">↔</text>
            <rect x="257" y="196" width="44" height="44" rx="7" fill="${C.canvas}" stroke="${C.blueLine}" stroke-width="1.1"/>
            <text x="279" y="222" text-anchor="middle" font-size="10.8" font-weight="700" fill="${C.blue}">Fast</text>

            <rect x="197" y="264" width="104" height="42" rx="7" fill="${C.canvas}" stroke="${C.lineStrong}" stroke-width="1"/>
            <text x="249" y="289" text-anchor="middle" font-size="10.4" font-weight="700" font-family="var(--font-mono)" fill="${C.ink}">Shared KV</text>
          </g>

          <!-- Continuous Flowing Arrow: VLM -> Code Interface -->
          <g>
            <line class="nf-flow" x1="311" y1="210" x2="341" y2="210" stroke="${C.blue}" stroke-width="1.9" stroke-dasharray="5 3" marker-end="url(#f2-arr-blue)"/>
            <circle r="2.4" fill="${C.blue}"><animateMotion dur="1.5s" repeatCount="indefinite" path="M 311 210 L 339 210"/></circle>
            <text x="326" y="200" text-anchor="middle" font-size="9.6" font-weight="700" font-family="var(--font-mono)" fill="${C.blue}">code</text>
          </g>

          <!-- ==================== UNIFIED EMBODIED CODE INTERFACE ==================== -->
          <g>
            <rect x="344" y="44" width="428" height="330" rx="11" fill="${C.surface}" stroke="${C.lineStrong}" stroke-width="1.1"/>
            <text x="358" y="67" font-size="12" font-weight="700" fill="${C.blue}">${t("Unified Embodied Code Interface", "统一具身代码接口")}</text>

            <!-- Left Card: Python Program -->
            <rect x="356" y="80" width="168" height="282" rx="8" fill="${C.canvas}" stroke="${C.line}" stroke-width="1"/>
            <text x="366" y="99" font-size="10.6" font-weight="700" fill="${C.ink}">${t("Python Program", "生成 Python 程序")}</text>
            <rect x="364" y="110" width="152" height="184" rx="6" fill="${C.surface}" stroke="${C.line}" stroke-width="0.9"/>
          </g>
          <g font-family="var(--font-mono)" font-size="9.4">
            <text x="370" y="140" fill="#7A7870"># @stage sort_car</text>
            <text x="370" y="172" fill="${C.ink}">p = locate(<tspan fill="${C.coralDark}">'toy car'</tspan>)</text>
            <text x="370" y="204" fill="${C.ink}"><tspan fill="#7C3AED" font-weight="600">if</tspan> reach(<tspan fill="${C.coralDark}">'left'</tspan>, p):</text>
            <text x="370" y="236" fill="${C.blue}" font-weight="600">  pick_and_place(p, bin)</text>
          </g>

          <!-- Flowing Arrow: Python -> Grounding -->
          <line class="nf-flow" x1="525" y1="154" x2="538" y2="154" stroke="${C.blueMid}" stroke-width="1.6" stroke-dasharray="3.5 2.5" marker-end="url(#f2-arr-blue)"/>

          <!-- Top-Right Card 1: 3D Grounding -->
          <g>
            <rect x="541" y="80" width="110" height="148" rx="8" fill="${C.canvas}" stroke="${C.line}" stroke-width="1"/>
            <text x="596" y="97" text-anchor="middle" font-size="10.2" font-weight="700" fill="${C.ink}">${t("3D Grounding", "3D 空间接地")}</text>
            <image href="${imgUrl("fig2_grounding.jpg")}" x="548" y="106" width="96" height="92" preserveAspectRatio="xMidYMid slice" clip-path="url(#f2-clip-gnd)" class="f2-zoom-img" data-src="${imgUrl("fig2_grounding.jpg")}" data-label="3D Grounding (SAM 3.1 → XYZ)"/>
            <rect x="548" y="106" width="96" height="92" rx="5" fill="none" stroke="${C.line}" stroke-width="0.9"/>
            <rect x="580" y="138" width="33" height="27" rx="2.5" fill="rgba(14,165,233,0.22)" stroke="${C.cyan}" stroke-width="1.8"/>
            <line x1="591.5" y1="151.5" x2="601.5" y2="151.5" stroke="#FFFFFF" stroke-width="1.8"/>
            <line x1="596.5" y1="146.5" x2="596.5" y2="156.5" stroke="#FFFFFF" stroke-width="1.8"/>
            <text x="596" y="216" text-anchor="middle" font-size="9.0" font-weight="600" font-family="var(--font-mono)" fill="${C.inkSoft}">SAM 3.1 → XYZ</text>
          </g>

          <!-- Top-Right Card 2: Kinematic Check + Verification Chip -->
          <g>
            <rect x="657" y="80" width="104" height="148" rx="8" fill="${C.canvas}" stroke="${C.line}" stroke-width="1"/>
            <text x="709" y="97" text-anchor="middle" font-size="10.0" font-weight="700" fill="${C.ink}">${t("Kinematic Check", "运动学预检")}</text>
            <g transform="translate(662,108)">
              <line x1="4" y1="78" x2="90" y2="78" stroke="${C.lineStrong}" stroke-width="1.4"/>
              <rect x="12" y="70" width="22" height="8" rx="2" fill="${C.surfaceAlt}" stroke="${C.muted}" stroke-width="1"/>
              <polyline points="23,70 19,28 43,16" fill="none" stroke="${C.lineStrong}" stroke-width="2" stroke-dasharray="3.5 2.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path class="nf-flow" d="M 46 18 Q 64 14 70 28" fill="none" stroke="${C.blueMid}" stroke-width="1.4" stroke-dasharray="3 2" marker-end="url(#f2-arr-blue)"/>
              <polyline points="23,70 36,22 72,32 72,49" fill="none" stroke="${C.blueMid}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M65 49 H79 M65 49 V58 M79 49 V58" fill="none" stroke="${C.blue}" stroke-width="1.8" stroke-linecap="round"/>
              <circle cx="23" cy="70" r="3.2" fill="${C.canvas}" stroke="${C.blue}" stroke-width="1.5"/>
              <circle cx="36" cy="22" r="3.2" fill="${C.canvas}" stroke="${C.blue}" stroke-width="1.5"/>
              <circle cx="72" cy="32" r="3.2" fill="${C.canvas}" stroke="${C.blue}" stroke-width="1.5"/>
              <line x1="72" y1="60" x2="72" y2="68" stroke="${C.cyan}" stroke-width="1.2" stroke-dasharray="2 2"/>
              <circle cx="72" cy="72" r="4" fill="#E0F2FE" stroke="${C.cyan}" stroke-width="1.5"/>
              <text x="80" y="75" fill="${C.cyan}" font-family="var(--font-mono)" font-size="9.5" font-weight="700">p</text>
            </g>
            <text x="709" y="216" text-anchor="middle" font-size="9.4" font-weight="700" font-family="var(--font-mono)" fill="${C.teal}">q = IK(p) ✓</text>

            <rect x="364" y="308" width="152" height="42" rx="6" fill="${C.tealSoft}" stroke="${C.tealLine}" stroke-width="1"/>
            <text x="440" y="333" text-anchor="middle" font-size="9.8" font-weight="700" font-family="var(--font-mono)" fill="${C.teal}">3D xyz ✓ · IK ok ✓</text>
          </g>

          <!-- Flowing Downward Arrow -> Dual-Mode -->
          <line class="nf-flow" x1="651" y1="229" x2="651" y2="245" stroke="${C.blueMid}" stroke-width="1.6" stroke-dasharray="3.5 2.5" marker-end="url(#f2-arr-blue)"/>

          <!-- Bottom-Right Card: Dual-Mode Execution -->
          <g>
            <rect x="541" y="248" width="220" height="114" rx="8" fill="${C.canvas}" stroke="${C.line}" stroke-width="1"/>
            <text x="551" y="266" font-size="10.2" font-weight="700" fill="${C.ink}">${t("Dual-Mode Execution", "双模式执行调度")}</text>

            <text x="551" y="297" font-size="9.2" font-weight="700" fill="${C.teal}">Serial</text>
            ${[
              [602, 46, "Plan"],
              [653, 48, "Execute"],
              [706, 46, "Verify"],
            ].map(([rx, rw, lbl]) => `
              <rect x="${rx}" y="279" width="${rw}" height="28" rx="5" fill="${C.tealSoft}" stroke="${C.tealLine}" stroke-width="1"/>
              <text x="${rx + rw / 2}" y="296.5" text-anchor="middle" font-size="8.8" font-weight="600" fill="${C.teal}">${lbl}</text>
            `).join("")}

            <text x="551" y="337" font-size="9.0" font-weight="700" fill="${C.blue}">Stream</text>
            <rect x="602" y="319" width="73" height="28" rx="5" fill="${C.blueSoft}" stroke="${C.blueLine}" stroke-width="1"/>
            <text x="638.5" y="336.5" text-anchor="middle" font-size="8.5" font-weight="600" fill="${C.blue}">Overlap Stages</text>
            <rect x="680" y="319" width="72" height="28" rx="5" fill="${C.coralSoft}" stroke="${C.coralLine}" stroke-width="1.15"/>
            <text x="716" y="336.5" text-anchor="middle" font-size="8.8" font-weight="700" fill="${C.coralDark}">Guard</text>
          </g>

          <!-- Continuous Flowing Arrow: Code Interface -> Closed-Loop Execution -->
          <g>
            <line class="nf-flow" x1="773" y1="210" x2="795" y2="210" stroke="${C.blue}" stroke-width="1.9" stroke-dasharray="5 3" marker-end="url(#f2-arr-blue)"/>
            <circle r="2.4" fill="${C.blue}"><animateMotion dur="1.35s" repeatCount="indefinite" path="M 773 210 L 793 210"/></circle>
          </g>

          <!-- ==================== CLOSED-LOOP EXECUTION ==================== -->
          <g>
            <rect x="798" y="44" width="172" height="330" rx="11" fill="${C.surface}" stroke="${C.lineStrong}" stroke-width="1.1"/>
            <text x="884" y="66" text-anchor="middle" font-size="11.0" font-weight="700" fill="${C.ink}">${t("Closed-Loop Execution", "闭环执行实录")}</text>

            <rect x="808" y="242" width="152" height="34" rx="6" fill="${C.canvas}" stroke="${C.line}" stroke-width="1"/>
            <circle cx="822" cy="259" r="6" fill="${C.tealSoft}" stroke="${C.teal}" stroke-width="1.1"/>
            <text x="822" y="262.2" text-anchor="middle" font-size="8.2" font-weight="700" fill="${C.teal}">1</text>
            <text x="835" y="262.5" font-size="9.6" font-weight="600" fill="${C.ink}">${t("Grasp target", "抓取目标物体")}</text>

            <rect x="808" y="284" width="152" height="34" rx="6" fill="${C.canvas}" stroke="${C.line}" stroke-width="1"/>
            <circle cx="822" cy="301" r="6" fill="${C.tealSoft}" stroke="${C.teal}" stroke-width="1.1"/>
            <text x="822" y="304.2" text-anchor="middle" font-size="8.2" font-weight="700" fill="${C.teal}">2</text>
            <text x="835" y="304.5" font-size="9.6" font-weight="600" fill="${C.ink}">${t("Place into bin", "精准放入收纳盒")}</text>

            <rect x="808" y="326" width="152" height="34" rx="6" fill="${C.blueSoft}" stroke="${C.blueLine}" stroke-width="1.1"/>
            <circle cx="822" cy="343" r="6" fill="${C.blue}"/>
            <text x="822" y="346.2" text-anchor="middle" font-size="8.2" font-weight="700" fill="#FFF">3</text>
            <text x="835" y="346.5" font-size="9.6" font-weight="700" fill="${C.blue}">${t("Sorted · finish()", "分拣完成 · finish()")}</text>
          </g>

          <!-- ==================== CONTINUOUS CLOSED-LOOP FEEDBACK & ABORT RAILS ==================== -->
          <g>
            <path class="nf-flow" d="${topLoopPath}"
                  fill="none" stroke="${C.teal}" stroke-width="1.9" stroke-dasharray="7 4" stroke-linejoin="round" marker-end="url(#f2-arr-teal)"/>
            <circle r="2.8" fill="${C.teal}"><animateMotion dur="3.6s" repeatCount="indefinite" path="${topLoopPath}"/></circle>
            <rect x="${(484 - fbW / 2).toFixed(1)}" y="3" width="${fbW}" height="22" rx="11"
                  fill="${C.tealSoft}" stroke="${C.tealLine}" stroke-width="1"/>
            <text x="484" y="17.5" text-anchor="middle" font-size="10.4" font-weight="700" fill="${C.teal}">← ${fbLabel}</text>
          </g>

          <g>
            <path class="nf-flow" d="${botLoopPath}"
                  fill="none" stroke="${C.coral}" stroke-width="1.9" stroke-dasharray="6 3.5" stroke-linejoin="round" marker-end="url(#f2-arr-coral)"/>
            <circle r="2.8" fill="${C.coral}"><animateMotion dur="2.9s" repeatCount="indefinite" path="${botLoopPath}"/></circle>
            <rect x="${(482 - abW / 2).toFixed(1)}" y="395" width="${abW}" height="22" rx="11"
                  fill="${C.coralSoft}" stroke="${C.coralLine}" stroke-width="1"/>
            <text x="482" y="409.5" text-anchor="middle" font-size="10.2" font-weight="700" fill="${C.coralDark}">← ${abLabel}</text>
          </g>
        </svg>
        <div class="nf2-vid-overlay">
          ${renderVidTile(figVidUrl("robodojo_classify_objects.mp4"), imgUrl("fig2_s2.jpg"), figVidUrl("robodojo_classify_objects.mp4"), t("RoboDojo · classify_objects Closed-Loop Execution", "RoboDojo · classify_objects 闭环执行实录"))}
        </div>
      </div>
    `;

    // Wire click-to-zoom on SVG embedded photos
    mount.querySelectorAll(".f2-zoom-img").forEach((imgEl) => {
      imgEl.style.cursor = "zoom-in";
      imgEl.addEventListener("click", () => {
        const modal = document.getElementById("sim-modal");
        const modalBox = document.getElementById("modal-box");
        const modalVid = document.getElementById("modal-video");
        const modalImg = document.getElementById("modal-image");
        const modalTitle = document.getElementById("modal-title");
        if (!modal || !modalImg) return;
        if (modalVid) { modalVid.pause(); modalVid.style.display = "none"; }
        if (modalBox) modalBox.classList.add("is-image");
        modalImg.src = imgEl.getAttribute("data-src") || "";
        modalImg.style.display = "block";
        if (modalTitle) modalTitle.textContent = imgEl.getAttribute("data-label") || "Figure 2";
        modal.classList.add("open");
      });
    });
  }

  // ==================== FIGURE 3: STREAMING PIPELINE (CONTINUOUS FLOW LIKE FIGURE 1) + MEASURED 221s ROLLOUT ====================
  function renderFig3(cockpit) {
    const mount = document.getElementById("nfig-3");
    if (!mount) return;

    // --- Panel (a): Streaming Pipeline SVG (Continuous Flowing Arrows & Signal Dots) ---
    const aW = 704, aH = 276;
    const x0 = 144, x1 = 694, tw = x1 - x0;
    const tx = (u) => x0 + u * tw;
    const earlyPath = `M ${tx(0.542).toFixed(1)} 118 L ${tx(0.542).toFixed(1)} 104 L ${tx(0.840).toFixed(1)} 104 L ${tx(0.840).toFixed(1)} 92`;
    const abortPath = `M ${x0 - 4} 233 L 26 233 L 26 46 L ${x0 - 5} 46`;

    const pipeSvg = `
      <svg class="nfig-svg" viewBox="0 0 ${aW} ${aH}" role="img" aria-label="Streaming Pipeline Overlap">
        <defs>
          <pattern id="nf3-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="${C.lineStrong}" stroke-width="1.5"/>
          </pattern>
          <marker id="nf3-ab" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 1 L7.5 4 L0 7 z" fill="${C.blue}"/></marker>
          <marker id="nf3-ag" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 1 L7.5 4 L0 7 z" fill="${C.spine}"/></marker>
          <marker id="nf3-ac" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 1 L7.5 4 L0 7 z" fill="${C.coral}"/></marker>
        </defs>

        <!-- Vertical dashed stage guides -->
        ${[0.082, 0.302, 0.535, 0.805].map((u) => `
          <line x1="${tx(u).toFixed(1)}" y1="28" x2="${tx(u).toFixed(1)}" y2="254" stroke="${C.grid}" stroke-dasharray="3 3"/>
        `).join("")}

        <!-- Track Labels -->
        <text x="${x0 - 10}" y="59" text-anchor="end" fill="${C.blue}" font-size="12.2" font-weight="700">${t("VLM Planner", "VLM 规划器")}</text>
        <text x="${x0 - 10}" y="74" text-anchor="end" fill="${C.muted}" font-size="10.4">${t("streamed code", "流式代码输出")}</text>

        <text x="${x0 - 10}" y="135" text-anchor="end" fill="${C.ink}" font-size="12.2" font-weight="700">${t("Robot Motion", "机器人运动")}</text>
        <text x="${x0 - 10}" y="150" text-anchor="end" fill="${C.muted}" font-size="10.4">${t("continuous", "连续无停顿")}</text>

        <text x="${x0 - 10}" y="204" text-anchor="end" fill="${C.inkSoft}" font-size="12.2" font-weight="700">Guard</text>
        <text x="${x0 - 10}" y="219" text-anchor="end" fill="${C.muted}" font-size="10.4" font-family="var(--font-mono)">${t("Local CPU", "本地 CPU")}</text>

        <!-- Brackets -->
        <g>
          <path d="M${tx(0)} 30 V24 H${tx(0.625)} V30" fill="none" stroke="${C.blue}" stroke-width="1.5"/>
          <text x="${tx(0.3125)}" y="16" text-anchor="middle" fill="${C.ink}" font-size="12.0" font-weight="700">${t("Current Turn (Slow Brain)", "当前轮次（慢脑规划）")}</text>
        </g>
        <g>
          <path d="M${tx(0.640)} 30 V24 H${tx(0.996)} V30" fill="none" stroke="${C.blueLight}" stroke-width="1.5"/>
          <text x="${tx(0.818)}" y="16" text-anchor="middle" fill="${C.blue}" font-size="12.0" font-weight="700">${t("Next Turn (Fast Lookahead)", "下一轮（快脑前瞻）")}</text>
        </g>

        <!-- Initial brief wait block -->
        <g>
          <rect x="${tx(0)}" y="118" width="${tx(0.076) - tx(0)}" height="38" rx="5" fill="url(#nf3-hatch)" stroke="${C.lineStrong}"/>
          <rect x="${tx(0.008)}" y="128" width="${tx(0.068) - tx(0.008)}" height="18" rx="4" fill="${C.canvas}"/>
          <text x="${tx(0.038)}" y="140.5" text-anchor="middle" font-size="10.2" font-weight="600" fill="${C.muted}">wait</text>
        </g>

        <!-- Track 1: Streamed code blocks -->
        ${[
          [0.000, 0.224, "pick_and_lift(p_car)",        t("run immediately", "即时派发执行"), false, 9.1],
          [0.234, 0.424, "move_to(p_bin)",              t("streamed in motion", "运动中流式下发"), false, 9.6],
          [0.434, 0.624, "home('left')",                t("streamed in motion", "运动中流式下发"), false, 9.6],
          [0.638, 0.996, "pick_and_place(p_next, bin)", t("prepared early (overlapped)", "回撤窗口提前就绪"), true, 9.8],
        ].map(([u0, u1, code, note, isLa, cfs]) => {
          const bx = tx(u0), bw = tx(u1) - tx(u0);
          return `
            <g>
              <rect x="${bx.toFixed(1)}" y="35" width="${bw.toFixed(1)}" height="56" rx="6" fill="${isLa ? C.blueSoft : C.canvas}" stroke="${isLa ? C.blueLight : C.blueLine}" stroke-width="${isLa ? 1.4 : 1.1}" ${isLa ? 'stroke-dasharray="4 3"' : ""}/>
              <text x="${(bx + bw / 2).toFixed(1)}" y="56" text-anchor="middle" font-family="var(--font-mono)" font-size="${cfs}" font-weight="600" fill="${isLa ? C.blue : C.ink}">${code}</text>
              <rect x="${(bx + 5).toFixed(1)}" y="66" width="${(bw - 10).toFixed(1)}" height="19" rx="4" fill="${isLa ? C.canvas : C.blueSoft}"/>
              <text x="${(bx + bw / 2).toFixed(1)}" y="79" text-anchor="middle" font-size="10.0" font-weight="600" fill="${C.blue}">${note}</text>
            </g>
          `;
        }).join("")}

        <!-- Track 2: Robot Motion blocks -->
        ${[
          [0.082, 0.296, t("1  Grasp", "1  抓取"), C.blueMid],
          [0.302, 0.528, t("2  Place", "2  放置"), C.blueMid],
          [0.535, 0.798, t("3  Retract", "3  回撤"), "#4B84CE"],
          [0.805, 0.996, t("Next Turn", "下一轮执行"), C.blue],
        ].map(([u0, u1, lbl, col]) => {
          const bx = tx(u0), bw = tx(u1) - tx(u0);
          return `
            <g>
              <rect x="${bx.toFixed(1)}" y="118" width="${bw.toFixed(1)}" height="38" rx="5" fill="${col}"/>
              <text x="${(bx + bw / 2).toFixed(1)}" y="141.5" text-anchor="middle" font-size="12.2" font-weight="700" fill="#FFFFFF">${lbl}</text>
            </g>
          `;
        }).join("")}

        <!-- Continuous Flowing Dispatch Arrows VLM -> Robot -->
        ${[0.14, 0.365, 0.515, 0.905].map((u) => `
          <line class="nf-flow" x1="${tx(u).toFixed(1)}" y1="92" x2="${tx(u).toFixed(1)}" y2="116" stroke="${C.blue}" stroke-width="1.6" stroke-dasharray="4 2.5" marker-end="url(#nf3-ab)"/>
        `).join("")}

        <!-- Continuous Flowing Early Trigger Callout -->
        <g>
          <path class="nf-flow" d="${earlyPath}" fill="none" stroke="${C.blue}" stroke-width="1.7" stroke-dasharray="5 3" marker-end="url(#nf3-ab)"/>
          <circle r="2.5" fill="${C.blue}"><animateMotion dur="2.1s" repeatCount="indefinite" path="${earlyPath}"/></circle>
          <circle cx="${tx(0.542).toFixed(1)}" cy="118" r="3.6" fill="${C.blue}" stroke="${C.canvas}" stroke-width="1.2"/>
          <rect x="${(tx(0.691) - 64).toFixed(1)}" y="95.5" width="128" height="17" rx="4" fill="${C.blueSoft}" stroke="${C.blueLine}"/>
          <text x="${tx(0.691).toFixed(1)}" y="107.2" text-anchor="middle" font-size="9.3" font-weight="700" fill="${C.blue}">${t("Trigger next turn early", "提前触发下一轮前瞻")}</text>
        </g>

        <!-- Track 3: Guard Local CPU Checks -->
        ${[
          [0.000, 0.296, t("Target Tracking", "目标追踪"),       "Auto-Adjust 6–55 mm", C.blueSoft, C.blueLine, C.blue],
          [0.302, 0.528, t("Gripper Check", "夹爪状态检测"),     t("catch mid-flight slip", "捕获半途滑落"), C.canvas, C.line, C.ink],
          [0.535, 0.798, t("Scene Change Check", "场景变化检测"), t("FK arm-masked knocks", "FK 掩码碰倒识别"), C.tealSoft, C.tealLine, C.teal],
        ].map(([u0, u1, gt, gb, fc, ec, tc]) => {
          const bx = tx(u0), bw = tx(u1) - tx(u0);
          return `
            <g>
              <rect x="${bx.toFixed(1)}" y="181" width="${bw.toFixed(1)}" height="54" rx="6" fill="${fc}" stroke="${ec}" stroke-width="1.1"/>
              <text x="${(bx + bw / 2).toFixed(1)}" y="203" text-anchor="middle" font-size="11.2" font-weight="700" fill="${tc}">${gt}</text>
              <text x="${(bx + bw / 2).toFixed(1)}" y="222" text-anchor="middle" font-size="10.0" fill="${C.inkSoft}">${gb}</text>
            </g>
          `;
        }).join("")}

        <!-- Commit / Abort Gate -->
        <g>
          <rect x="${tx(0.805).toFixed(1)}" y="181" width="${(tx(0.996) - tx(0.805)).toFixed(1)}" height="25" rx="4" fill="${C.blueSoft}" stroke="${C.blueLine}"/>
          <text x="${tx(0.900).toFixed(1)}" y="197.5" text-anchor="middle" font-size="10.2" font-weight="700" fill="${C.blue}">✓ ${t("Pass → Continue", "通过 → 续行")}</text>
          <rect x="${tx(0.805).toFixed(1)}" y="210" width="${(tx(0.996) - tx(0.805)).toFixed(1)}" height="25" rx="4" fill="${C.coralSoft}" stroke="${C.coralLine}"/>
          <text x="${tx(0.900).toFixed(1)}" y="226.5" text-anchor="middle" font-size="10.2" font-weight="700" fill="${C.coralDark}">× ${t("Fault → Abort", "异常 → 抢占")}</text>
        </g>

        <!-- Continuous Flowing Taps & Pass Arrow -->
        ${[0.19, 0.415, 0.665].map((u) => `
          <line class="nf-flow" x1="${tx(u).toFixed(1)}" y1="157" x2="${tx(u).toFixed(1)}" y2="179" stroke="${C.spine}" stroke-width="1.3" stroke-dasharray="3 2.5" marker-end="url(#nf3-ag)"/>
        `).join("")}
        <line class="nf-flow" x1="${tx(0.900).toFixed(1)}" y1="180" x2="${tx(0.900).toFixed(1)}" y2="158" stroke="${C.blue}" stroke-width="1.6" stroke-dasharray="4 2.5" marker-end="url(#nf3-ab)"/>

        <!-- Continuous Flowing Coral Abort & Replan Return Rail -->
        <g>
          <path class="nf-flow" d="${abortPath}" fill="none" stroke="${C.coral}" stroke-width="1.8" stroke-dasharray="5 3" marker-end="url(#nf3-ac)"/>
          <circle r="2.6" fill="${C.coral}"><animateMotion dur="2.5s" repeatCount="indefinite" path="${abortPath}"/></circle>
          <text x="16" y="140" text-anchor="middle" transform="rotate(-90 16 140)" font-size="10.6" font-weight="700" fill="${C.coralDark}">${t("Abort & Replan (<32 ms)", "抢占重规划 (<32 ms)")}</text>
        </g>

        <!-- Time axis -->
        <line x1="${x0}" y1="254" x2="${x1 - 2}" y2="254" stroke="${C.spine}" stroke-width="1.2" marker-end="url(#nf3-ag)"/>
        <text x="${x1}" y="270" text-anchor="end" font-size="10.8" font-weight="600" fill="${C.muted}">${t("Time", "时间轴")}</text>
      </svg>
    `;

    // --- Panel (b): Measured 221.1 s Rollout Gantt from real cockpit_data.json (Larger, Crisp Fonts) ---
    let ganttSvg = `<div class="nf-loading">${t("Loading measured rollout trace…", "正在加载实测轨迹数据…")}</div>`;
    if (cockpit) {
      const gW = 860, gH = 238;
      const gL = 124, gR = 16, gT = 38, gB = 34;
      const plotW = gW - gL - gR;
      const wallS = cockpit.wall_s || 221.11;
      const maxS = wallS + 5.0;
      const gx = (sec) => gL + (sec / maxS) * plotW;

      const yVlm = 56, yMot = 100, yOv = 142, ySer = 172;
      const xTicks = [0, 50, 100, 150, 200, 221];

      const ovBg = (cockpit.overlap_intervals || []).map(([a, b]) =>
        `<rect x="${gx(a).toFixed(1)}" y="40" width="${Math.max(1.2, gx(b) - gx(a)).toFixed(1)}" height="118" fill="${C.blueSoft}" opacity="0.82"/>`
      ).join("");

      const turnBars = (cockpit.turns || []).map((tr, idx) => {
        const xS = gx(tr.t_start), xM = gx(tr.t_ttft_end), xE = gx(tr.t_end);
        const wWait = Math.max(1.5, xM - xS), wGen = Math.max(2.0, xE - xM);
        const kind = tr.aborted ? t("Aborted (Guard)", "守卫抢占中止") : tr.lookahead_hit ? t("Fast Lookahead Hit", "快脑前瞻命中") : t("Slow Brain Plan", "慢脑规划");
        const tip = esc(`<strong>Turn ${idx + 1} · ${kind}</strong><br/>${tr.t_start.toFixed(1)}s → ${tr.t_end.toFixed(1)}s (TTFT ${(tr.t_ttft_end - tr.t_start).toFixed(1)}s)`);
        return `
          <g class="nf-hover" data-tip="${tip}">
            <rect x="${xS.toFixed(1)}" y="${yVlm}" width="${wWait.toFixed(1)}" height="25" rx="2" fill="${tr.aborted ? C.coralSoft : C.greyBar}"/>
            <rect x="${xM.toFixed(1)}" y="${yVlm}" width="${wGen.toFixed(1)}" height="25" rx="2" fill="${tr.aborted ? C.coral : tr.lookahead_hit ? C.blueLight : C.blue}"/>
          </g>
        `;
      }).join("");

      const stageBars = (cockpit.stages || []).map((st, idx) => {
        const xS = gx(st.t_exec_start), w = Math.max(2.0, gx(st.t_exec_end) - xS);
        const col = st.phys_fail ? C.coral : st.mid_stream ? C.blue : C.blueMid;
        const lbl = st.label || `Stage ${idx + 1}`;
        const tip = esc(`<strong>Stage ${idx + 1}</strong> (${st.t_exec_start.toFixed(1)}s–${st.t_exec_end.toFixed(1)}s)<br/>${lbl}`);
        return `<rect class="nf-hover" data-tip="${tip}" x="${xS.toFixed(1)}" y="${yMot}" width="${w.toFixed(1)}" height="24" rx="2" fill="${col}" stroke="${C.canvas}" stroke-width="0.6"/>`;
      }).join("");

      const ovStrip = (cockpit.overlap_intervals || []).map(([a, b]) =>
        `<rect x="${gx(a).toFixed(1)}" y="${yOv}" width="${Math.max(1.8, gx(b) - gx(a)).toFixed(1)}" height="14" rx="2" fill="${C.blueLight}"/>`
      ).join("");

      const msTimes = [40.2, 107.8, 210.2, 220.9];

      ganttSvg = `
        <svg class="nfig-svg" viewBox="0 0 ${gW} ${gH}" role="img" aria-label="Measured 221.1s Rollout Timeline">
          <defs>
            <marker id="nf3-gc" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 1 L7.5 4 L0 7 z" fill="${C.coral}"/></marker>
          </defs>
          <!-- Legend bar (Larger, Crisp, Generous Separation from Callout) -->
          ${[
            [gL,       C.greyBar,   t("Wait (TTFT)", "首 Token 等待")],
            [gL + 102, C.blue,      t("Slow Brain", "慢脑规划")],
            [gL + 196, C.blueLight, t("Fast Lookahead", "快脑前瞻")],
            [gL + 318, C.coral,     t("Guard Abort", "守卫抢占")],
          ].map(([lx, col, lbl]) => `
            <rect x="${lx}" y="6" width="12" height="11" rx="2" fill="${col}"/>
            <text x="${lx + 17}" y="16" font-size="11.4" font-weight="600" fill="${C.inkSoft}">${lbl}</text>
          `).join("")}

          <!-- Grid & overlap bands -->
          ${ovBg}
          ${xTicks.map((sec) => `
            <line x1="${gx(sec).toFixed(1)}" y1="40" x2="${gx(sec).toFixed(1)}" y2="206" stroke="${C.grid}" stroke-width="1"/>
            <text x="${gx(sec).toFixed(1)}" y="224" text-anchor="middle" class="nf-tick">${sec} s</text>
          `).join("")}
          <line x1="${gL}" y1="40" x2="${gL}" y2="206" stroke="${C.spine}" stroke-width="1"/>
          <line x1="${gL}" y1="206" x2="${gL + plotW}" y2="206" stroke="${C.spine}" stroke-width="1"/>
          <text x="${gL - 16}" y="224" text-anchor="end" font-size="11.2" font-weight="600" fill="${C.muted}">${t("Wall-clock →", "真实墙钟 →")}</text>

          <!-- Track labels (Larger) -->
          <text x="${gL - 10}" y="${yVlm + 16}" text-anchor="end" font-size="12.2" font-weight="700" fill="${C.ink}">${t("VLM Planner", "VLM 规划器")}</text>
          <text x="${gL - 10}" y="${yMot + 16}" text-anchor="end" font-size="12.2" font-weight="700" fill="${C.ink}">${t("Robot Motion", "机械臂运动")}</text>
          <text x="${gL - 10}" y="${yOv + 12}"  text-anchor="end" font-size="12.0" font-weight="700" fill="${C.inkSoft}">${t("Overlap / Guard", "并发 / 守卫")}</text>
          <text x="${gL - 10}" y="${ySer + 16}" text-anchor="end" font-size="12.0" font-weight="700" fill="${C.muted}">${t("Serial ref", "串行基线")}</text>

          <!-- Bars -->
          ${turnBars}
          ${stageBars}
          <rect x="${gL}" y="${yOv + 4}" width="${(gx(wallS) - gL).toFixed(1)}" height="6" rx="2" fill="${C.surfaceAlt}"/>
          ${ovStrip}
          <rect x="${gx(209.2).toFixed(1)}" y="${yOv - 2}" width="${Math.max(5, gx(211.4) - gx(209.2)).toFixed(1)}" height="18" rx="2" fill="${C.coral}"/>

          <!-- Serial baseline off-axis reference -->
          <rect x="${gL}" y="${ySer}" width="${plotW}" height="24" rx="3" fill="${C.surface}" stroke="${C.greyEdge}" stroke-dasharray="4 3"/>
          <text x="${gL + plotW / 2}" y="${ySer + 16}" text-anchor="middle" font-size="11.6" font-weight="600" fill="${C.inkSoft}">
            ${t("Serial baseline on same task: 1,615.7 s   (7.31× longer · off-axis →)", "同任务串行基线：1,615.7 s（耗时多 7.31× · 超出横轴 →）")}
          </text>

          <!-- Highlighted Overlapped Lookahead window (92..124s) -->
          <rect x="${gx(92).toFixed(1)}" y="48" width="${(gx(124) - gx(92)).toFixed(1)}" height="114" rx="5" fill="none" stroke="${C.blue}" stroke-width="1.5" stroke-dasharray="4 3"/>
          <rect x="${(gx(108) - 70).toFixed(1)}" y="26" width="140" height="19" rx="4" fill="${C.blueSoft}" stroke="${C.blueLine}"/>
          <text x="${gx(108).toFixed(1)}" y="39" text-anchor="middle" font-size="10.8" font-weight="700" fill="${C.blue}">${t("Overlapped lookahead", "并发前瞻窗口")}</text>

          <!-- Guard Recovery Callout at 210.23s (Cleanly below legend row, zero overlap!) -->
          <line x1="${gx(210.23).toFixed(1)}" y1="40" x2="${gx(210.23).toFixed(1)}" y2="206" stroke="${C.coral}" stroke-width="1.5" stroke-dasharray="4 3"/>
          <rect x="${(gx(169) - 96).toFixed(1)}" y="24" width="192" height="20" rx="4" fill="${C.coralSoft}" stroke="${C.coralLine}"/>
          <text x="${gx(169).toFixed(1)}" y="37.5" text-anchor="middle" font-size="10.8" font-weight="700" fill="${C.coralDark}">${t("Motion Receipt → Abort & Replan", "运动回执异常 → 抢占重规划")}</text>
          <path d="M${(gx(169) + 96).toFixed(1)} 34 L${(gx(210.23) - 4).toFixed(1)} 52" fill="none" stroke="${C.coral}" stroke-width="1.5" marker-end="url(#nf3-gc)"/>

          <!-- Milestone anchor dots -->
          ${msTimes.map((sec, idx) => `
            <circle cx="${gx(sec).toFixed(1)}" cy="206" r="6.2" fill="${idx === 2 ? C.coral : C.blue}" stroke="${C.canvas}" stroke-width="1.5"/>
            <text x="${gx(sec).toFixed(1)}" y="209.5" text-anchor="middle" font-size="9.0" font-weight="700" fill="#FFF">${idx + 1}</text>
          `).join("")}
        </svg>
      `;
    }

    mount.innerHTML = `
      <div class="nf-section-hdr">
        <span class="nf-part">(a)</span>
        <span class="nf-title">${t("Streaming Pipeline", "三轨并发流式流水线")}</span>
      </div>

      <div class="nf3-top-grid">
        <div class="nf-card nf3-pipe-card" id="nf3-pipe-shell">
          ${pipeSvg}
        </div>
        <div class="nf3-cmd-col" aria-hidden="true">
          <div class="nf3-io-tag is-blue mono">cmd →</div>
          <div class="nf3-io-tag is-teal mono">← obs</div>
        </div>
        <div class="nf-card nf3-g3-card">
          ${renderVidTile(figVidUrl("robodojo_classify_objects.mp4"), imgUrl("fig3_kf1.jpg"), figVidUrl("robodojo_classify_objects.mp4"), t("RoboDojo · classify_objects Streaming Rollout", "RoboDojo · classify_objects 流式实录"), "nf3-dojo-vid")}
          <div class="nf3-g3-cap">RoboDojo (ARX-X5) · classify_objects</div>
        </div>
      </div>

      <div class="nf-divider"></div>

      <div class="nf-section-hdr is-spread">
        <div>
          <span class="nf-part">(b)</span>
          <span class="nf-title">${t("Measured Rollout (RoboDojo classify_objects)", "实测并发时间轴（RoboDojo classify_objects）")}</span>
        </div>
        <span class="nf-stat-pill mono">221 s vs. 1,616 s Serial · 7.31×</span>
      </div>

      <div class="nf-card nf3-gantt-card">
        ${ganttSvg}
        <div class="nf3-kf-grid">
          ${[
            ["1", "fig3_kf1.jpg", t("40 s · Grasp", "40 s · 抓取"),      false],
            ["2", "fig3_kf2.jpg", t("108 s · Dual-Arm", "108 s · 双臂协同"), false],
            ["3", "fig3_kf3.jpg", t("210 s · Recovery", "210 s · 守卫恢复"), true],
            ["4", "fig3_kf4.jpg", t("221 s · Finish", "221 s · 完成"),       false],
          ].map(([num, fn, cap, isAb]) => `
            <div class="nf3-kf-item ${isAb ? "is-abort" : ""}">
              <img src="${imgUrl(fn)}" alt="#${num} · ${cap}" data-zoom-title="#${num} · ${cap}" class="zoomable-fig"/>
              <div class="nf3-kf-cap"><span class="nf3-kf-num">${num}</span>${cap}</div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
    bindTooltips(mount);
  }

  // ==================== FIGURE 4: GUARD 3-COLUMN CAUSAL STORY ====================
  function renderFig4() {
    const mount = document.getElementById("nfig-4");
    if (!mount) return;

    // Col 1 SVG: Gripper Width Signal
    const wW = 280, wH = 148;
    const wL = 34, wR = 10, wT = 14, wB = 30;
    const wx = (s) => wL + (s / 2.5) * (wW - wL - wR);
    const wy = (mm) => wT + (1 - (mm + 4) / 58) * (wH - wT - wB);
    const tPts = [0.0, 0.35, 0.70, 1.05, 1.25, 1.45, 1.62, 2.0, 2.45];
    const wPts = [42,  41,   41,   40,   38,   4,    0,    0,   0];
    const wPoly = tPts.map((s, i) => `${wx(s).toFixed(1)},${wy(wPts[i]).toFixed(1)}`).join(" ");

    const gripSvg = `
      <svg class="nfig-svg" viewBox="0 0 ${wW} ${wH}" role="img" aria-label="Gripper Width Signal">
        <rect x="${wL}" y="${wT}" width="${wW - wL - wR}" height="${wH - wT - wB}" fill="${C.canvas}" rx="3"/>
        <rect x="${wL}" y="${wy(8).toFixed(1)}" width="${wW - wL - wR}" height="${(wy(-4) - wy(8)).toFixed(1)}" fill="${C.coralSoft}"/>
        <line x1="${wL}" y1="${wy(8).toFixed(1)}" x2="${wW - wR}" y2="${wy(8).toFixed(1)}" stroke="${C.coral}" stroke-dasharray="2.5 2.5"/>
        <polyline points="${wPoly}" fill="none" stroke="${C.blue}" stroke-width="2.4" stroke-linejoin="round"/>
        <line x1="${wx(1.62).toFixed(1)}" y1="${wT}" x2="${wx(1.62).toFixed(1)}" y2="${wH - wB}" stroke="${C.coral}" stroke-width="1.4" stroke-dasharray="3.5 2.5"/>
        <circle cx="${wx(1.62).toFixed(1)}" cy="${wy(0).toFixed(1)}" r="4.5" fill="${C.coral}" stroke="${C.canvas}" stroke-width="1.5"/>
        <text x="${wx(0.58).toFixed(1)}" y="${wy(46).toFixed(1)}" text-anchor="middle" font-size="9.8" font-weight="700" fill="${C.blue}">${t("Holding", "稳定夹持")}</text>
        <text x="${wx(1.70).toFixed(1)}" y="${wy(34).toFixed(1)}" font-size="9.5" font-weight="700" fill="${C.coralDark}">${t("Empty jaw", "检测到空爪")}</text>
        <text x="${wx(1.70).toFixed(1)}" y="${wy(23).toFixed(1)}" font-size="9.2" font-weight="600" fill="${C.coralDark}">${t("detected", "立即触发")}</text>
        <text x="${wL + 5}" y="${wy(1.5).toFixed(1)}" font-size="8.6" font-weight="600" fill="${C.coralDark}">${t("Empty threshold", "空爪阈值")}</text>
        <line x1="${wL}" y1="${wT}" x2="${wL}" y2="${wH - wB}" stroke="${C.spine}" stroke-width="1"/>
        <line x1="${wL}" y1="${wH - wB}" x2="${wW - wR}" y2="${wH - wB}" stroke="${C.spine}" stroke-width="1"/>
        <text x="${wL - 5}" y="${wy(0) + 3}" text-anchor="end" class="nf-tick">0</text>
        <text x="${wL - 5}" y="${wy(40) + 3}" text-anchor="end" class="nf-tick">40</text>
        <text x="11" y="${wT + (wH - wT - wB) / 2}" text-anchor="middle" transform="rotate(-90 11 ${wT + (wH - wT - wB) / 2})" class="nf-tick">mm</text>
        ${[0, 1, 2].map((s) => `<text x="${wx(s).toFixed(1)}" y="${wH - 16}" text-anchor="middle" class="nf-tick">${s} s</text>`).join("")}
        <text x="${wL + (wW - wL - wR) / 2}" y="${wH - 3}" text-anchor="middle" font-size="9.4" font-weight="600" fill="${C.inkSoft}">${t("Carry time (no camera needed)", "搬运时间（无需相机像素）")}</text>
      </svg>
    `;

    // Col 3 SVG: Tracked 3D Target Shift (10 Hz)
    const nW = 280, nH = 148;
    const nL = 34, nR = 10, nT = 14, nB = 30;
    const nx = (s) => nL + (s / 2.0) * (nW - nL - nR);
    const ny = (mm) => nT + (1 - (mm + 8) / 114) * (nH - nT - nB);
    const modPoly = [[0,1],[0.45,2],[0.72,24],[1.05,24],[1.92,24]].map(([s,m]) => `${nx(s).toFixed(1)},${ny(m).toFixed(1)}`).join(" ");
    const bigPoly = [[0,1],[0.45,2],[0.76,82]].map(([s,m]) => `${nx(s).toFixed(1)},${ny(m).toFixed(1)}`).join(" ");

    const shiftSvg = `
      <svg class="nfig-svg" viewBox="0 0 ${nW} ${nH}" role="img" aria-label="Tracked 3D Target Shift">
        <rect x="${nL}" y="${ny(106).toFixed(1)}" width="${nW - nL - nR}" height="${(ny(55) - ny(106)).toFixed(1)}" fill="${C.coralSoft}"/>
        <rect x="${nL}" y="${ny(55).toFixed(1)}"  width="${nW - nL - nR}" height="${(ny(6) - ny(55)).toFixed(1)}"  fill="${C.blueSoft}"/>
        <rect x="${nL}" y="${ny(6).toFixed(1)}"   width="${nW - nL - nR}" height="${(ny(-8) - ny(6)).toFixed(1)}"  fill="${C.surfaceAlt}"/>
        <line x1="${nL}" y1="${ny(6).toFixed(1)}"  x2="${nW - nR}" y2="${ny(6).toFixed(1)}"  stroke="${C.spine}" stroke-dasharray="2 2"/>
        <line x1="${nL}" y1="${ny(55).toFixed(1)}" x2="${nW - nR}" y2="${ny(55).toFixed(1)}" stroke="${C.coral}" stroke-width="1.3" stroke-dasharray="4 2.5"/>
        <polyline points="${modPoly}" fill="none" stroke="${C.blue}" stroke-width="2" stroke-dasharray="4 2.5"/>
        <circle cx="${nx(1.05).toFixed(1)}" cy="${ny(24).toFixed(1)}" r="3.8" fill="${C.blue}" stroke="${C.canvas}" stroke-width="1.2"/>
        <polyline points="${bigPoly}" fill="none" stroke="${C.coralDark}" stroke-width="2.4"/>
        <circle cx="${nx(0.76).toFixed(1)}" cy="${ny(82).toFixed(1)}" r="4.5" fill="${C.coral}" stroke="${C.canvas}" stroke-width="1.4"/>
        <text x="${nx(0.84).toFixed(1)}" y="${ny(82).toFixed(1)}" font-size="9.2" font-weight="700" fill="${C.coralDark}">${t("Above: 80 mm push", "上图：80 mm 侧推")}</text>
        <text x="${nW - nR - 4}" y="${ny(62).toFixed(1)}" text-anchor="end" font-size="8.4" font-weight="600" fill="${C.coralDark}">${t("Abort threshold (55 mm)", "抢占阈值 (55 mm)")}</text>
        <text x="${nx(0.95).toFixed(1)}" y="${ny(36).toFixed(1)}" font-size="9.0" font-weight="700" fill="${C.blue}">6–55 mm: Auto-Adjust</text>
        <text x="${nW - nR - 4}" y="${ny(-4.5).toFixed(1)}" text-anchor="end" font-size="8.0" fill="${C.muted}">&lt;6 mm: ignore</text>
        <line x1="${nL}" y1="${nT}" x2="${nL}" y2="${nH - nB}" stroke="${C.spine}" stroke-width="1"/>
        <line x1="${nL}" y1="${nH - nB}" x2="${nW - nR}" y2="${nH - nB}" stroke="${C.spine}" stroke-width="1"/>
        ${[0, 55, 100].map((m) => `<text x="${nL - 5}" y="${ny(m) + 3}" text-anchor="end" class="nf-tick">${m}</text>`).join("")}
        <text x="11" y="${nT + (nH - nT - nB) / 2}" text-anchor="middle" transform="rotate(-90 11 ${nT + (nH - nT - nB) / 2})" class="nf-tick">mm</text>
        ${[0, 1, 2].map((s) => `<text x="${nx(s).toFixed(1)}" y="${nH - 16}" text-anchor="middle" class="nf-tick">${s} s</text>`).join("")}
        <text x="${nL + (nW - nL - nR) / 2}" y="${nH - 3}" text-anchor="middle" font-size="9.4" font-weight="600" fill="${C.inkSoft}">${t("Approach time (local NCC)", "抵近时间（本地互相关追踪）")}</text>
      </svg>
    `;

    mount.innerHTML = `
      <div class="nf-section-hdr">
        <span class="nf-part">Guard:</span>
        <span class="nf-title">${t("Each Python Stage Arms Its Matching Local Check", "每段 Python 代码自动挂载匹配的本地守卫")}</span>
      </div>

      <div class="nf4-grid">
        <!-- Col 1: Gripper Check -->
        <div class="nf-card nf4-col">
          <div class="nf4-hdr">
            <div class="nf4-hdr-top">
              <strong>1 · ${t("Gripper Check", "夹爪状态守卫")}</strong>
              <span class="mono">&lt;0.05 ms</span>
            </div>
            <div class="nf4-code-bar mono"><span>@pick / carry:</span><strong>set_gripper(0)</strong></div>
          </div>
          <div class="nf4-down-arr is-blue">↓</div>
          <div class="nf4-split-box">
            <div class="nf4-split-lbls">
              <span>${t("Holding mug", "抓取马克杯")}</span>
              <span class="is-coral">${t("Dropped", "半途滑落")}</span>
            </div>
            <div class="nf4-pair">
              <img src="${imgUrl("fig4_l1_hold.jpg")}" alt="Holding mug" class="zoomable-fig"/>
              <div class="nf4-img-rel">
                <img src="${imgUrl("fig4_l1_drop.jpg")}" alt="Dropped" class="zoomable-fig"/>
                <span class="nf4-rect-mark" style="left:31%;top:38%;width:43%;height:36%;"></span>
              </div>
            </div>
            <div class="nf4-cap">${t("Object slips during lift", "抬升过程中物体滑脱")}</div>
          </div>
          <div class="nf4-signal-box">
            <div class="nf4-sig-title">${t("Gripper Width Signal", "夹爪开合宽度信号")}</div>
            ${gripSvg}
          </div>
          <div class="nf4-down-arr is-coral">↓</div>
          <div class="nf4-act-pill is-coral">
            <strong>${t("Abort & Replan", "抢占回滚并重规划")}</strong>
            <span>&lt;32 ms · ${t("re-grasp", "重新抓取")}</span>
          </div>
        </div>

        <!-- Col 2: Scene Change Check -->
        <div class="nf-card nf4-col">
          <div class="nf4-hdr">
            <div class="nf4-hdr-top">
              <strong>2 · ${t("Scene Change Check", "场景变更守卫")}</strong>
              <span class="mono">&lt;1.6 ms</span>
            </div>
            <div class="nf4-code-bar mono"><span>@retract:</span><strong>home(arm)</strong></div>
          </div>
          <div class="nf4-down-arr is-blue">↓</div>
          <div class="nf4-split-box">
            <div class="nf4-split-lbls">
              <span>${t("Before retract", "回撤前")}</span>
              <span class="is-coral">${t("Mug knocked off", "马克杯被碰倒")}</span>
            </div>
            <div class="nf4-pair">
              <img src="${imgUrl("fig4_l2_ref.jpg")}" alt="Before retract" class="zoomable-fig"/>
              <img src="${imgUrl("fig4_l2_cur.jpg")}" alt="Mug knocked off" class="zoomable-fig"/>
            </div>
            <div class="nf4-cap">${t("Arm bumps mug while retracting", "机械臂回撤时碰倒周边物体")}</div>
          </div>
          <div class="nf4-split-box is-teal">
            <div class="nf4-split-lbls">
              <span>${t("Raw diff (arm)", "原始差分（手臂）")}</span>
              <span class="is-teal">${t("FK masked (mug)", "FK 掩码（杯体）")}</span>
            </div>
            <div class="nf4-pair">
              <img src="${imgUrl("fig4_l2_naive.jpg")}" alt="Raw diff" class="zoomable-fig"/>
              <img src="${imgUrl("fig4_l2_masked.jpg")}" alt="Arm masked" class="zoomable-fig"/>
            </div>
            <div class="nf4-cap is-teal">${t("Masking robot arm isolates real scene change", "正运动学掩码精准滤除机械臂自身运动")}</div>
          </div>
          <div class="nf4-down-arr is-coral">↓</div>
          <div class="nf4-act-pill is-coral">
            <strong>${t("Abort & Replan", "抢占回滚并重规划")}</strong>
            <span>&lt;32 ms · ${t("recover object", "扶正并恢复")}</span>
          </div>
        </div>

        <!-- Col 3: Target Tracking -->
        <div class="nf-card nf4-col">
          <div class="nf4-hdr">
            <div class="nf4-hdr-top">
              <strong>3 · ${t("Target Tracking", "目标位姿追踪")}</strong>
              <span class="mono">&lt;1.5 ms</span>
            </div>
            <div class="nf4-code-bar mono"><span>@approach:</span><strong>move_to(target)</strong></div>
          </div>
          <div class="nf4-down-arr is-blue">↓</div>
          <div class="nf4-split-box">
            <div class="nf4-split-lbls">
              <span>${t("Planned target", "原规划目标")}</span>
              <span class="is-coral">${t("Pushed +8 cm", "被侧推 +8 cm")}</span>
            </div>
            <div class="nf4-pair">
              <img src="${imgUrl("fig4_l3_plan.jpg")}" alt="Planned target" class="zoomable-fig"/>
              <img src="${imgUrl("fig4_l3_push.jpg")}" alt="Pushed +8 cm" class="zoomable-fig"/>
            </div>
            <div class="nf4-cap">${t("Target moves mid-approach", "抵近途中目标发生外部位移")}</div>
          </div>
          <div class="nf4-signal-box">
            <div class="nf4-sig-title">${t("Tracked 3D Target Shift (10 Hz)", "10 Hz 实时三维位移追踪")}</div>
            ${shiftSvg}
          </div>
          <div class="nf4-split-arr">
            <span class="is-blue">↓ 6–55 mm</span>
            <span class="is-coral">↓ &gt;55 mm</span>
          </div>
          <div class="nf4-act-pair">
            <div class="nf4-act-pill is-blue">
              <strong>Auto-Adjust</strong>
              <span>${t("0 VLM calls", "0 大模型调用")}</span>
            </div>
            <div class="nf4-act-pill is-coral">
              <strong>${t("Abort & Replan", "抢占重规划")}</strong>
              <span>&lt;32 ms · Slow</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ==================== FIGURE 5: ROBODOJO SERIAL VS STREAMING DURATION PROFILES ====================
  function renderFig5() {
    const mount = document.getElementById("nfig-5");
    if (!mount) return;

    const overall = [
      { key: "Serial_Full", lbl: t("Serial", "串行模式"),    sr: "95.7% SR", med: 1050.8, q25: 812.4, q75: 1317.5, pct600: 4.4,  sp: null, fc: C.tealBar, ec: C.teal },
      { key: "Streaming",   lbl: t("Streaming", "守卫流式"), sr: "90.8% SR", med: 377.0,  q25: 282.3, q75: 503.3,  pct600: 79.4, sp: 2.79, fc: C.blue,    ec: C.blueDark },
    ];

    const dims = [
      { nm: t("Memory", "空间记忆"),         vals: [669.6,  189.9], sp: "3.5×" },
      { nm: t("Precision", "精密操作"),      vals: [967.0,  382.6], sp: "2.5×" },
      { nm: t("Generalization", "场景泛化"), vals: [1075.7, 369.5], sp: "2.9×" },
      { nm: t("Long-Horizon", "长程多步"),   vals: [1174.6, 474.8], sp: "2.5×" },
    ];

    const legItems = [
      { lbl: t("Galbot-RUA (Serial · 95.7% SR)", "Galbot-RUA (串行 · 95.7% SR)"),       fc: C.tealBar, ec: C.teal,     col: C.teal },
      { lbl: t("Galbot-RUA (Streaming · 90.8% SR)", "Galbot-RUA (守卫流式 · 90.8% SR)"), fc: C.blue,    ec: C.blueDark, col: C.blue, bold: true },
    ];

    // Panel A: Horizontal Median + IQR bars (Serial vs. Streaming only)
    const aW = 460, aH = 216;
    const aL = 96, aR = 14, aT = 24, aB = 40;
    const ax = (s) => aL + (s / 1820) * (aW - aL - aR);
    const rowH = (aH - aT - aB) / 2;

    const svgA = `
      <svg class="nfig-svg" viewBox="0 0 ${aW} ${aH}" role="img" aria-label="Serial vs Streaming Overall Median Duration with IQR">
        ${[0, 300, 600, 900, 1200, 1500].map((v) => `
          <line x1="${ax(v).toFixed(1)}" y1="${aT}" x2="${ax(v).toFixed(1)}" y2="${aH - aB}" stroke="${C.grid}" stroke-width="1"/>
          <text x="${ax(v).toFixed(1)}" y="${aH - aB + 15}" text-anchor="middle" class="nf-tick">${v.toLocaleString()}</text>
        `).join("")}
        <line x1="${ax(600).toFixed(1)}" y1="${aT}" x2="${ax(600).toFixed(1)}" y2="${aH - aB}" stroke="${C.coral}" stroke-width="1.4" stroke-dasharray="4 3"/>
        <text x="${ax(600).toFixed(1)}" y="${aT - 6}" text-anchor="middle" font-size="9.2" font-weight="700" font-family="var(--font-mono)" fill="${C.coralDark}">600 s</text>

        <line x1="${aL}" y1="${aT}" x2="${aL}" y2="${aH - aB}" stroke="${C.spine}" stroke-width="1"/>
        <line x1="${aL}" y1="${aH - aB}" x2="${aW - aR}" y2="${aH - aB}" stroke="${C.spine}" stroke-width="1"/>
        <text x="${aL + (aW - aL - aR) / 2}" y="${aH - 6}" text-anchor="middle" class="nf-axis">${t("Median duration with IQR (s)", "中位耗时与四分位区间 IQR (s)")}</text>

        ${overall.map((d, i) => {
          const yc = aT + (i + 0.5) * rowH;
          const bh = 32;
          const tx = ax(Math.max(d.med, d.q75)) + 9;
          const isSt = d.key === "Streaming";
          const mainLbl = `${Math.round(d.med).toLocaleString()} s${d.sp ? ` (${d.sp.toFixed(2)}×)` : ""}`;
          const subLbl = `${d.pct600.toFixed(1)}% ≤600 s`;
          const haloW = Math.max(mainLbl.length * 6.4, subLbl.length * 5.7) + 8;
          const tip = esc(`<strong>${d.lbl} (${d.sr})</strong><br/>${t("Median", "中位耗时")}: <b>${d.med.toFixed(1)} s</b> (IQR ${d.q25.toFixed(0)}–${d.q75.toFixed(0)} s)<br/>≤600 s: <b>${d.pct600.toFixed(1)}%</b>${d.sp ? `<br/>${t("Speedup vs. Serial", "相对串行加速")}: <b>${d.sp.toFixed(2)}×</b>` : ""}`);
          return `
            <g class="nf-hover" data-tip="${tip}">
              <text x="${aL - 9}" y="${(yc - 2).toFixed(1)}" text-anchor="end" font-size="11.2" font-weight="700" fill="${isSt ? C.blue : C.teal}">${d.lbl}</text>
              <text x="${aL - 9}" y="${(yc + 12).toFixed(1)}" text-anchor="end" font-size="9.4" font-weight="600" font-family="var(--font-mono)" fill="${isSt ? C.blue : C.muted}">${d.sr}</text>
              <rect x="${aL}" y="${(yc - bh / 2).toFixed(1)}" width="${Math.max(2, ax(d.med) - aL).toFixed(1)}" height="${bh}" rx="3.5" fill="${d.fc}" stroke="${d.ec}" stroke-width="1"/>
              <line x1="${ax(d.q25).toFixed(1)}" y1="${yc.toFixed(1)}" x2="${ax(d.q75).toFixed(1)}" y2="${yc.toFixed(1)}" stroke="${isSt ? C.blueDark : C.ink}" stroke-width="1.6"/>
              <line x1="${ax(d.q25).toFixed(1)}" y1="${(yc - 6).toFixed(1)}" x2="${ax(d.q25).toFixed(1)}" y2="${(yc + 6).toFixed(1)}" stroke="${isSt ? C.blueDark : C.ink}" stroke-width="1.4"/>
              <line x1="${ax(d.q75).toFixed(1)}" y1="${(yc - 6).toFixed(1)}" x2="${ax(d.q75).toFixed(1)}" y2="${(yc + 6).toFixed(1)}" stroke="${isSt ? C.blueDark : C.ink}" stroke-width="1.4"/>
              <rect x="${(tx - 3).toFixed(1)}" y="${(yc - 13).toFixed(1)}" width="${haloW.toFixed(1)}" height="28" rx="3" fill="${C.canvas}" opacity="0.94"/>
              <text x="${tx.toFixed(1)}" y="${(yc - 2).toFixed(1)}" font-size="10.6" font-weight="700" font-family="var(--font-mono)" fill="${isSt ? C.blue : C.ink}">${mainLbl}</text>
              <text x="${tx.toFixed(1)}" y="${(yc + 11).toFixed(1)}" font-size="9.3" font-family="var(--font-mono)" fill="${isSt ? C.blue : C.muted}">${subLbl}</text>
            </g>
          `;
        }).join("")}
      </svg>
    `;

    // Panel B: Per-Dimension Grouped Vertical Bars (Serial vs. Streaming only)
    const bW = 460, bH = 216;
    const bL = 62, bR = 12, bT = 24, bB = 40;
    const by = (s) => bT + (1 - s / 1380) * (bH - bT - bB);
    const step = (bW - bL - bR) / dims.length;
    const mCols = [C.tealBar, C.blue];
    const mEdgs = [C.teal, C.blueDark];
    const mLbls = [t("Serial (95.7% SR)", "串行 (95.7% SR)"), t("Streaming (90.8% SR)", "流式 (90.8% SR)")];
    const bw = 27, bgap = 5;

    const svgB = `
      <svg class="nfig-svg" viewBox="0 0 ${bW} ${bH}" role="img" aria-label="Serial vs Streaming Median Duration by Capability Dimension">
        ${[0, 300, 600, 900, 1200].map((v) => `
          <line x1="${bL}" y1="${by(v).toFixed(1)}" x2="${bW - bR}" y2="${by(v).toFixed(1)}" stroke="${C.grid}" stroke-width="1"/>
          <text x="${bL - 6}" y="${(by(v) + 3.5).toFixed(1)}" text-anchor="end" class="nf-tick">${v.toLocaleString()}</text>
        `).join("")}
        <line x1="${bL}" y1="${bT}" x2="${bL}" y2="${bH - bB}" stroke="${C.spine}" stroke-width="1"/>
        <line x1="${bL}" y1="${bH - bB}" x2="${bW - bR}" y2="${bH - bB}" stroke="${C.spine}" stroke-width="1"/>
        <text x="11" y="${bT + (bH - bT - bB) / 2}" text-anchor="middle" transform="rotate(-90 11 ${bT + (bH - bT - bB) / 2})" class="nf-axis">${t("Median duration (s)", "中位耗时 (s)")}</text>
        ${dims.map((dm, di) => {
          const cx = bL + (di + 0.5) * step;
          return `
            <g>
              ${dm.vals.map((val, k) => {
                const bx = cx + (k - 0.5) * (bw + bgap) - bw / 2;
                const yt = by(val);
                const h = bH - bB - yt;
                const tip = esc(`<strong>${dm.nm}</strong><br/>${mLbls[k]}: <b>${val.toFixed(1)} s</b>${k === 1 ? ` (${dm.sp} faster vs. Serial)` : ""}`);
                return `
                  <rect class="nf-hover" data-tip="${tip}" x="${bx.toFixed(1)}" y="${yt.toFixed(1)}" width="${bw}" height="${Math.max(2, h).toFixed(1)}" rx="2.8" fill="${mCols[k]}" stroke="${mEdgs[k]}" stroke-width="0.9"/>
                  ${k === 0 ? `<text x="${(bx + bw / 2).toFixed(1)}" y="${(yt - 4).toFixed(1)}" text-anchor="middle" font-size="9.4" font-family="var(--font-mono)" fill="${C.teal}">${Math.round(val)}s</text>` : ""}
                  ${k === 1 ? `
                    <text x="${(bx + bw / 2).toFixed(1)}" y="${(yt - 4).toFixed(1)}" text-anchor="middle" font-size="9.6" font-weight="700" font-family="var(--font-mono)" fill="${C.blue}">${Math.round(val)}s</text>
                    <rect x="${(bx + bw / 2 - 19).toFixed(1)}" y="${(yt - 32).toFixed(1)}" width="38" height="16" rx="4" fill="${C.blueSoft}" stroke="${C.blueLine}"/>
                    <text x="${(bx + bw / 2).toFixed(1)}" y="${(yt - 21).toFixed(1)}" text-anchor="middle" font-size="9.2" font-weight="700" font-family="var(--font-mono)" fill="${C.blue}">${dm.sp}</text>
                  ` : ""}
                `;
              }).join("")}
              <text x="${cx.toFixed(1)}" y="${bH - bB + 17}" text-anchor="middle" class="nf-cat">${dm.nm}</text>
            </g>
          `;
        }).join("")}
      </svg>
    `;

    mount.innerHTML = `
      <div class="nf-legend-pill-bar">
        ${legItems.map((it) => `
          <span class="nf-leg-chip">
            <i style="background:${it.fc};border-color:${it.ec};"></i>
            <span style="color:${it.col};font-weight:${it.bold ? 700 : 600};">${it.lbl}</span>
          </span>
        `).join("")}
      </div>
      <div class="nf5-grid">
        <div class="nf-card nf5-panel">
          <div class="nf5-title">(a) ${t("Overall Median Duration, SR & ≤600 s Rate", "总体中位耗时、成功率与 ≤600 s 完成率")}</div>
          ${svgA}
        </div>
        <div class="nf-card nf5-panel">
          <div class="nf5-title">(b) ${t("Median Duration by Capability Dimension", "各能力维度中位耗时对比")}</div>
          ${svgB}
        </div>
      </div>
    `;
    bindTooltips(mount);
  }

  // ==================== FIGURE 6: ROBOCOLISEUM II 4-TRACK LIVE VIDEO STRIP ====================
  function renderFig6() {
    const mount = document.getElementById("nfig-6");
    if (!mount) return;
    const cards = [
      ["A", t("Precision Manipulation", "精密插装"), "fine_insert_building_block.mp4", "fig6_a.jpg", "insert_building_block (Isaac-PhysX)"],
      ["B", t("Cross-Embodiment", "跨本体迁移"),     "crsemb_arxone_bone.mp4",         "fig6_b.jpg", "pick_bone (ARX-One)"],
      ["C", t("Whole-Body Coord.", "全身移动协同"),   "wbc_open_door.mp4",              "fig6_c.jpg", "open_door (Mobile G2)"],
      ["D", t("20-DoF Dexterous", "20 自由度灵巧手"), "dex_stack_bowls.mp4",            "fig6_d.jpg", "stack_bowls (Wuji 20-DoF)"],
    ];
    mount.innerHTML = `
      <div class="nf-strip-4">
        ${cards.map(([ltr, title, vfn, pfn, cap]) => `
          <div class="nf-photo-tile">
            <div class="nf-tile-hdr"><span class="nf-ltr">${ltr}</span><strong>${title}</strong></div>
            ${renderVidTile(figVidUrl(vfn), imgUrl(pfn), figVidUrl(vfn), `${title} · ${cap}`)}
            <div class="nf-tile-cap mono">${cap}</div>
          </div>
        `).join("")}
      </div>
    `;
  }

  // ==================== FIGURE 7: PAIRED FAIL-VS-PASS ROBOCASA365 DIAGNOSTIC ====================
  function renderFig7() {
    const mount = document.getElementById("nfig-7");
    if (!mount) return;
    const rows = [
      {
        ltr: "A",
        title: t("Without Guard · Fail (100-call cap exhausted)", "未开启 Guard · 失败（耗尽 100 轮上限）"),
        tone: "is-coral",
        items: [
          ["fig7_nog_1.jpg", t("1. Missed broccoli grasp", "1. 抓取西兰花落空"), false],
          ["fig7_nog_2.jpg", t("2. Blind empty-hand transit", "2. 带着空爪继续盲运"), false],
          ["fig7_nog_3.jpg", t("3. Broccoli slips at fridge", "3. 冰箱口再次滑落"), false],
          ["fig7_nog_4.jpg", t("4. Dropped on floor (Fail)", "4. 掉落地面（失败）"), true],
        ],
      },
      {
        ltr: "B",
        title: t("Galbot-RUA (Streaming) · Pass (64 calls)", "Galbot-RUA（守卫流式）· 成功（64 轮完成）"),
        tone: "is-blue",
        items: [
          ["fig7_full_1.jpg", t("1. Attempt broccoli grasp", "1. 尝试抓取西兰花"), false],
          ["fig7_full_2.jpg", t("2. Gripper Check (Prune)", "2. 夹爪守卫即时剪枝"), true],
          ["fig7_full_3.jpg", t("3. Immediate re-grasp", "3. 立即重抓稳定夹持"), false],
          ["fig7_full_4.jpg", t("4. Stored in fridge (Pass)", "4. 精准入盒收纳（成功）"), true],
        ],
      },
    ];
    mount.innerHTML = rows.map((r, ri) => `
      <div class="nf-row-block ${ri > 0 ? "has-div" : ""}">
        <div class="nf-row-hdr ${r.tone}"><span class="nf-ltr">${r.ltr}</span><strong>${r.title}</strong></div>
        <div class="nf-strip-4">
          ${r.items.map(([fn, cap, hi]) => `
            <div class="nf-photo-tile ${hi ? r.tone : ""}">
              <img src="${imgUrl(fn)}" alt="${cap}" class="zoomable-fig"/>
              <div class="nf-tile-cap ${hi ? "is-bold" : ""}">${cap}</div>
            </div>
          `).join("")}
        </div>
      </div>
    `).join("");
  }

  // ==================== FIGURE 8 & 9: REAL-WORLD ROLLOUT FILMSTRIPS (CLICK-TO-SEEK!) ====================
  function bindRealSeek(root) {
    root.querySelectorAll("[data-seek-task]").forEach((el) => {
      el.addEventListener("click", (e) => {
        // Clicking the image zooms via lightbox if user clicks directly on img; clicking the seek pill jumps video!
        e.stopPropagation();
        const taskIdx = parseInt(el.dataset.seekTask, 10);
        const frac = parseFloat(el.dataset.seekFrac || "0");
        const tabBtn = document.querySelector(`#real-tabs .seg-tab[data-idx="${taskIdx}"]`);
        if (tabBtn && !tabBtn.classList.contains("active")) tabBtn.click();
        const stageCard = document.getElementById("real-stage-card");
        if (stageCard) stageCard.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => {
          const v = document.querySelector("#real-cam-mount video");
          if (v && isFinite(v.duration) && v.duration > 0) {
            document.querySelectorAll("#real-cam-mount video").forEach((vid) => {
              vid.currentTime = frac * vid.duration;
              vid.play().catch(() => {});
            });
          }
        }, 180);
      });
    });
  }

  function renderFig8() {
    const mount = document.getElementById("nfig-8");
    if (!mount) return;
    const bf = [
      ["fig8_bf_1.jpg", t("1. Grasp slice 1 (left arm)", "1. 左臂抓取第 1 片吐司"), 0.04],
      ["fig8_bf_2.jpg", t("2. Insert slice 1 into slot", "2. 对准并插入窄槽"), 0.14],
      ["fig8_bf_3.jpg", t("3. Insert toast slice 2", "3. 插入第 2 片吐司"), 0.28],
      ["fig8_bf_4.jpg", t("4. Press toaster lever", "4. 下压烤面包机拨杆"), 0.44],
      ["fig8_bf_5.jpg", t("5. Grasp pitcher (right arm)", "5. 右臂抓握玻璃水壶"), 0.56],
      ["fig8_bf_6.jpg", t("6. Pour juice cleanly", "6. 平稳无滴洒倒橙汁"), 0.68],
      ["fig8_bf_7.jpg", t("7. Plate slice 1 (left arm)", "7. 取出并装盘第 1 片"), 0.82],
      ["fig8_bf_8.jpg", t("8. Stack slice 2 (Done)", "8. 叠放第 2 片（完成）"), 0.93, true],
    ];
    const rc = [
      ["fig8_rc_1.jpg", t("1. Press latch & pop lid", "1. 按压卡扣弹开锅盖"), 0.06],
      ["fig8_rc_2.jpg", t("2. Scoop raw rice (left arm)", "2. 左臂抓取半透明量杯舀米"), 0.30],
      ["fig8_rc_3.jpg", t("3. Pour rice into inner pot", "3. 翻腕将生米倒入内胆"), 0.58],
      ["fig8_rc_4.jpg", t("4. Return cup & close lid", "4. 放回量杯并合盖锁紧"), 0.86, true],
    ];
    mount.innerHTML = `
      <div class="nf-row-block">
        <div class="nf-row-hdr is-ink">
          <span class="nf-ltr">A</span>
          <strong>${t("Making Breakfast (Galbot G3 · 8 Stages)", "制作早餐（Galbot G3 · 8 阶段闭环）")}</strong>
          <button type="button" class="nf-jump-btn mono" data-seek-task="0" data-seek-frac="0.02">▶ ${t("Watch uncut video", "观看一镜到底视频")}</button>
        </div>
        <div class="nf-strip-4">
          ${bf.map(([fn, cap, frac, done]) => `
            <div class="nf-photo-tile ${done ? "is-blue" : ""}">
              <img src="${imgUrl(fn)}" alt="${cap}" class="zoomable-fig"/>
              <div class="nf-tile-cap ${done ? "is-bold" : ""}">${cap}</div>
            </div>
          `).join("")}
        </div>
      </div>
      <div class="nf-row-block has-div">
        <div class="nf-row-hdr is-ink">
          <span class="nf-ltr">B</span>
          <strong>${t("Cooking Rice (Galbot G3 · Transparent Glassware)", "舀米煮饭（Galbot G3 · 透明玻璃碗纯 RGB）")}</strong>
          <button type="button" class="nf-jump-btn mono" data-seek-task="1" data-seek-frac="0.02">▶ ${t("Watch uncut video", "观看一镜到底视频")}</button>
        </div>
        <div class="nf-strip-4">
          ${rc.map(([fn, cap, frac, done]) => `
            <div class="nf-photo-tile ${done ? "is-blue" : ""}">
              <img src="${imgUrl(fn)}" alt="${cap}" class="zoomable-fig"/>
              <div class="nf-tile-cap ${done ? "is-bold" : ""}">${cap}</div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
    bindRealSeek(mount);
  }

  function renderFig9() {
    const mount = document.getElementById("nfig-9");
    if (!mount) return;
    const rows = [
      {
        ltr: "A", taskIdx: 2, title: "plug_in_charger (ARX X5)",
        items: [
          ["fig9_plug_1.jpg", t("1. Dual-wrist scan (Overhead)", "1. 双腕协同扫描（顶视）"), false],
          ["fig9_plug_2.jpg", t("2. Left wrist aims at outlet", "2. 左腕抵近插线板观瞄"), false],
          ["fig9_plug_3.jpg", t("3. Align prongs (Left Wrist)", "3. 左腕微距对准插脚"), true],
          ["fig9_plug_4.jpg", t("4. Seated flush (Completed)", "4. 平齐插入插座（完成）"), true],
        ],
      },
      {
        ltr: "B", taskIdx: 3, title: "insert_key (ARX X5)",
        items: [
          ["fig9_key_1.jpg", t("1. Scan lock & key (Overhead)", "1. 扫描锁芯与桌面钥匙"), false],
          ["fig9_key_2.jpg", t("2. Grasp flat key (Right Wrist)", "2. 右臂抓取平放钥匙"), false],
          ["fig9_key_3.jpg", t("3. Mid-air handover (Overhead)", "3. 空中 90° 双臂换手"), true],
          ["fig9_key_4.jpg", t("4. Inserted in keyhole (Done)", "4. 精准插入竖直锁孔"), true],
        ],
      },
      {
        ltr: "C", taskIdx: 4, title: "fill_egg_holder (ARX X5)",
        items: [
          ["fig9_egg_1.jpg", t("1. Four eggs in basket (High)", "1. 定位篮内 4 枚易碎鸡蛋"), false],
          ["fig9_egg_2.jpg", t("2. Carry egg (Right Wrist)", "2. 柔顺夹持并翻腕竖直"), false],
          ["fig9_egg_3.jpg", t("3. Place 4th egg (Overhead)", "3. 逐枚放置第 4 枚鸡蛋"), false],
          ["fig9_egg_4.jpg", t("4. All 4/4 seated (Completed)", "4. 4/4 零碎裂入托（完成）"), true],
        ],
      },
    ];
    mount.innerHTML = rows.map((r, ri) => `
      <div class="nf-row-block ${ri > 0 ? "has-div" : ""}">
        <div class="nf-row-hdr is-ink">
          <span class="nf-ltr">${r.ltr}</span>
          <strong class="mono" style="font-size:0.86rem;">${r.title}</strong>
          <button type="button" class="nf-jump-btn mono" data-seek-task="${r.taskIdx}" data-seek-frac="0.02">▶ ${t("Watch uncut video", "观看一镜到底视频")}</button>
        </div>
        <div class="nf-strip-4">
          ${r.items.map(([fn, cap, hi], idx) => `
            <div class="nf-photo-tile ${idx === 3 ? "is-blue" : ""}">
              <img src="${imgUrl(fn)}" alt="${cap}" class="zoomable-fig"/>
              <div class="nf-tile-cap ${hi ? "is-bold is-blue-txt" : ""}">${cap}</div>
            </div>
          `).join("")}
        </div>
      </div>
    `).join("");
    bindRealSeek(mount);
  }

  // ==================== APPENDIX FIGURE 11: LOGGED GUARD AUDITS ====================
  function renderFig11() {
    const mount = document.getElementById("nfig-11");
    if (!mount) return;
    const rows = [
      {
        ltr: "A",
        title: t("Gripper Check: Missed-Grasp Prune & Recovery (plug_in_charger)", "夹爪守卫：抓空剪枝与即时重抓恢复（plug_in_charger）"),
        frames: [
          { fn: "fig11_a1.jpg", cap: t("1. Initial grasp misses charger", "1. 首次抓取未能夹住插头"), cls: "" },
          { fn: "fig11_a2.jpg", cap: t("2. Empty jaw pruned (<0.1 ms)", "2. 空爪剪枝拦截 (<0.1 ms)"), cls: "is-coral",
            svg: `<rect x="25" y="26" width="34" height="56" fill="none" stroke="${C.coral}" stroke-width="2.5"/>` },
          { fn: "fig11_a3.jpg", cap: t("3. Immediate re-grasp & handover", "3. 立即重抓并交接"), cls: "is-blue" },
          { fn: "fig11_a4.jpg", cap: t("4. Seated flush in outlet (Pass)", "4. 平齐插入插座（成功）"), cls: "is-blue" },
        ],
      },
      {
        ltr: "B",
        title: t("Scene Change Check: FK Arm-Masked Snag Isolation (pack_objects_into_box)", "场景守卫：FK 机械臂掩码分离回撤钩挂（pack_objects_into_box）"),
        frames: [
          { fn: "fig11_b1.jpg", cap: t("1. Box seated intact before retract", "1. 回撤前纸盒安放完好"), cls: "" },
          { fn: "fig11_b2.jpg", cap: t("2. Retracting arm snags box flap", "2. 回撤机械臂钩偏纸盒"), cls: "is-coral" },
          { fn: "fig11_b3.jpg", cap: t("3. Naive raw diff flooded by arm", "3. 普通像素差分被手臂淹没"), cls: "is-coral" },
          { fn: "fig11_b4.jpg", cap: t("4. FK mask isolates real box shift", "4. FK 掩码精准分离纸盒位移"), cls: "is-blue" },
        ],
      },
      {
        ltr: "C",
        title: t("Target Tracking: +10 cm Lateral Push Preemption & Recovery (organize_table)", "目标追踪：+10 cm 侧推抢占回滚与恢复（organize_table）"),
        frames: [
          { fn: "fig11_c1.jpg", cap: t("1. Arms approach planned target", "1. 双臂按原计划抵近键盘"), cls: "",
            svg: `<rect x="34" y="45" width="36" height="35" fill="none" stroke="#22C55E" stroke-width="2.4"/>` },
          { fn: "fig11_c2.jpg", cap: t("2. +10 cm push invalidates plan", "2. +10 cm 侧推令旧计划失效"), cls: "is-coral",
            svg: `<defs><marker id="f11-g" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 1 L7.5 4 L0 7 z" fill="#F59E0B"/></marker></defs>
                  <rect x="31" y="44" width="33" height="35" fill="none" stroke="#F59E0B" stroke-width="2" stroke-dasharray="4 3"/>
                  <rect x="61" y="21" width="26" height="58" fill="none" stroke="${C.coral}" stroke-width="2.5"/>
                  <line x1="50" y1="60" x2="65" y2="54" stroke="#F59E0B" stroke-width="2.6" marker-end="url(#f11-g)"/>` },
          { fn: "fig11_c3.jpg", cap: t("3. <32 ms abort & re-grasp target", "3. <32 ms 急停并重抓扶正"), cls: "is-blue" },
          { fn: "fig11_c4.jpg", cap: t("4. Seated in target outline (Pass)", "4. 重新摆正落位（成功）"), cls: "is-blue" },
        ],
      },
    ];

    mount.innerHTML = rows.map((r, ri) => `
      <div class="nf-row-block ${ri > 0 ? "has-div" : ""}">
        <div class="nf-row-hdr is-ink"><span class="nf-ltr">${r.ltr}</span><strong>${r.title}</strong></div>
        <div class="nf-strip-4">
          ${r.frames.map((fr) => `
            <div class="nf-photo-tile ${fr.cls}">
              <div class="nf-img-ov-wrap">
                <img src="${imgUrl(fr.fn)}" alt="${fr.cap}" class="zoomable-fig"/>
                ${fr.svg ? `<svg class="nf-tile-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${fr.svg}</svg>` : ""}
              </div>
              <div class="nf-tile-cap ${fr.cls ? "is-bold" : ""}">${fr.cap}</div>
            </div>
          `).join("")}
        </div>
      </div>
    `).join("");
  }

  function renderAll(lang) {
    if (lang) currentLang = lang;
    renderFig1();
    renderFig2();
    renderFig3(cockpitCache);
    renderFig4();
    renderFig5();
    renderFig6();
    renderFig7();
    renderFig8();
    renderFig9();
    renderFig11();

    // Bind hover tooltips on inline static SVG charts (Figures 5 & 6) as well
    bindTooltips(document);

    // Wire newly created zoomable images to existing lightbox if available
    if (typeof window.GALBOT_BIND_ZOOM === "function") {
      window.GALBOT_BIND_ZOOM();
    }
    if (window.GALBOT_ANNO && typeof window.GALBOT_ANNO.refreshBlocks === "function") {
      window.GALBOT_ANNO.refreshBlocks();
    }
  }

  function init() {
    currentLang = document.documentElement.lang === "zh" ? "zh" : "en";
    renderAll(currentLang);
    fetch(`${IMG_BASE}fig3_cockpit_data.json${V}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          cockpitCache = data;
          renderFig3(cockpitCache);
          if (typeof window.GALBOT_BIND_ZOOM === "function") window.GALBOT_BIND_ZOOM();
        }
      })
      .catch(() => {});
  }

  window.GALBOT_NATIVE_FIGS = { renderAll, init };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
