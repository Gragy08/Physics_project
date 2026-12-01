/**
 * physics.js - Exact physics engine ported 1:1 from scripts/rocket_simulation.py
 * and scripts/sensitivity_analysis.py (HCMUT Physics 1 - Problem 4).
 *
 * Includes:
 *  1. Closed-form analytical (Symbolic) solution for powered burn & coasting phases.
 *  2. Dormand-Prince RK45 adaptive numerical ODE solver for cross-verification.
 *  3. Parameter sensitivity sweep (R and v').
 */
(function (global) {
  "use strict";

  const DEFAULT_PARAMS = {
    m0: 5000.0,
    mFuel: 4000.0,
    dmDt: -40.0,
    vp: 2500.0,
    y0: 0.0,
    v0: 0.0,
    g: 9.81,
  };

  function validateParams(p) {
    const R = Math.abs(p.dmDt);
    const mDry = p.m0 - p.mFuel;
    if (!(p.m0 > 0)) {
      return { valid: false, canLiftoff: false, error: "Khối lượng ban đầu m₀ phải lớn hơn 0." };
    }
    if (!(p.mFuel > 0 && p.mFuel < p.m0)) {
      return {
        valid: false,
        canLiftoff: false,
        error: "Khối lượng nhiên liệu phải thỏa mãn 0 < m_fuel < m₀ (khối lượng khô m_dry > 0).",
      };
    }
    if (!(R > 0)) {
      return { valid: false, canLiftoff: false, error: "Tốc độ đốt nhiên liệu |dm/dt| phải lớn hơn 0." };
    }
    if (!(p.vp > 0)) {
      return { valid: false, canLiftoff: false, error: "Vận tốc phụt khí v' phải lớn hơn 0." };
    }
    if (!(p.g > 0)) {
      return { valid: false, canLiftoff: false, error: "Gia tốc trọng trường g phải lớn hơn 0." };
    }

    const thrust = R * p.vp;
    const weight0 = p.m0 * p.g;
    const tw0 = thrust / weight0;
    const mStar = thrust / p.g;

    if (thrust <= weight0) {
      const canLiftLater = mStar > mDry;
      const delayMsg = canLiftLater
        ? `Tên lửa chỉ bắt đầu rời bệ khi khối lượng giảm xuống m* = R·v'/g = ${mStar.toFixed(1)} kg (sau ${((p.m0 - mStar) / R).toFixed(1)} s đốt tại chỗ).`
        : `Lực đẩy (${(thrust / 1000).toFixed(2)} kN) nhỏ hơn cả trọng lượng khô (${(mDry * p.g / 1000).toFixed(2)} kN) — tên lửa KHÔNG THỂ rời bệ phóng!`;
      return {
        valid: true,
        canLiftoff: false,
        R,
        mDry,
        thrust,
        weight0,
        tw0,
        mStar,
        error: `Không thỏa điều kiện rời bệ tại t = 0: F_th = ${(thrust / 1000).toFixed(2)} kN ≤ P₀ = ${(weight0 / 1000).toFixed(2)} kN (T/W₀ = ${tw0.toFixed(3)} ≤ 1). ${delayMsg}`,
      };
    }

    return {
      valid: true,
      canLiftoff: true,
      R,
      mDry,
      thrust,
      weight0,
      tw0,
      mStar,
      error: null,
    };
  }

  /**
   * Closed-form symbolic formulas matching solve_rocket_symbolic() in rocket_simulation.py
   */
  function evalBurnAnalytical(p, t) {
    const R = Math.abs(p.dmDt);
    const m = p.m0 - R * t;
    const thrust = R * p.vp;
    const a = thrust / m - p.g;
    const v = p.v0 + p.vp * Math.log(p.m0 / m) - p.g * t;
    const y =
      p.y0 +
      p.v0 * t +
      p.vp * (t + (m / R) * Math.log(m / p.m0)) -
      0.5 * p.g * t * t;
    const gLoad = (a + p.g) / p.g; // n = F_th / (m * g)
    return {
      t,
      m,
      fuelRemaining: Math.max(0, m - (p.m0 - p.mFuel)),
      a,
      v,
      y,
      thrust,
      weight: m * p.g,
      gLoad,
      phase: "burn",
    };
  }

  function computeMissionSummary(p) {
    const check = validateParams(p);
    if (!check.valid || !check.canLiftoff) {
      return { ...check, summary: null };
    }
    const R = check.R;
    const mDry = check.mDry;
    const tBurn = p.mFuel / R;
    const start = evalBurnAnalytical(p, 0);
    const end = evalBurnAnalytical(p, tBurn);

    const vIdeal = p.vp * Math.log(p.m0 / mDry);
    const gravityLoss = p.g * tBurn;
    const vBurn = end.v;
    const yBurn = end.y;
    const tCoast = Math.max(0, vBurn / p.g);
    const tApogee = tBurn + tCoast;
    const yApogee = yBurn + (vBurn > 0 ? (vBurn * vBurn) / (2 * p.g) : 0);

    // Optional impact time if rocket descends back to y0
    const dropH = Math.max(0, yApogee - p.y0);
    const tFall = Math.sqrt((2 * dropH) / p.g);
    const tImpact = tApogee + tFall;

    return {
      ...check,
      summary: {
        R,
        mDry,
        tBurn,
        thrust: check.thrust,
        weight0: check.weight0,
        tw0: check.tw0,
        massRatio: p.m0 / mDry,
        a0: start.a,
        aBurn: end.a,
        n0: start.gLoad,
        nBurn: end.gLoad,
        vIdeal,
        gravityLoss,
        gravityLossPct: vIdeal > 0 ? (gravityLoss / vIdeal) * 100 : 0,
        vBurn,
        yBurn,
        tCoast,
        tApogee,
        yApogee,
        tImpact,
      },
    };
  }

  /**
   * Evaluate rocket state at any time t >= 0 (powered burn or coasting phase)
   */
  function evaluateStateAt(p, mission, tRaw) {
    const s = mission.summary;
    if (!s) {
      return {
        t: 0,
        m: p.m0,
        fuelRemaining: p.mFuel,
        a: 0,
        v: 0,
        y: p.y0,
        thrust: Math.abs(p.dmDt) * p.vp,
        weight: p.m0 * p.g,
        gLoad: 1.0,
        phase: "pad_hold",
      };
    }
    const t = Math.max(0, tRaw);
    if (t <= s.tBurn) {
      return evalBurnAnalytical(p, t);
    }
    const dt = t - s.tBurn;
    const v = s.vBurn - p.g * dt;
    const y = Math.max(p.y0, s.yBurn + s.vBurn * dt - 0.5 * p.g * dt * dt);
    const isApogee = Math.abs(t - s.tApogee) < 0.35;
    const phase = isApogee ? "apogee" : v >= 0 ? "coast" : "descent";
    return {
      t,
      m: s.mDry,
      fuelRemaining: 0,
      a: -p.g,
      v,
      y,
      thrust: 0,
      weight: s.mDry * p.g,
      gLoad: 0.0, // Free-fall weightlessness
      phase,
    };
  }

  /**
   * Dormand-Prince RK45 adaptive ODE solver (same algorithm as scipy.integrate.solve_ivp RK45)
   * Solves d/dt [y, v] = [v, R*v'/(m0 - R*t) - g] on [0, tBurn]
   */
  function solveRK45(p, tGrid, rtol = 1e-11, atol = 1e-13) {
    const R = Math.abs(p.dmDt);
    const thrust = R * p.vp;
    const m0 = p.m0;
    const g = p.g;

    function rhs(t, y, v) {
      return [v, thrust / (m0 - R * t) - g];
    }

    // Dormand-Prince 5(4) coefficients
    const c2 = 1 / 5, c3 = 3 / 10, c4 = 4 / 5, c5 = 8 / 9;
    const a21 = 1 / 5;
    const a31 = 3 / 40, a32 = 9 / 40;
    const a41 = 44 / 45, a42 = -56 / 15, a43 = 32 / 9;
    const a51 = 19372 / 6561, a52 = -25360 / 2187, a53 = 64448 / 6561, a54 = -212 / 729;
    const a61 = 9017 / 3168, a62 = -355 / 33, a63 = 46732 / 5247, a64 = 49 / 176, a65 = -5103 / 18656;

    const b1 = 35 / 384, b3 = 500 / 1113, b4 = 125 / 192, b5 = -2187 / 6784, b6 = 11 / 84;
    // Error coefficients e_i = b_i - b*_i
    const e1 = 71 / 57600, e3 = -71 / 16695, e4 = 71 / 1920, e5 = -17253 / 339200, e6 = 22 / 525, e7 = -1 / 40;

    // Dense output (quartic interpolation on [t, t+h]) using Shampine's formula
    // Or exact step landing / Hermite cubic-quartic interpolation. Here we land smoothly or use
    // Dopri5 dense output polynomials (matches SciPy RK45!).
    const d1 = -12715105075 / 11282082432;
    const d3 = 87487479700 / 32700410799;
    const d4 = -10690763975 / 1880347072;
    const d5 = 701980252875 / 199316789632;
    const d6 = -1453857185 / 822651844;
    const d7 = 69997945 / 29380423;

    const n = tGrid.length;
    const outY = new Float64Array(n);
    const outV = new Float64Array(n);
    outY[0] = p.y0;
    outV[0] = p.v0;

    let t = tGrid[0];
    const tEnd = tGrid[n - 1];
    let y = p.y0;
    let v = p.v0;
    let [k1y, k1v] = rhs(t, y, v);

    let h = Math.min(0.25, (tEnd - t) / 50);
    let idx = 1;
    let steps = 0;

    while (t < tEnd && idx < n && steps < 50000) {
      if (t + h > tEnd) h = tEnd - t;
      steps++;

      const [k2y, k2v] = rhs(t + c2 * h, y + h * a21 * k1y, v + h * a21 * k1v);
      const [k3y, k3v] = rhs(t + c3 * h, y + h * (a31 * k1y + a32 * k2y), v + h * (a31 * k1v + a32 * k2v));
      const [k4y, k4v] = rhs(
        t + c4 * h,
        y + h * (a41 * k1y + a42 * k2y + a43 * k3y),
        v + h * (a41 * k1v + a42 * k2v + a43 * k3v)
      );
      const [k5y, k5v] = rhs(
        t + c5 * h,
        y + h * (a51 * k1y + a52 * k2y + a53 * k3y + a54 * k4y),
        v + h * (a51 * k1v + a52 * k2v + a53 * k3v + a54 * k4v)
      );
      const [k6y, k6v] = rhs(
        t + h,
        y + h * (a61 * k1y + a62 * k2y + a63 * k3y + a64 * k4y + a65 * k5y),
        v + h * (a61 * k1v + a62 * k2v + a63 * k3v + a64 * k4v + a65 * k5v)
      );

      const yNext = y + h * (b1 * k1y + b3 * k3y + b4 * k4y + b5 * k5y + b6 * k6y);
      const vNext = v + h * (b1 * k1v + b3 * k3v + b4 * k4v + b5 * k5v + b6 * k6v);
      const [k7y, k7v] = rhs(t + h, yNext, vNext);

      const errY = Math.abs(h * (e1 * k1y + e3 * k3y + e4 * k4y + e5 * k5y + e6 * k6y + e7 * k7y));
      const errV = Math.abs(h * (e1 * k1v + e3 * k3v + e4 * k4v + e5 * k5v + e6 * k6v + e7 * k7v));

      const scY = atol + rtol * Math.max(Math.abs(y), Math.abs(yNext));
      const scV = atol + rtol * Math.max(Math.abs(v), Math.abs(vNext));
      const errNorm = Math.sqrt(0.5 * ((errY / scY) ** 2 + (errV / scV) ** 2));

      if (errNorm <= 1.0 || h <= 1e-12) {
        // Dense output coefficients for [t, t+h]
        const tNext = t + h;
        const r1y = y, r1v = v;
        const r2y = yNext - y, r2v = vNext - v;
        const r3y = h * k1y - r2y, r3v = h * k1v - r2v;
        const r4y = r2y - h * k7y - r3y, r4v = r2v - h * k7v - r3v;
        const r5y = h * (d1 * k1y + d3 * k3y + d4 * k4y + d5 * k5y + d6 * k6y + d7 * k7y);
        const r5v = h * (d1 * k1v + d3 * k3v + d4 * k4v + d5 * k5v + d6 * k6v + d7 * k7v);

        while (idx < n && tGrid[idx] <= tNext + 1e-12) {
          const theta = Math.min(1, Math.max(0, (tGrid[idx] - t) / h));
          const oneMinus = 1 - theta;
          outY[idx] = r1y + theta * (r2y + oneMinus * (r3y + theta * (r4y + oneMinus * r5y)));
          outV[idx] = r1v + theta * (r2v + oneMinus * (r3v + theta * (r4v + oneMinus * r5v)));
          idx++;
        }

        t = tNext;
        y = yNext;
        v = vNext;
        k1y = k7y;
        k1v = k7v;
      }

      const fac = errNorm === 0 ? 5.0 : Math.min(5.0, Math.max(0.2, 0.9 * Math.pow(errNorm, -0.2)));
      h *= fac;
    }

    return { y: outY, v: outV, steps };
  }

  /**
   * Generate full trajectory arrays (powered + optional coasting) + RK45 comparison
   */
  function runFullSimulation(p, numBurnPoints = 501, numCoastPoints = 250) {
    const mission = computeMissionSummary(p);
    if (!mission.valid || !mission.canLiftoff) {
      return { mission, valid: false };
    }
    const s = mission.summary;

    const tBurnGrid = new Float64Array(numBurnPoints);
    const aBurn = new Float64Array(numBurnPoints);
    const vBurn = new Float64Array(numBurnPoints);
    const yBurn = new Float64Array(numBurnPoints);
    const mBurn = new Float64Array(numBurnPoints);

    for (let i = 0; i < numBurnPoints; i++) {
      const t = (s.tBurn * i) / (numBurnPoints - 1);
      tBurnGrid[i] = t;
      const st = evalBurnAnalytical(p, t);
      aBurn[i] = st.a;
      vBurn[i] = st.v;
      yBurn[i] = st.y;
      mBurn[i] = st.m;
    }

    // RK45 cross-check on burn phase
    const rk = solveRK45(p, tBurnGrid, 1e-11, 1e-13);
    const errY = new Float64Array(numBurnPoints);
    const errV = new Float64Array(numBurnPoints);
    let maxErrY = 0;
    let maxErrV = 0;
    for (let i = 0; i < numBurnPoints; i++) {
      errY[i] = Math.abs(yBurn[i] - rk.y[i]);
      errV[i] = Math.abs(vBurn[i] - rk.v[i]);
      if (errY[i] > maxErrY) maxErrY = errY[i];
      if (errV[i] > maxErrV) maxErrV = errV[i];
    }

    // Coasting phase [tBurn, tApogee]
    const tCoastGrid = new Float64Array(numCoastPoints);
    const aCoast = new Float64Array(numCoastPoints);
    const vCoast = new Float64Array(numCoastPoints);
    const yCoast = new Float64Array(numCoastPoints);
    for (let i = 0; i < numCoastPoints; i++) {
      const dt = (s.tCoast * i) / (numCoastPoints - 1);
      tCoastGrid[i] = s.tBurn + dt;
      aCoast[i] = -p.g;
      vCoast[i] = s.vBurn - p.g * dt;
      yCoast[i] = s.yBurn + s.vBurn * dt - 0.5 * p.g * dt * dt;
    }

    // 10-second kinematics table matching tab_kinematics_data.tex
    const tableRows = [];
    const step = s.tBurn <= 30 ? 5 : s.tBurn <= 150 ? 10 : Math.ceil(s.tBurn / 12 / 5) * 5;
    for (let t = 0; t <= s.tBurn + 1e-9; t += step) {
      const clampedT = Math.min(t, s.tBurn);
      tableRows.push(evalBurnAnalytical(p, clampedT));
    }
    if (Math.abs(tableRows[tableRows.length - 1].t - s.tBurn) > 1e-6) {
      tableRows.push(evalBurnAnalytical(p, s.tBurn));
    }

    return {
      valid: true,
      params: { ...p },
      mission,
      burn: { t: tBurnGrid, a: aBurn, v: vBurn, y: yBurn, m: mBurn },
      coast: { t: tCoastGrid, a: aCoast, v: vCoast, y: yCoast },
      rk45: { y: rk.y, v: rk.v, errY, errV, maxErrY, maxErrV, steps: rk.steps },
      tableRows,
    };
  }

  /**
   * Exact sensitivity sweep matching scripts/sensitivity_analysis.py
   */
  function computeSensitivity(baseParams) {
    const m0 = baseParams.m0;
    const mFuel = baseParams.mFuel;
    const g = baseParams.g;
    const y0 = baseParams.y0;
    const v0 = baseParams.v0;

    function buildCase(R, vp, color, label) {
      const p = { m0, mFuel, dmDt: -R, vp, y0, v0, g };
      const sim = computeMissionSummary(p);
      if (!sim.canLiftoff || !sim.summary) return null;
      const s = sim.summary;
      const n1 = 120, n2 = 120;
      const tBurnArr = [], yBurnArr = [], tCoastArr = [], yCoastArr = [];
      for (let i = 0; i < n1; i++) {
        const t = (s.tBurn * i) / (n1 - 1);
        tBurnArr.push(t);
        yBurnArr.push(evalBurnAnalytical(p, t).y / 1000);
      }
      for (let i = 0; i < n2; i++) {
        const dt = (s.tCoast * i) / (n2 - 1);
        tCoastArr.push(s.tBurn + dt);
        yCoastArr.push((s.yBurn + s.vBurn * dt - 0.5 * g * dt * dt) / 1000);
      }
      return { R, vp, color, label, summary: s, tBurnArr, yBurnArr, tCoastArr, yCoastArr };
    }

    const rColors = ["#94a3b8", "#38bdf8", "#22c55e", "#f97316"];
    const groupR = [25, 40, 60, 80]
      .map((R, i) => buildCase(R, 2500, rColors[i], `R = ${R} kg/s`))
      .filter(Boolean);

    const vpColors = ["#94a3b8", "#38bdf8", "#f43f5e"];
    const groupVp = [2000, 2500, 3000]
      .map((vp, i) => buildCase(40, vp, vpColors[i], `v' = ${vp} m/s`))
      .filter(Boolean);

    return { groupR, groupVp };
  }

  global.RocketPhysics = {
    DEFAULT_PARAMS,
    validateParams,
    evalBurnAnalytical,
    computeMissionSummary,
    evaluateStateAt,
    solveRK45,
    runFullSimulation,
    computeSensitivity,
  };
})(window);
