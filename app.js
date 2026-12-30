/* ==========================================================================
   Galbot-RUA Technical Blog Interactive Controller (EN / 中文)
   Supports: Bilingual HTML/Text Toggle, Dual Video/Figure Lightbox,
   and Uncut Variable-Speed Real-Robot HUD (Thinking vs. Execution Timeline)
   ========================================================================== */

(function () {
  const DATA = window.BLOG_DATA;
  let lang = "en";
  let activeTaskIdx = 0;
  let realRate = 1.0;
  let syncedVideos = [];

  // HUD metadata state (prefers media/real_uncut/real_hud_meta.json, falls back to media/real/retime_meta.json)
  let hudMetaRaw = null;
  let hudMetaIsUncut = false;
  let activeHud = null;

  function fmtSec(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function lerpArr(arr, frac) {
    if (!arr || arr.length === 0) return 0;
    if (arr.length === 1) return Number(arr[0]) || 0;
    const pos = Math.min(arr.length - 1, Math.max(0, frac * (arr.length - 1)));
    const i0 = Math.floor(pos);
    const i1 = Math.min(arr.length - 1, i0 + 1);
    const a = pos - i0;
    return (Number(arr[i0]) || 0) * (1 - a) + (Number(arr[i1]) || 0) * a;
  }

  // ==================== 1. OVERVIEW VIDEO CHAPTER SEEKING ====================
  const promoVideo = document.getElementById("blog-promo-video");
  const chapPills = Array.from(document.querySelectorAll("#promo-chapters .chap-pill"));
  chapPills.forEach((btn) => {
    btn.addEventListener("click", () => {
      const t = parseFloat(btn.dataset.seek || "0");
      if (promoVideo) {
        promoVideo.currentTime = t;
        promoVideo.play().catch(() => {});
      }
      chapPills.forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  if (promoVideo) {
    promoVideo.addEventListener("timeupdate", () => {
      const cur = promoVideo.currentTime;
      let active = chapPills[0];
      for (const b of chapPills) {
        if (cur >= parseFloat(b.dataset.seek || "0") - 0.5) active = b;
      }
      chapPills.forEach((b) => b.classList.toggle("active", b === active));
    });
  }

  // ==================== 2. SCROLLSPY FOR LEFT FLOATING TOC ====================
  const tocLinks = Array.from(document.querySelectorAll("#toc-list .toc-link"));
  const sections = tocLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  function syncToc() {
    const y = window.scrollY + 150;
    let curId = sections[0] ? sections[0].id : "overview";
    for (const sec of sections) {
      if (sec.offsetTop <= y) curId = sec.id;
    }
    tocLinks.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === `#${curId}`);
    });
  }
  window.addEventListener("scroll", syncToc, { passive: true });
  syncToc();

  // ==================== 3. DUAL SIMULATION VIDEO & PAPER FIGURE LIGHTBOX ====================
  const simMount = document.getElementById("sim-grid-mount");
  const modal = document.getElementById("sim-modal");
  const modalBox = document.getElementById("modal-box");
  const modalVid = document.getElementById("modal-video");
  const modalImg = document.getElementById("modal-image");
  const modalTitle = document.getElementById("modal-title");
  const modalClose = document.getElementById("modal-close-btn");

  function openVideoModal(src, title) {
    if (!modal || !modalVid) return;
    if (modalBox) modalBox.classList.remove("is-image");
    if (modalImg) {
      modalImg.style.display = "none";
      modalImg.removeAttribute("src");
    }
    modalVid.style.display = "block";
    modalVid.src = src;
    if (modalTitle) modalTitle.textContent = title;
    modal.classList.add("open");
    modalVid.play().catch(() => {});
  }

  function openImageModal(src, title) {
    if (!modal || !modalImg) return;
    if (modalVid) {
      modalVid.pause();
      modalVid.style.display = "none";
    }
    if (modalBox) modalBox.classList.add("is-image");
    modalImg.src = src;
    modalImg.style.display = "block";
    if (modalTitle) modalTitle.textContent = title;
    modal.classList.add("open");
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("open");
    if (modalVid) modalVid.pause();
  }

  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modal) modal.addEventListener("click", closeModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && modal.classList.contains("open")) closeModal();
  });

  // Bind zoom click on all paper figures, dynamically rendered photos & inline looping videos
  function bindZoomImages() {
    document.querySelectorAll("img.zoomable-fig").forEach((img) => {
      if (img.dataset.zoomBound === "1") return;
      img.dataset.zoomBound = "1";
      img.addEventListener("click", () => {
        const tile = img.closest(".nf-photo-tile, .nf-thumb, .nf-mini-thumb, .nf2-step-tile, .nf3-kf-item");
        const tileCap = tile ? tile.querySelector(".nf-tile-cap, .nf2-step-lbl, .nf3-kf-cap, span") : null;
        const fig = img.closest("figure, .paper-fig-card, .details-body");
        const cap = fig ? fig.querySelector("figcaption strong") : null;
        const label =
          img.getAttribute("data-zoom-title") ||
          (tileCap && tileCap.textContent.trim()) ||
          img.getAttribute("alt") ||
          (cap ? cap.textContent.replace(/\|$/, "").trim() : "Figure");
        openImageModal(img.getAttribute("src"), label);
      });
    });

    document.querySelectorAll("[data-zoom-video]").forEach((el) => {
      if (el.dataset.vidZoomBound === "1") return;
      el.dataset.vidZoomBound = "1";
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        const src = el.getAttribute("data-zoom-video");
        const label = el.getAttribute("data-zoom-label") || "Rollout Video";
        if (src) openVideoModal(src, label);
      });
    });
  }
  window.GALBOT_BIND_ZOOM = bindZoomImages;
  window.GALBOT_OPEN_VIDEO = openVideoModal;
  bindZoomImages();

  function renderSimGrid() {
    if (!simMount) return;
    simMount.innerHTML = DATA.simVideos
      .map(
        (sv, idx) => `
          <div class="sim-tile" data-idx="${idx}">
            <video src="media/sim/${sv.file}" poster="media/posters/${sv.file.replace(/\.mp4$/, ".jpg")}?v=20261230g" autoplay loop muted playsinline preload="metadata"></video>
            <span class="sim-pill">${lang === "en" ? sv.labelEn : sv.labelZh}</span>
          </div>
        `
      )
      .join("");

    simMount.querySelectorAll(".sim-tile").forEach((tile) => {
      tile.addEventListener("click", () => {
        const sv = DATA.simVideos[parseInt(tile.dataset.idx, 10)];
        if (!sv) return;
        openVideoModal(`media/sim/${sv.file}`, lang === "en" ? sv.labelEn : sv.labelZh);
      });
    });
  }

  // ==================== 4. UNCUT REAL-ROBOT HUD METADATA LOADER ====================
  async function loadHudMetadata(onlyUncutRetry) {
    try {
      const res = await fetch("media/real_uncut/real_hud_meta.json?v=20261230g", { cache: "no-store" });
      if (res.ok) {
        hudMetaRaw = await res.json();
        hudMetaIsUncut = true;
        rebuildActiveHud();
        return;
      }
    } catch (_) {}

    if (onlyUncutRetry) return;

    // Fallback to media/real/retime_meta.json if real_uncut is still rendering
    try {
      const res2 = await fetch("media/real/retime_meta.json", { cache: "no-store" });
      if (res2.ok) {
        hudMetaRaw = await res2.json();
        hudMetaIsUncut = false;
        rebuildActiveHud();
      }
    } catch (_) {}
  }

  function findTaskEntry(raw, taskId) {
    if (!raw) return null;
    if (raw[taskId]) return raw[taskId];
    if (raw.tasks && raw.tasks[taskId]) return raw.tasks[taskId];
    if (raw.videos && raw.videos[taskId]) return raw.videos[taskId];
    if (raw.rollouts && raw.rollouts[taskId]) return raw.rollouts[taskId];
    if (Array.isArray(raw)) {
      return raw.find((x) => x && (x.id === taskId || x.slug === taskId || x.task === taskId || x.name === taskId)) || null;
    }
    return null;
  }

  function classifyPhaseValue(val, spd, thresh) {
    if (typeof val === "boolean") return val;
    if (typeof val === "number") return val > 0;
    if (typeof val === "string" && val.length > 0) {
      return /think|vlm|plan|infer|wait|pause|stall|cloud/i.test(val);
    }
    return spd >= thresh;
  }

  function normalizeTaskHud(taskId, videoDurFallback) {
    const entry = findTaskEntry(hudMetaRaw, taskId);
    if (!entry) return null;

    const outDur = Number(
      entry.out_duration_s ??
      entry.out_dur ??
      entry.video_dur ??
      entry.vid_dur ??
      entry.out_duration ??
      entry.duration_out ??
      entry.duration ??
      videoDurFallback ??
      20
    ) || 20;

    const samples10Hz = Array.isArray(entry.samples_10hz) && entry.samples_10hz.length > 1 ? entry.samples_10hz : null;

    const tSrc =
      entry.t_src ||
      entry.real_t ||
      entry.wall_t ||
      entry.src_t ||
      entry.real_times ||
      entry.src_times ||
      (samples10Hz ? samples10Hz.map((x) => Number(x.t_real) || 0) : null);

    const speedArr =
      (Array.isArray(entry.speedup) && entry.speedup) ||
      (Array.isArray(entry.speedups) && entry.speedups) ||
      (Array.isArray(entry.rates) && entry.rates) ||
      (Array.isArray(entry.speed) && entry.speed) ||
      (samples10Hz ? samples10Hz.map((x) => Number(x.spd) || 4) : null);

    const phaseArr =
      (Array.isArray(entry.phase) && entry.phase) ||
      (Array.isArray(entry.is_thinking) && entry.is_thinking) ||
      (Array.isArray(entry.phases) && typeof entry.phases[0] !== "object" && entry.phases) ||
      (samples10Hz ? samples10Hz.map((x) => x.phase) : null);

    const rawSegs = [
      entry.segments,
      entry.timeline,
      entry.intervals,
      entry.spans,
      Array.isArray(entry.phases) && typeof entry.phases[0] === "object" ? entry.phases : null,
    ].find(Array.isArray);

    let realTotalSec = Number(
      entry.raw_duration_s ??
      entry.real_dur ??
      entry.wall_dur ??
      entry.src_dur ??
      entry.real_duration ??
      entry.total_real_sec ??
      entry.raw_dur ??
      (tSrc && tSrc.length > 1 ? Number(tSrc[tSrc.length - 1]) - Number(tSrc[0]) : 0)
    ) || 0;

    const maxSpd = speedArr && speedArr.length ? Math.max(...speedArr.map(Number)) : 24;
    const spdThresh = maxSpd > 14 ? 12.0 : 8.8;

    let segments = [];

    if (rawSegs && rawSegs.length > 0) {
      // Determine coordinate system of rawSegs
      const hasExplicitOut = rawSegs.some(
        (s) => s.out_start != null || s.vid_start != null || s.video_start != null || s.t_out0 != null || s.out_t0 != null
      );
      const hasExplicitFrac = rawSegs.some(
        (s) => s.startFrac != null || s.frac_start != null || s.f0 != null || s.start_frac != null
      );
      const maxGenericEnd = Math.max(...rawSegs.map((s) => Number(s.end ?? s.t1 ?? 0)));

      let cumVid = 0;
      let cumReal = 0;
      const realOffset0 = Number(rawSegs[0].real_start ?? rawSegs[0].src_start ?? 0);

      const prelim = rawSegs.map((s) => {
        const rawPhase = s.is_thinking ?? s.thinking ?? s.phase ?? s.mode ?? s.state ?? s.type ?? s.kind ?? s.label;
        const spdGuess = Number(s.speedup ?? s.speed ?? s.rate ?? s.playback_rate ?? 0);
        const isThink = classifyPhaseValue(rawPhase, spdGuess || 4, spdThresh);
        const speed = spdGuess > 0 ? spdGuess : isThink ? 26.0 : 4.5;

        let v0, v1;
        if (hasExplicitFrac) {
          v0 = Number(s.startFrac ?? s.frac_start ?? s.f0 ?? s.start_frac ?? 0) * outDur;
          v1 = Number(s.endFrac ?? s.frac_end ?? s.f1 ?? s.end_frac ?? 1) * outDur;
        } else if (hasExplicitOut) {
          v0 = Number(s.out_start ?? s.vid_start ?? s.video_start ?? s.t_out0 ?? s.out_t0 ?? 0);
          v1 = Number(s.out_end ?? s.vid_end ?? s.video_end ?? s.t_out1 ?? s.out_t1 ?? outDur);
        } else if (maxGenericEnd <= 1.02 && maxGenericEnd > 0) {
          v0 = Number(s.start ?? s.t0 ?? 0) * outDur;
          v1 = Number(s.end ?? s.t1 ?? 1) * outDur;
        } else if (maxGenericEnd <= outDur * 1.35) {
          v0 = Number(s.start ?? s.t0 ?? 0);
          v1 = Number(s.end ?? s.t1 ?? outDur);
        } else {
          // start/end are real wall-clock timestamps; integrate video time via (dr / speed)
          const rSpan = Math.max(0, Number(s.end ?? s.t1 ?? 0) - Number(s.start ?? s.t0 ?? 0));
          const dv = rSpan / Math.max(0.5, speed);
          v0 = cumVid;
          v1 = cumVid + dv;
          cumVid = v1;
        }

        let r0, r1;
        if (s.real_start != null && s.real_end != null) {
          r0 = Number(s.real_start) - realOffset0;
          r1 = Number(s.real_end) - realOffset0;
          cumReal = r1;
        } else if (s.src_start != null && s.src_end != null) {
          r0 = Number(s.src_start) - realOffset0;
          r1 = Number(s.src_end) - realOffset0;
          cumReal = r1;
        } else if (tSrc && tSrc.length > 1) {
          const fStart = Math.min(1, Math.max(0, v0 / Math.max(1e-4, outDur)));
          const fEnd = Math.min(1, Math.max(0, v1 / Math.max(1e-4, outDur)));
          r0 = Math.max(0, lerpArr(tSrc, fStart) - Number(tSrc[0]));
          r1 = Math.max(0, lerpArr(tSrc, fEnd) - Number(tSrc[0]));
          cumReal = r1;
        } else if (!hasExplicitOut && !hasExplicitFrac && maxGenericEnd > outDur * 1.35) {
          const base0 = Number(rawSegs[0].start ?? rawSegs[0].t0 ?? 0);
          r0 = Number(s.start ?? s.t0 ?? 0) - base0;
          r1 = Number(s.end ?? s.t1 ?? 0) - base0;
          cumReal = r1;
        } else {
          const dr = Math.max(0, v1 - v0) * speed;
          r0 = cumReal;
          r1 = cumReal + dr;
          cumReal = r1;
        }

        return { v0, v1, r0, r1, isThink, speed };
      });

      const totalV = Math.max(1e-4, prelim[prelim.length - 1].v1 || outDur);
      if (realTotalSec <= 0) {
        realTotalSec = prelim[prelim.length - 1].r1 || outDur * 6;
      }

      segments = prelim.map((p) => ({
        f0: Math.min(1, Math.max(0, p.v0 / totalV)),
        f1: Math.min(1, Math.max(0, p.v1 / totalV)),
        r0: p.r0,
        r1: p.r1,
        isThink: p.isThink,
        speed: p.speed,
      }));
    } else if ((speedArr && speedArr.length > 1) || (phaseArr && phaseArr.length > 1)) {
      const N = (speedArr || phaseArr).length;
      const flags = new Array(N);
      for (let i = 0; i < N; i++) {
        const sp = speedArr ? Number(speedArr[i]) || 4 : 4;
        const ph = phaseArr ? phaseArr[i] : undefined;
        flags[i] = classifyPhaseValue(ph, sp, spdThresh);
      }

      // Build contiguous runs and absorb micro-blips (< 4 frames)
      const runs = [];
      let start = 0;
      for (let i = 1; i <= N; i++) {
        if (i === N || flags[i] !== flags[start]) {
          runs.push({ i0: start, i1: i, isThink: flags[start] });
          start = i;
        }
      }
      const merged = [];
      for (const r of runs) {
        if (merged.length > 0 && r.i1 - r.i0 < 4) {
          merged[merged.length - 1].i1 = r.i1;
        } else if (merged.length > 0 && merged[merged.length - 1].isThink === r.isThink) {
          merged[merged.length - 1].i1 = r.i1;
        } else {
          merged.push({ ...r });
        }
      }

      let cumR = 0;
      const t0 = tSrc && tSrc.length ? Number(tSrc[0]) : 0;
      segments = merged.map((m) => {
        let sumSpd = 0;
        for (let k = m.i0; k < m.i1; k++) {
          sumSpd += speedArr ? Number(speedArr[k]) || 4 : m.isThink ? 24 : 4;
        }
        const avgSpd = sumSpd / Math.max(1, m.i1 - m.i0);
        const f0 = m.i0 / N;
        const f1 = m.i1 / N;
        let r0 = cumR;
        let r1 = cumR + (f1 - f0) * outDur * avgSpd;
        if (tSrc && tSrc.length === N) {
          r0 = Number(tSrc[m.i0]) - t0;
          r1 = Number(tSrc[Math.min(N - 1, m.i1 - 1)]) - t0;
        }
        cumR = r1;
        return { f0, f1, r0, r1, isThink: m.isThink, speed: avgSpd };
      });

      if (realTotalSec <= 0) realTotalSec = cumR;
    }

    const stageFracs = Array.isArray(entry.stage_fracs) ? entry.stage_fracs : null;
    const normStages = Array.isArray(entry.stages)
      ? entry.stages
      : stageFracs
        ? stageFracs.map((fr) => ({ frac: Number(fr) }))
        : null;

    return {
      outDur,
      realTotalSec,
      segments,
      stages: normStages,
      atFrac(frac) {
        const f = Math.min(1, Math.max(0, frac || 0));
        let seg = segments.find((s) => f >= s.f0 && f <= s.f1) || segments[segments.length - 1] || null;
        let isThink = seg ? seg.isThink : false;
        let speed = seg ? seg.speed : 4.0;
        let realSec = f * realTotalSec;

        if (samples10Hz && samples10Hz.length > 1) {
          const idx10 = Math.min(samples10Hz.length - 1, Math.max(0, Math.round(f * (samples10Hz.length - 1))));
          const smp = samples10Hz[idx10];
          isThink = classifyPhaseValue(smp.phase, Number(smp.spd) || 4, spdThresh);
          speed = Number(smp.spd) || speed;
          realSec = Number(smp.t_real) || 0;
        } else {
          if (speedArr && speedArr.length > 1) {
            speed = lerpArr(speedArr, f);
            if (!rawSegs && !phaseArr) {
              isThink = speed >= spdThresh;
            }
          }
          if (tSrc && tSrc.length > 1) {
            realSec = Math.max(0, lerpArr(tSrc, f) - Number(tSrc[0]));
          } else if (seg) {
            const span = Math.max(1e-6, seg.f1 - seg.f0);
            realSec = seg.r0 + ((f - seg.f0) / span) * (seg.r1 - seg.r0);
          }
        }

        return {
          isThink,
          speed,
          realSec: Math.min(realTotalSec, Math.max(0, realSec)),
          realTotalSec,
        };
      },
    };
  }

  // ==================== 5. PHYSICAL ROBOT 5-TASK INTERACTIVE PLAYER ====================
  const tabsMount = document.getElementById("real-tabs");
  const stageCard = document.getElementById("real-stage-card");
  const camMount = document.getElementById("real-cam-mount");
  const infoMount = document.getElementById("real-info-mount");
  const playBtn = document.getElementById("real-play-btn");
  const scrubber = document.getElementById("real-scrubber");
  const clockEl = document.getElementById("real-clock");
  const speedBtn = document.getElementById("real-speed-btn");

  const phaseBadgeEl = document.getElementById("real-phase-badge");
  const wallClockEl = document.getElementById("real-wall-clock");
  const phaseTrackEl = document.getElementById("real-phase-track");
  const phaseSegsEl = document.getElementById("real-phase-segs");
  const phasePlayheadEl = document.getElementById("real-phase-playhead");

  function renderPhaseSegmentsBar() {
    if (!phaseSegsEl) return;
    if (!activeHud || !activeHud.segments || activeHud.segments.length === 0) {
      phaseSegsEl.innerHTML = `<span class="phase-seg is-exec" style="left:0%;width:100%;"></span>`;
      return;
    }
    phaseSegsEl.innerHTML = activeHud.segments
      .map((s) => {
        const left = (s.f0 * 100).toFixed(2);
        const width = Math.max(0.35, (s.f1 - s.f0) * 100).toFixed(2);
        return `<span class="phase-seg ${s.isThink ? "is-think" : "is-exec"}" style="left:${left}%;width:${width}%;"></span>`;
      })
      .join("");
  }

  function updateHudReadout(frac) {
    if (phasePlayheadEl) {
      phasePlayheadEl.style.left = `${(Math.min(1, Math.max(0, frac)) * 100).toFixed(2)}%`;
    }
    if (!activeHud) {
      if (phaseBadgeEl) {
        phaseBadgeEl.classList.remove("is-think");
        phaseBadgeEl.textContent = lang === "zh" ? "⚡ 物理执行 · ~4×" : "⚡ Executing · ~4×";
      }
      if (wallClockEl) {
        const master = syncedVideos[0];
        const estTotal = (master && isFinite(master.duration) ? master.duration : 20) * 8;
        wallClockEl.innerHTML = `${lang === "zh" ? "真实物理时钟" : "Real Wall-Clock"}: <b>${fmtSec(frac * estTotal)} / ${fmtSec(estTotal)}</b>`;
      }
      return;
    }

    const sample = activeHud.atFrac(frac);
    const effSpeed = sample.speed * realRate;
    const speedTxt = effSpeed >= 10 ? `${Math.round(effSpeed)}×` : `${effSpeed.toFixed(1)}×`;

    if (phaseBadgeEl) {
      phaseBadgeEl.classList.toggle("is-think", sample.isThink);
      if (sample.isThink) {
        phaseBadgeEl.textContent =
          lang === "zh" ? `🧠 云端规划 · ${speedTxt}` : `🧠 VLM Planning · ${speedTxt}`;
      } else {
        phaseBadgeEl.textContent =
          lang === "zh" ? `⚡ 物理执行 · ${speedTxt}` : `⚡ Executing · ${speedTxt}`;
      }
    }

    if (wallClockEl) {
      const prefix = lang === "zh" ? "真实物理时钟" : "Real Wall-Clock";
      wallClockEl.innerHTML = `${prefix}: <b>${fmtSec(sample.realSec)} / ${fmtSec(sample.realTotalSec)}</b>`;
    }
  }

  function rebuildActiveHud() {
    const t = DATA.realTasks[activeTaskIdx];
    const master = syncedVideos[0];
    const vidDur = master && isFinite(master.duration) && master.duration > 0 ? master.duration : 20;
    activeHud = t ? normalizeTaskHud(t.id, vidDur) : null;
    if (activeHud && activeHud.stages && infoMount) {
      const sBtns = Array.from(infoMount.querySelectorAll(".stage-btn"));
      sBtns.forEach((btn, idx) => {
        if (activeHud.stages[idx] && activeHud.stages[idx].frac != null) {
          btn.dataset.frac = String(activeHud.stages[idx].frac);
        }
      });
    }
    renderPhaseSegmentsBar();
    const curFrac = master && isFinite(master.duration) && master.duration > 0 ? master.currentTime / master.duration : 0;
    updateHudReadout(curFrac);
  }

  function renderRealTabs() {
    if (!tabsMount) return;
    tabsMount.innerHTML = DATA.realTasks
      .map(
        (t, i) => `
          <button type="button" role="tab" aria-selected="${i === activeTaskIdx}" class="seg-tab ${i === activeTaskIdx ? "active" : ""}" data-idx="${i}">
            ${t.tabLabel[lang]}
          </button>
        `
      )
      .join("");

    tabsMount.querySelectorAll(".seg-tab").forEach((b) => {
      b.addEventListener("click", () => {
        activeTaskIdx = parseInt(b.dataset.idx, 10);
        if (!hudMetaIsUncut) loadHudMetadata(true);
        renderRealTabs();
        mountRealTask(true);
      });
    });
  }

  function updatePlayLabel(paused) {
    if (!playBtn) return;
    playBtn.textContent = paused
      ? lang === "en" ? "▶ Play" : "▶ 播放"
      : lang === "en" ? "❚❚ Pause" : "❚❚ 暂停";
  }

  function seekRealToFrac(frac, autoPlay) {
    const f = Math.min(1, Math.max(0, frac));
    const master = syncedVideos[0];
    if (master && isFinite(master.duration) && master.duration > 0) {
      const target = f * master.duration;
      syncedVideos.forEach((v) => {
        v.currentTime = target;
        if (autoPlay) v.play().catch(() => {});
      });
      if (autoPlay) updatePlayLabel(false);
      updateHudReadout(f);
    }
  }

  function renderRealInfo() {
    const t = DATA.realTasks[activeTaskIdx];
    if (!t || !infoMount) return;
    if (stageCard) stageCard.classList.toggle("is-g3", t.layout === "g3");

    const promptHtml = t.prompt
      ? `
        <div class="rm-prompt-box">
          <div class="rm-prompt-kicker">${lang === "zh" ? "任务指令 (TASK PROMPT)" : "TASK PROMPT"}</div>
          <div class="rm-prompt-text">${t.prompt[lang]}</div>
        </div>
      `
      : "";

    infoMount.innerHTML = `
      <div>
        <div class="rm-platform">${t.platform[lang]}</div>
        <h3 class="rm-title">${t.title[lang]}</h3>
        ${promptHtml}
        <p class="rm-desc">${t.desc[lang]}</p>
      </div>
      <div class="stage-list" id="stage-list">
        ${t.stages
          .map((st, idx) => {
            const hudStage = activeHud && activeHud.stages && activeHud.stages[idx];
            const fracVal = hudStage && hudStage.frac != null ? hudStage.frac : st.frac;
            return `
              <button type="button" class="stage-btn ${idx === 0 ? "active" : ""}" data-frac="${fracVal}">
                <span class="stage-num">${st.num}</span>
                <span>${st[lang]}</span>
              </button>
            `;
          })
          .join("")}
      </div>
    `;

    infoMount.querySelectorAll(".stage-btn").forEach((sb) => {
      sb.addEventListener("click", () => {
        seekRealToFrac(parseFloat(sb.dataset.frac || "0"), true);
      });
    });

    if (window.GALBOT_ANNO && typeof window.GALBOT_ANNO.refreshBlocks === "function") {
      window.GALBOT_ANNO.refreshBlocks();
    }
  }

  function updateCamLabels() {
    const t = DATA.realTasks[activeTaskIdx];
    const tags = camMount.querySelectorAll(".cam-tag");
    if (t.layout === "g3") {
      if (tags[0]) tags[0].textContent = lang === "en" ? "Calibrated RGB-Only" : "标定纯 RGB 视角";
    } else {
      const names =
        lang === "en"
          ? ["Overhead RGB", "Left Wrist RGB", "Right Wrist RGB"]
          : ["顶视全局 RGB", "左腕近景 RGB", "右腕近景 RGB"];
      tags.forEach((el, idx) => {
        if (names[idx]) el.textContent = names[idx];
      });
    }
  }

  function attachVideoFallback(videoEl, fallbackUrl) {
    if (!videoEl || !fallbackUrl) return;
    videoEl.addEventListener(
      "error",
      () => {
        if (videoEl.dataset.fellBack === "1") return;
        videoEl.dataset.fellBack = "1";
        videoEl.src = fallbackUrl;
        videoEl.load();
        videoEl.playbackRate = realRate;
        videoEl.play().catch(() => {});
      },
      { once: true }
    );
  }

  function mountRealTask(remountVideos) {
    const t = DATA.realTasks[activeTaskIdx];
    rebuildActiveHud();
    renderRealInfo();

    if (!remountVideos) {
      updateCamLabels();
      const master = syncedVideos[0];
      updatePlayLabel(master ? master.paused : false);
      const curFrac =
        master && isFinite(master.duration) && master.duration > 0 ? master.currentTime / master.duration : 0;
      updateHudReadout(curFrac);
      return;
    }

    if (t.layout === "g3") {
      camMount.innerHTML = `
        <div class="cam-g3-wrap">
          <video data-cam="main" src="${t.videos.main}" poster="media/posters/${t.id}_main.jpg?v=20261230g" autoplay loop muted playsinline preload="metadata"></video>
          <span class="cam-tag"></span>
        </div>
      `;
    } else {
      camMount.innerHTML = `
        <div class="cam-arx-grid">
          <div class="cam-box">
            <video data-cam="high" src="${t.videos.high}" poster="media/posters/${t.id}_high.jpg?v=20261230g" autoplay loop muted playsinline preload="metadata"></video>
            <span class="cam-tag"></span>
          </div>
          <div class="cam-arx-side">
            <div class="cam-box">
              <video data-cam="left" src="${t.videos.left}" poster="media/posters/${t.id}_left.jpg?v=20261230g" autoplay loop muted playsinline preload="metadata"></video>
              <span class="cam-tag"></span>
            </div>
            <div class="cam-box">
              <video data-cam="right" src="${t.videos.right}" poster="media/posters/${t.id}_right.jpg?v=20261230g" autoplay loop muted playsinline preload="metadata"></video>
              <span class="cam-tag"></span>
            </div>
          </div>
        </div>
      `;
    }

    updateCamLabels();
    syncedVideos = Array.from(camMount.querySelectorAll("video"));
    syncedVideos.forEach((v) => {
      const camKey = v.dataset.cam;
      if (t.fallbackVideos && t.fallbackVideos[camKey]) {
        attachVideoFallback(v, t.fallbackVideos[camKey]);
      }
      v.playbackRate = realRate;
      v.play().catch(() => {});
    });
    updatePlayLabel(false);

    const master = syncedVideos[0];
    if (master) {
      master.addEventListener("loadedmetadata", () => {
        rebuildActiveHud();
      });

      master.addEventListener("timeupdate", () => {
        const dur = master.duration || 1;
        const cur = master.currentTime || 0;
        const frac = Math.min(1, Math.max(0, cur / dur));
        if (scrubber) scrubber.value = String(Math.round(frac * 1000));
        if (clockEl) clockEl.textContent = `${fmtSec(cur)} / ${fmtSec(dur)}`;
        updateHudReadout(frac);

        for (let i = 1; i < syncedVideos.length; i++) {
          if (Math.abs(syncedVideos[i].currentTime - cur) > 0.18) {
            syncedVideos[i].currentTime = cur;
          }
        }

        const sBtns = Array.from(infoMount.querySelectorAll(".stage-btn"));
        let activeBtn = sBtns[0];
        for (const b of sBtns) {
          if (frac >= parseFloat(b.dataset.frac || "0") - 0.03) activeBtn = b;
        }
        sBtns.forEach((b) => b.classList.toggle("active", b === activeBtn));
      });
    }
  }

  if (playBtn) {
    playBtn.addEventListener("click", () => {
      const master = syncedVideos[0];
      if (!master) return;
      if (master.paused) {
        syncedVideos.forEach((v) => v.play().catch(() => {}));
        updatePlayLabel(false);
      } else {
        syncedVideos.forEach((v) => v.pause());
        updatePlayLabel(true);
      }
    });
  }

  if (scrubber) {
    scrubber.addEventListener("input", () => {
      seekRealToFrac(parseFloat(scrubber.value) / 1000, false);
    });
  }

  if (phaseTrackEl) {
    phaseTrackEl.addEventListener("click", (e) => {
      const rect = phaseTrackEl.getBoundingClientRect();
      if (rect.width <= 0) return;
      const frac = (e.clientX - rect.left) / rect.width;
      seekRealToFrac(frac, false);
    });
  }

  if (speedBtn) {
    const rates = [1.0, 1.5, 2.0, 0.75];
    speedBtn.addEventListener("click", () => {
      const next = rates[(rates.indexOf(realRate) + 1) % rates.length];
      realRate = next;
      speedBtn.textContent = `${realRate.toFixed(realRate === 0.75 ? 2 : 1)}×`;
      syncedVideos.forEach((v) => {
        v.playbackRate = realRate;
      });
      const master = syncedVideos[0];
      const curFrac =
        master && isFinite(master.duration) && master.duration > 0 ? master.currentTime / master.duration : 0;
      updateHudReadout(curFrac);
    });
  }

  // ==================== 6. BILINGUAL EN / 中文 INSTANT SWITCH ====================
  const mdLink = document.getElementById("md-download-link");
  const langBtns = Array.from(document.querySelectorAll(".lang-btn"));

  function applyLanguage(newLang) {
    lang = newLang;
    document.documentElement.lang = lang === "zh" ? "zh" : "en";
    document.title =
      lang === "zh"
        ? "Galbot-RUA：面向串行与流式机器人智能体的分段代码执行"
        : "Galbot-RUA: Staged Code Execution for Serial & Streaming Robot-Use Agents";

    if (mdLink) {
      mdLink.setAttribute(
        "href",
        lang === "zh"
          ? "markdown/Galbot_RUA_Technical_Blog_ZH.md"
          : "markdown/Galbot_RUA_Technical_Blog_EN.md"
      );
    }

    langBtns.forEach((b) => b.classList.toggle("active", b.dataset.lang === lang));

    document.querySelectorAll("[data-en-html]").forEach((el) => {
      const val = el.getAttribute(lang === "zh" ? "data-zh-html" : "data-en-html");
      if (val !== null) el.innerHTML = val;
    });

    document.querySelectorAll("[data-en]").forEach((el) => {
      const val = el.getAttribute(lang === "zh" ? "data-zh" : "data-en");
      if (val !== null) el.textContent = val;
    });

    if (modalClose) {
      modalClose.textContent = lang === "zh" ? "✕ 关闭" : "✕ Close";
    }

    renderSimGrid();
    renderRealTabs();
    mountRealTask(false);
    if (window.GALBOT_NATIVE_FIGS && typeof window.GALBOT_NATIVE_FIGS.renderAll === "function") {
      window.GALBOT_NATIVE_FIGS.renderAll(lang);
    }
    if (window.GALBOT_ANNO && typeof window.GALBOT_ANNO.onLanguageChange === "function") {
      window.GALBOT_ANNO.onLanguageChange();
    }
  }
  window.setBlogLanguage = applyLanguage;

  langBtns.forEach((b) => {
    b.addEventListener("click", () => applyLanguage(b.dataset.lang || "en"));
  });

  // Initial Mount + HTTP-safe Clipboard Copy + Details ARIA Sync
  function copyTextSafe(txt) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(txt).catch(() => fallbackExecCopy(txt));
    }
    return fallbackExecCopy(txt);
  }

  function fallbackExecCopy(txt) {
    return new Promise((resolve, reject) => {
      const ta = document.createElement("textarea");
      ta.value = txt;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try {
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (ok) resolve();
        else reject(new Error("execCommand copy returned false"));
      } catch (err) {
        document.body.removeChild(ta);
        reject(err);
      }
    });
  }

  const copyBibBtn = document.getElementById("copy-bibtex-btn");
  const bibRawEl = document.getElementById("bibtex-raw");
  if (copyBibBtn && bibRawEl) {
    copyBibBtn.addEventListener("click", () => {
      const txt = bibRawEl.textContent.trim();
      copyTextSafe(txt).then(() => {
        copyBibBtn.textContent = lang === "zh" ? "已复制 ✓" : "Copied ✓";
        setTimeout(() => {
          copyBibBtn.textContent = lang === "zh" ? "复制" : "Copy";
        }, 1600);
      }).catch(() => {});
    });
  }

  document.querySelectorAll("details.paper-details").forEach((det) => {
    const sum = det.querySelector("summary");
    if (!sum) return;
    sum.setAttribute("aria-expanded", String(det.open));
    det.addEventListener("toggle", () => {
      sum.setAttribute("aria-expanded", String(det.open));
    });
  });

  renderSimGrid();
  renderRealTabs();
  mountRealTask(true);
  loadHudMetadata(false);

  const urlLang = new URLSearchParams(window.location.search).get("lang");
  if (urlLang === "zh") {
    applyLanguage("zh");
  }

  // ==================== 7. RIGHT-MARGIN SIDENOTE INTERACTION ====================
  function setSidenoteHighlight(id, on) {
    if (!id) return;
    const note = document.getElementById(id);
    if (note) note.classList.toggle("is-active", on);
    document.querySelectorAll(`.sn-ref[data-sn="${id}"]`).forEach((ref) => {
      ref.classList.toggle("is-active", on);
    });
  }

  document.addEventListener("mouseover", (e) => {
    const ref = e.target.closest(".sn-ref");
    if (ref) setSidenoteHighlight(ref.dataset.sn, true);
    const note = e.target.closest(".sidenote");
    if (note && note.id) setSidenoteHighlight(note.id, true);
  });

  document.addEventListener("mouseout", (e) => {
    const ref = e.target.closest(".sn-ref");
    if (ref) setSidenoteHighlight(ref.dataset.sn, false);
    const note = e.target.closest(".sidenote");
    if (note && note.id) setSidenoteHighlight(note.id, false);
  });

  document.addEventListener("click", (e) => {
    const ref = e.target.closest(".sn-ref");
    if (!ref) return;
    e.preventDefault();
    const id = ref.dataset.sn;
    const note = id ? document.getElementById(id) : null;
    if (!note) return;
    if (window.innerWidth < 1280) {
      note.classList.toggle("is-open");
    } else {
      setSidenoteHighlight(id, true);
      setTimeout(() => setSidenoteHighlight(id, false), 1400);
    }
  });
})();
