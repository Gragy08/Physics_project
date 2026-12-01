/**
 * charts.js - Crisp HiDPI 2D scientific canvas charts synchronized with the 3D rocket.
 * Supports:
 *  1. Kinematics (a(t), v(t), y(t)) with interactive time-scrubbing cursor
 *  2. Symbolic vs RK45 overlay + log-scale absolute error |Δy|
 *  3. Parameter sensitivity sweep (R and v')
 */
(function (global) {
  "use strict";

  const PALETTE = {
    bg: "#0b192c",
    grid: "rgba(148, 163, 184, 0.14)",
    axis: "rgba(148, 163, 184, 0.45)",
    text: "#cbd5e1",
    muted: "#94a3b8",
    acc: "#38bdf8",
    vel: "#22c55e",
    pos: "#f43f5e",
    err: "#a855f7",
    cursor: "#facc15",
    burnMark: "#f59e0b",
  };

  function setupCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 20) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(rect.width * dpr);
    const h = Math.floor(rect.height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: rect.width, h: rect.height };
  }

  function niceTicks(minVal, maxVal, count = 4) {
    if (maxVal <= minVal) maxVal = minVal + 1;
    const span = maxVal - minVal;
    const rawStep = span / count;
    const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const norm = rawStep / mag;
    const step = (norm <= 1.5 ? 1 : norm <= 3 ? 2 : norm <= 7 ? 5 : 10) * mag;
    const start = Math.ceil(minVal / step) * step;
    const ticks = [];
    for (let v = start; v <= maxVal + step * 0.01; v += step) {
      ticks.push(Math.abs(v) < 1e-10 ? 0 : v);
    }
    return ticks;
  }

  function drawPanel(ctx, box, opts) {
    const { x, y, w, h } = box;
    const { xMin, xMax, yMin, yMax, title, yLabel, xLabel, isLogY } = opts;
    const padL = 54, padR = 14, padT = 22, padB = xLabel ? 30 : 14;
    const px = x + padL, py = y + padT, pw = Math.max(10, w - padL - padR), ph = Math.max(10, h - padT - padB);

    const toX = (vx) => px + ((vx - xMin) / Math.max(1e-9, xMax - xMin)) * pw;
    const toY = (vy) => {
      if (isLogY) {
        const ly = Math.log10(Math.max(1e-16, vy));
        return py + ph - ((ly - yMin) / Math.max(1e-9, yMax - yMin)) * ph;
      }
      return py + ph - ((vy - yMin) / Math.max(1e-9, yMax - yMin)) * ph;
    };

    // Plot area background
    ctx.fillStyle = "rgba(15, 29, 52, 0.72)";
    ctx.fillRect(px, py, pw, ph);

    // Grid & ticks
    ctx.font = "11px 'Segoe UI', system-ui, sans-serif";
    ctx.lineWidth = 1;

    const xTicks = niceTicks(xMin, xMax, 5);
    for (const tx of xTicks) {
      const sx = toX(tx);
      ctx.strokeStyle = PALETTE.grid;
      ctx.beginPath(); ctx.moveTo(sx, py); ctx.lineTo(sx, py + ph); ctx.stroke();
      if (xLabel) {
        ctx.fillStyle = PALETTE.muted;
        ctx.textAlign = "center";
        ctx.fillText(Number.isInteger(tx) ? String(tx) : tx.toFixed(1), sx, py + ph + 13);
      }
    }

    if (isLogY) {
      for (let exp = Math.ceil(yMin); exp <= Math.floor(yMax); exp++) {
        const sy = py + ph - ((exp - yMin) / (yMax - yMin)) * ph;
        ctx.strokeStyle = PALETTE.grid;
        ctx.beginPath(); ctx.moveTo(px, sy); ctx.lineTo(px + pw, sy); ctx.stroke();
        ctx.fillStyle = PALETTE.muted;
        ctx.textAlign = "right";
        ctx.fillText(`10^${exp}`, px - 6, sy + 4);
      }
    } else {
      const yTicks = niceTicks(yMin, yMax, 4);
      for (const ty of yTicks) {
        const sy = toY(ty);
        ctx.strokeStyle = PALETTE.grid;
        ctx.beginPath(); ctx.moveTo(px, sy); ctx.lineTo(px + pw, sy); ctx.stroke();
        ctx.fillStyle = PALETTE.muted;
        ctx.textAlign = "right";
        const lbl = Math.abs(ty) >= 1000 ? ty.toFixed(0) : Math.abs(ty) >= 10 ? ty.toFixed(0) : ty.toFixed(1);
        ctx.fillText(lbl, px - 6, sy + 4);
      }
    }

    // Border
    ctx.strokeStyle = PALETTE.axis;
    ctx.strokeRect(px, py, pw, ph);

    // Title & labels
    if (title) {
      ctx.fillStyle = PALETTE.text;
      ctx.font = "600 11.5px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(title, px + 2, py - 7);
    }
    if (yLabel) {
      ctx.save();
      ctx.translate(x + 13, py + ph / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = PALETTE.muted;
      ctx.font = "11px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(yLabel, 0, 0);
      ctx.restore();
    }
    if (xLabel) {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = "11px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(xLabel, px + pw / 2, y + h - 3);
    }

    return { px, py, pw, ph, toX, toY };
  }

  function plotSeries(ctx, geom, xs, ys, color, dashed = false, lineWidth = 2.2) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(geom.px, geom.py, geom.pw, geom.ph);
    ctx.clip();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.setLineDash(dashed ? [5, 4] : []);
    ctx.beginPath();
    for (let i = 0; i < xs.length; i++) {
      const sx = geom.toX(xs[i]);
      const sy = geom.toY(ys[i]);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawKinematicsCharts(canvas, sim, currentTime, includeCoast) {
    const sc = setupCanvas(canvas);
    if (!sc || !sim || !sim.valid) return null;
    const { ctx, w, h } = sc;
    ctx.clearRect(0, 0, w, h);

    const s = sim.mission.summary;
    const xMax = includeCoast ? s.tApogee : s.tBurn;
    const panelH = h / 3;

    const yKmBurn = Array.from(sim.burn.y, (v) => v / 1000);
    const yKmCoast = Array.from(sim.coast.y, (v) => v / 1000);

    const panels = [
      {
        title: "Gia tốc a(t) (m/s²)",
        yLabel: "a (m/s²)",
        burnY: sim.burn.a,
        coastY: sim.coast.a,
        yMin: includeCoast ? Math.min(-15, -sim.params.g * 1.4) : 0,
        yMax: s.aBurn * 1.12,
        color: PALETTE.acc,
        xLabel: null,
      },
      {
        title: "Vận tốc v(t) (m/s)",
        yLabel: "v (m/s)",
        burnY: sim.burn.v,
        coastY: sim.coast.v,
        yMin: 0,
        yMax: Math.max(s.vBurn, 10) * 1.12,
        color: PALETTE.vel,
        xLabel: null,
      },
      {
        title: "Độ cao y(t) (km)",
        yLabel: "y (km)",
        burnY: yKmBurn,
        coastY: yKmCoast,
        yMin: 0,
        yMax: (includeCoast ? s.yApogee : s.yBurn) / 1000 * 1.12,
        color: PALETTE.pos,
        xLabel: "Thời gian t (s) — Nhấn hoặc kéo trên đồ thị để tua tên lửa 3D",
      },
    ];

    let plotBounds = null;
    panels.forEach((cfg, idx) => {
      const box = { x: 0, y: idx * panelH, w, h: panelH };
      const geom = drawPanel(ctx, box, {
        xMin: 0, xMax, yMin: cfg.yMin, yMax: cfg.yMax,
        title: cfg.title, yLabel: cfg.yLabel, xLabel: cfg.xLabel,
      });
      plotBounds = { px: geom.px, pw: geom.pw, xMax };

      // Burnout vertical guide line
      if (includeCoast) {
        const bx = geom.toX(s.tBurn);
        ctx.save();
        ctx.strokeStyle = "rgba(245, 158, 11, 0.5)";
        ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.moveTo(bx, geom.py); ctx.lineTo(bx, geom.py + geom.ph); ctx.stroke();
        ctx.restore();
      }

      plotSeries(ctx, geom, sim.burn.t, cfg.burnY, cfg.color, false, 2.3);
      if (includeCoast) {
        plotSeries(ctx, geom, sim.coast.t, cfg.coastY, cfg.color, true, 1.9);
      }

      // Live synchronized cursor
      const clampedT = Math.min(xMax, Math.max(0, currentTime));
      const cx = geom.toX(clampedT);
      ctx.save();
      ctx.strokeStyle = PALETTE.cursor;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(cx, geom.py); ctx.lineTo(cx, geom.py + geom.ph); ctx.stroke();

      // Highlight current point dot
      const st = global.RocketPhysics.evaluateStateAt(sim.params, sim.mission, clampedT);
      const val = idx === 0 ? st.a : idx === 1 ? st.v : st.y / 1000;
      const cy = geom.toY(val);
      if (cy >= geom.py && cy <= geom.py + geom.ph) {
        ctx.fillStyle = PALETTE.cursor;
        ctx.beginPath(); ctx.arc(cx, cy, 4.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#0b192c";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.restore();
    });

    return plotBounds;
  }

  function drawVerificationCharts(canvas, sim) {
    const sc = setupCanvas(canvas);
    if (!sc || !sim || !sim.valid) return;
    const { ctx, w, h } = sc;
    ctx.clearRect(0, 0, w, h);

    const s = sim.mission.summary;
    const halfH = h / 2;

    // Top: Symbolic curve vs RK45 circles
    const g1 = drawPanel(ctx, { x: 0, y: 0, w, h: halfH }, {
      xMin: 0, xMax: s.tBurn, yMin: 0, yMax: (s.yBurn / 1000) * 1.12,
      title: "(a) Đối chiếu độ cao y(t): Giải tích Symbolic vs Số RK45",
      yLabel: "y (km)", xLabel: null,
    });
    const ySymKm = Array.from(sim.burn.y, (v) => v / 1000);
    plotSeries(ctx, g1, sim.burn.t, ySymKm, "#38bdf8", false, 2.5);

    // RK45 dots every 25 samples
    ctx.save();
    ctx.strokeStyle = "#fb923c";
    ctx.lineWidth = 1.8;
    for (let i = 0; i < sim.burn.t.length; i += 25) {
      const sx = g1.toX(sim.burn.t[i]);
      const sy = g1.toY(sim.rk45.y[i] / 1000);
      ctx.beginPath(); ctx.arc(sx, sy, 3.6, 0, Math.PI * 2); ctx.stroke();
    }
    // Legend
    ctx.fillStyle = "rgba(11,25,44,0.85)";
    ctx.fillRect(g1.px + 10, g1.py + 8, 175, 40);
    ctx.strokeStyle = "rgba(148,163,184,0.3)";
    ctx.strokeRect(g1.px + 10, g1.py + 8, 175, 40);
    ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(g1.px + 18, g1.py + 21); ctx.lineTo(g1.px + 40, g1.py + 21); ctx.stroke();
    ctx.fillStyle = "#e2e8f0"; ctx.font = "11px 'Segoe UI', sans-serif"; ctx.textAlign = "left";
    ctx.fillText("Giải tích (Symbolic)", g1.px + 48, g1.py + 25);
    ctx.strokeStyle = "#fb923c"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(g1.px + 29, g1.py + 37, 3.5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillText("Phương pháp số (RK45)", g1.px + 48, g1.py + 41);
    ctx.restore();

    // Bottom: Log10 error |y_sym - y_rk45|
    const errArr = Array.from(sim.rk45.errY, (e) => Math.max(e, 1e-14));
    const maxLog = Math.max(-5, Math.ceil(Math.log10(Math.max(sim.rk45.maxErrY, 1e-12))));
    const minLog = Math.min(-12, maxLog - 6);
    const g2 = drawPanel(ctx, { x: 0, y: halfH, w, h: halfH }, {
      xMin: 0, xMax: s.tBurn, yMin: minLog, yMax: maxLog,
      title: `(b) Sai số tuyệt đối |y_sym − y_RK45| (Cực đại: ${sim.rk45.maxErrY.toExponential(2)} m)`,
      yLabel: "|Δy| (m)", xLabel: "Thời gian t (s)", isLogY: true,
    });
    plotSeries(ctx, g2, sim.burn.t.slice(1), errArr.slice(1), PALETTE.err, false, 1.8);
  }

  function drawSensitivityCharts(canvas, sens) {
    const sc = setupCanvas(canvas);
    if (!sc || !sens) return;
    const { ctx, w, h } = sc;
    ctx.clearRect(0, 0, w, h);

    const halfH = h / 2;

    // Group 1: varying R (with coasting dashed)
    const maxTR = Math.max(...sens.groupR.map((c) => c.summary.tApogee), 100);
    const maxYR = Math.max(...sens.groupR.map((c) => c.summary.yApogee / 1000), 100);
    const g1 = drawPanel(ctx, { x: 0, y: 0, w, h: halfH }, {
      xMin: 0, xMax: maxTR * 1.04, yMin: 0, yMax: maxYR * 1.12,
      title: "(a) Ảnh hưởng tốc độ đốt R (nét đứt: bay quán tính, chấm tròn: tắt máy)",
      yLabel: "y (km)", xLabel: null,
    });
    sens.groupR.forEach((c, i) => {
      plotSeries(ctx, g1, c.tBurnArr, c.yBurnArr, c.color, false, 2.2);
      plotSeries(ctx, g1, c.tCoastArr, c.yCoastArr, c.color, true, 1.7);
      // Burnout dot
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.arc(g1.toX(c.summary.tBurn), g1.toY(c.summary.yBurn / 1000), 4, 0, Math.PI * 2);
      ctx.fill();
      // Legend entry
      const ly = g1.py + 14 + i * 16;
      ctx.strokeStyle = c.color; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(g1.px + 10, ly); ctx.lineTo(g1.px + 28, ly); ctx.stroke();
      ctx.fillStyle = "#e2e8f0"; ctx.font = "11px 'Segoe UI', sans-serif"; ctx.textAlign = "left";
      ctx.fillText(`${c.label} → Đỉnh ${(c.summary.yApogee / 1000).toFixed(0)} km`, g1.px + 34, ly + 4);
    });

    // Group 2: varying v' (burn phase)
    const maxTV = Math.max(...sens.groupVp.map((c) => c.summary.tBurn), 100);
    const maxYV = Math.max(...sens.groupVp.map((c) => c.summary.yBurn / 1000), 50);
    const g2 = drawPanel(ctx, { x: 0, y: halfH, w, h: halfH }, {
      xMin: 0, xMax: maxTV * 1.04, yMin: 0, yMax: maxYV * 1.14,
      title: "(b) Ảnh hưởng vận tốc phụt khí v' (R = 40 kg/s, giai đoạn đốt nhiên liệu)",
      yLabel: "y (km)", xLabel: "Thời gian t (s)",
    });
    sens.groupVp.forEach((c, i) => {
      plotSeries(ctx, g2, c.tBurnArr, c.yBurnArr, c.color, false, 2.4);
      const ly = g2.py + 14 + i * 16;
      ctx.strokeStyle = c.color; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(g2.px + 10, ly); ctx.lineTo(g2.px + 28, ly); ctx.stroke();
      ctx.fillStyle = "#e2e8f0"; ctx.font = "11px 'Segoe UI', sans-serif"; ctx.textAlign = "left";
      ctx.fillText(`${c.label} → v_burn ${(c.summary.vBurn).toFixed(0)} m/s, Đỉnh ${(c.summary.yApogee / 1000).toFixed(0)} km`, g2.px + 34, ly + 4);
    });
  }

  global.RocketCharts = {
    drawKinematicsCharts,
    drawVerificationCharts,
    drawSensitivityCharts,
  };
})(window);
