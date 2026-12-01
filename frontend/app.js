/**
 * app.js - Main UI controller binding parameters, WebGL 3D Rocket Engine,
 * synchronized 2D scientific charts, playback controls, and CSV export.
 */
(function () {
  "use strict";

  const P = window.RocketPhysics;
  const Charts = window.RocketCharts;

  const PRESETS = {
    baseline: { m0: 5000, mFuel: 4000, dmDt: -40, vp: 2500, y0: 0, v0: 0, g: 9.81 },
    fastBurn: { m0: 5000, mFuel: 4000, dmDt: -80, vp: 2500, y0: 0, v0: 0, g: 9.81 },
    highVp: { m0: 5000, mFuel: 4000, dmDt: -40, vp: 3000, y0: 0, v0: 0, g: 9.81 },
    noLiftoff: { m0: 5000, mFuel: 4000, dmDt: -15, vp: 2500, y0: 0, v0: 0, g: 9.81 },
  };

  let params = { ...PRESETS.baseline };
  let sim = null;
  let sens = null;
  let engine3d = null;

  let currentTime = 0;
  let playing = false;
  let simSpeed = 5.0;
  let includeCoast = true;
  let activeTab = "kinematics";
  let kinBounds = null;
  let lastFrame = performance.now();

  const $ = (id) => document.getElementById(id);

  // Parameter input bindings
  const FIELDS = [
    { key: "m0", range: "r_m0", num: "n_m0" },
    { key: "mFuel", range: "r_mFuel", num: "n_mFuel" },
    { key: "dmDt", range: "r_dmDt", num: "n_dmDt" },
    { key: "vp", range: "r_vp", num: "n_vp" },
    { key: "y0", range: "r_y0", num: "n_y0" },
    { key: "g", range: "r_g", num: "n_g" },
  ];

  function syncInputsFromParams() {
    FIELDS.forEach(({ key, range, num }) => {
      $(range).value = params[key];
      $(num).value = params[key];
    });
    // Keep mFuel range ceiling below m0
    $("r_mFuel").max = Math.max(500, params.m0 - 100);
  }

  function getMaxSimTime() {
    if (!sim || !sim.valid) return 100;
    const s = sim.mission.summary;
    return includeCoast ? s.tApogee : s.tBurn;
  }

  function recomputeAll(resetTime = false) {
    sim = P.runFullSimulation(params);
    sens = P.computeSensitivity(params);

    const banner = $("liftoffBanner");
    if (!sim.valid) {
      banner.className = "status-banner error";
      banner.innerHTML = `<strong>⚠ Cảnh báo vật lý:</strong> ${sim.mission.error}`;
      playing = false;
      updatePlayButton();
      renderSummaryKPIs(null);
      currentTime = 0;
    } else {
      const s = sim.mission.summary;
      banner.className = "status-banner ok";
      banner.innerHTML = `<strong>✓ Đủ điều kiện rời bệ phóng:</strong> F<sub>th</sub> = ${(s.thrust / 1000).toFixed(1)} kN &gt; P₀ = ${(s.weight0 / 1000).toFixed(2)} kN &nbsp;|&nbsp; <strong>T/W₀ = ${s.tw0.toFixed(2)}</strong>`;
      renderSummaryKPIs(s);
      if (resetTime || currentTime > getMaxSimTime()) {
        currentTime = 0;
      }
      renderFormulasAndTable();
      $("verifySummary").innerHTML =
        `<span>Max |Δy| = <strong>${sim.rk45.maxErrY.toExponential(2)} m</strong></span>` +
        `<span>Max |Δv| = <strong>${sim.rk45.maxErrV.toExponential(2)} m/s</strong></span>` +
        `<span>RK45 steps: ${sim.rk45.steps}</span>`;
    }

    $("timeSlider").max = getMaxSimTime().toFixed(2);
    updateDynamicUI();
    redrawActiveTab();
  }

  function renderSummaryKPIs(s) {
    if (!s) {
      ["kpi_tburn", "kpi_vburn", "kpi_yburn", "kpi_yapo", "kpi_gload", "kpi_glos"].forEach(
        (id) => ($(id).textContent = "—")
      );
      return;
    }
    $("kpi_tburn").textContent = `${s.tBurn.toFixed(1)} s`;
    $("kpi_vburn").textContent = `${s.vBurn.toFixed(1)} m/s`;
    $("kpi_yburn").textContent = `${(s.yBurn / 1000).toFixed(2)} km`;
    $("kpi_yapo").textContent = `${(s.yApogee / 1000).toFixed(2)} km`;
    $("kpi_gload").textContent = `${s.n0.toFixed(2)} → ${s.nBurn.toFixed(2)} g`;
    $("kpi_glos").textContent = `−${s.gravityLoss.toFixed(0)} m/s (${s.gravityLossPct.toFixed(1)}%)`;
  }

  function renderFormulasAndTable() {
    if (!sim || !sim.valid) return;
    const p = sim.params;
    const s = sim.mission.summary;
    const R = s.R;
    $("formulaBox").innerHTML = `
      <div class="ftitle">Nghiệm giải tích Symbolic (0 ≤ t ≤ ${s.tBurn.toFixed(2)} s)</div>
      <div>m(t) = ${p.m0.toFixed(0)} − ${R.toFixed(1)}·t  (kg)</div>
      <div>a(t) = ${(R * p.vp).toFixed(0)} / (${p.m0.toFixed(0)} − ${R.toFixed(1)}·t) − ${p.g.toFixed(2)}  (m/s²)</div>
      <div>v(t) = ${p.vp.toFixed(0)}·ln[${p.m0.toFixed(0)} / (${p.m0.toFixed(0)} − ${R.toFixed(1)}·t)] − ${p.g.toFixed(2)}·t  (m/s)</div>
      <div>y(t) = ${p.y0.toFixed(1)} + ${p.vp.toFixed(0)}·[t + ((${p.m0.toFixed(0)}−${R.toFixed(1)}t)/${R.toFixed(1)})·ln((${p.m0.toFixed(0)}−${R.toFixed(1)}t)/${p.m0.toFixed(0)})] − ${(0.5 * p.g).toFixed(3)}·t²  (m)</div>
    `;

    const tbody = $("kinTableBody");
    tbody.innerHTML = sim.tableRows
      .map(
        (r) => `<tr>
          <td>${r.t.toFixed(1)}</td>
          <td>${r.m.toFixed(1)}</td>
          <td>${r.a.toFixed(3)}</td>
          <td>${r.v.toFixed(2)}</td>
          <td>${r.y.toFixed(2)}</td>
        </tr>`
      )
      .join("");
  }

  function atmosphereLayer(yKm) {
    if (yKm < 0.05) return "Bệ phóng mặt đất (0 km)";
    if (yKm < 12) return "Tầng đối lưu (Troposphere: 0–12 km)";
    if (yKm < 50) return "Tầng bình lưu (Stratosphere: 12–50 km)";
    if (yKm < 85) return "Tầng trung lưu (Mesosphere: 50–85 km)";
    if (yKm < 100) return "Tầng nhiệt (Thermosphere: 85–100 km)";
    return "Ngoài đường Kármán — Không gian vũ trụ (> 100 km)";
  }

  function updateDynamicUI() {
    const st = sim && sim.valid
      ? P.evaluateStateAt(params, sim.mission, currentTime)
      : P.evaluateStateAt(params, { summary: null }, 0);

    const maxT = getMaxSimTime();
    $("timeSlider").value = Math.min(maxT, currentTime).toFixed(2);
    $("timeLabel").textContent = `t = ${currentTime.toFixed(2)} s / ${maxT.toFixed(1)} s`;

    const yKm = st.y / 1000;
    $("hud_y").textContent = yKm >= 1 ? `${yKm.toFixed(2)} km` : `${st.y.toFixed(1)} m`;
    $("hud_v").textContent = `${st.v.toFixed(1)} m/s`;
    $("hud_a").textContent = `${st.a.toFixed(2)} m/s²`;
    $("hud_m").textContent = `${st.m.toFixed(0)} kg`;
    $("hud_n").textContent = `${st.gLoad.toFixed(2)} g`;
    $("hud_t").textContent = `${st.t.toFixed(1)} s`;

    const fuelPct = params.mFuel > 0 ? Math.max(0, Math.min(100, (st.fuelRemaining / params.mFuel) * 100)) : 0;
    $("fuelPctText").textContent = `${fuelPct.toFixed(1)}% (${st.fuelRemaining.toFixed(0)} kg)`;
    $("fuelBarFill").style.width = `${fuelPct}%`;
    $("atmoBadge").textContent = atmosphereLayer(yKm);

    const pb = $("phaseBadge");
    if (st.phase === "burn") {
      pb.className = "phase-badge phase-burn";
      pb.textContent = "Đang đốt nhiên liệu (Burn)";
    } else if (st.phase === "coast") {
      pb.className = "phase-badge phase-coast";
      pb.textContent = "Bay quán tính (Coasting)";
    } else if (st.phase === "apogee") {
      pb.className = "phase-badge phase-apogee";
      pb.textContent = "Đạt đỉnh quỹ đạo (Apogee)";
    } else {
      pb.className = "phase-badge phase-pad_hold";
      pb.textContent = "Chưa rời bệ (T/W₀ ≤ 1)";
    }

    if (engine3d) {
      engine3d.setState(st, {
        m0: params.m0,
        mFuel: params.mFuel,
        mDry: params.m0 - params.mFuel,
        yBurn: sim && sim.valid ? sim.mission.summary.yBurn : 0,
        yApogee: sim && sim.valid ? sim.mission.summary.yApogee : 100000,
      });
    }
  }

  function redrawActiveTab() {
    if (!sim || !sim.valid) {
      ["kinematicsCanvas", "verifyCanvas", "sensitivityCanvas"].forEach((id) => {
        const c = $(id);
        if (c) {
          const ctx = c.getContext("2d");
          ctx.clearRect(0, 0, c.width, c.height);
        }
      });
      return;
    }
    if (activeTab === "kinematics") {
      kinBounds = Charts.drawKinematicsCharts($("kinematicsCanvas"), sim, currentTime, includeCoast);
    } else if (activeTab === "verify") {
      Charts.drawVerificationCharts($("verifyCanvas"), sim);
    } else if (activeTab === "sensitivity") {
      Charts.drawSensitivityCharts($("sensitivityCanvas"), sens);
    }
  }

  function updatePlayButton() {
    $("btnPlay").textContent = playing ? "⏸ Tạm dừng" : currentTime > 0.05 ? "▶ Tiếp tục" : "🚀 Phóng tên lửa";
  }

  function exportCSV() {
    if (!sim || !sim.valid) return;
    const lines = ["t_s,m_kg,a_m_s2,v_m_s,y_m,y_rk45_m,abs_err_y_m"];
    for (let i = 0; i < sim.burn.t.length; i++) {
      lines.push(
        [
          sim.burn.t[i].toFixed(3),
          sim.burn.m[i].toFixed(3),
          sim.burn.a[i].toFixed(5),
          sim.burn.v[i].toFixed(5),
          sim.burn.y[i].toFixed(5),
          sim.rk45.y[i].toFixed(5),
          sim.rk45.errY[i].toExponential(4),
        ].join(",")
      );
    }
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rocket_simulation_data.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function animate(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;

    if (playing && sim && sim.valid) {
      const maxT = getMaxSimTime();
      currentTime += dt * simSpeed;
      if (currentTime >= maxT) {
        currentTime = maxT;
        playing = false;
        updatePlayButton();
      }
      updateDynamicUI();
      if (activeTab === "kinematics") {
        kinBounds = Charts.drawKinematicsCharts($("kinematicsCanvas"), sim, currentTime, includeCoast);
      }
    }

    if (engine3d) {
      engine3d.render(dt);
    }
    requestAnimationFrame(animate);
  }

  function init() {
    engine3d = new window.Rocket3DEngine($("glCanvas"), $("vecOverlay"));

    // Wire sliders and numeric inputs
    FIELDS.forEach(({ key, range, num }) => {
      const onChange = (val) => {
        const parsed = parseFloat(val);
        if (!Number.isFinite(parsed)) return;
        params[key] = parsed;
        if (key === "m0" && params.mFuel >= params.m0) {
          params.mFuel = Math.max(100, params.m0 - 200);
        }
        syncInputsFromParams();
        document.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
        recomputeAll(false);
      };
      $(range).addEventListener("input", (e) => onChange(e.target.value));
      $(num).addEventListener("change", (e) => onChange(e.target.value));
    });

    // Presets
    document.querySelectorAll(".preset-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.preset;
        if (!PRESETS[key]) return;
        params = { ...PRESETS[key] };
        document.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        syncInputsFromParams();
        recomputeAll(true);
      });
    });

    // Toggles
    $("chkVectors").addEventListener("change", (e) => {
      engine3d.showVectors = e.target.checked;
    });
    $("chkCoast").addEventListener("change", (e) => {
      includeCoast = e.target.checked;
      const maxT = getMaxSimTime();
      if (currentTime > maxT) currentTime = maxT;
      $("timeSlider").max = maxT.toFixed(2);
      updateDynamicUI();
      redrawActiveTab();
    });

    // Playback
    $("btnPlay").addEventListener("click", () => {
      if (!sim || !sim.valid) return;
      if (!playing && currentTime >= getMaxSimTime() - 0.05) {
        currentTime = 0;
      }
      playing = !playing;
      updatePlayButton();
    });
    $("btnReset").addEventListener("click", () => {
      playing = false;
      currentTime = 0;
      updatePlayButton();
      updateDynamicUI();
      redrawActiveTab();
    });
    $("timeSlider").addEventListener("input", (e) => {
      playing = false;
      currentTime = parseFloat(e.target.value) || 0;
      updatePlayButton();
      updateDynamicUI();
      if (activeTab === "kinematics") {
        kinBounds = Charts.drawKinematicsCharts($("kinematicsCanvas"), sim, currentTime, includeCoast);
      }
    });

    document.querySelectorAll(".speed-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        simSpeed = parseFloat(btn.dataset.speed);
        document.querySelectorAll(".speed-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      });
    });

    // Camera modes
    document.querySelectorAll(".cam-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        engine3d.setCameraMode(btn.dataset.cam);
        document.querySelectorAll(".cam-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      });
    });

    // Analytics tabs
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTab = btn.dataset.tab;
        document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        document.querySelectorAll(".tab-pane").forEach((p) => p.classList.remove("active"));
        $(`pane-${activeTab}`).classList.add("active");
        redrawActiveTab();
      });
    });

    // Interactive scrubbing directly on the kinematics charts!
    let scrubbing = false;
    const scrubFromEvent = (e) => {
      if (!kinBounds || !sim || !sim.valid) return;
      const rect = $("kinematicsCanvas").getBoundingClientRect();
      const x = e.clientX - rect.left;
      const frac = Math.max(0, Math.min(1, (x - kinBounds.px) / kinBounds.pw));
      playing = false;
      currentTime = frac * kinBounds.xMax;
      updatePlayButton();
      updateDynamicUI();
      kinBounds = Charts.drawKinematicsCharts($("kinematicsCanvas"), sim, currentTime, includeCoast);
    };
    $("kinematicsCanvas").addEventListener("mousedown", (e) => { scrubbing = true; scrubFromEvent(e); });
    window.addEventListener("mouseup", () => { scrubbing = false; });
    window.addEventListener("mousemove", (e) => { if (scrubbing) scrubFromEvent(e); });

    $("btnExportCsv").addEventListener("click", exportCSV);

    window.addEventListener("resize", () => {
      if (engine3d) engine3d.resize();
      redrawActiveTab();
    });

    syncInputsFromParams();
    recomputeAll(true);
    requestAnimationFrame(animate);
  }

  window.addEventListener("DOMContentLoaded", init);
})();
