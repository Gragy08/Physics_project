"""Bai tap lon Vat ly A1 - Bai 4: Phuong trinh chuyen dong cua ten lua.

Giai doan chay nhien lieu (0 <= t <= t_burn), huong +y thang dung len tren.
Gia thiet: R = -dm/dt va v_p (van toc khi so voi ten lua) khong doi,
g khong doi, bo qua luc can, v(0) = 0.
"""
import os
import numpy as np
import sympy as sp
from scipy.integrate import solve_ivp
import matplotlib.pyplot as plt

G = 9.81  # m/s^2


def solve_rocket_symbolic():
    """Suy ra a(t), v(t), y(t) bang SymPy tu m(t) = m0 - R t va phuong trinh chuyen dong.

    Tich phan duoc thuc hien theo bien khoi luong tuc thoi s = m0 - R*tau > 0.
    Cach nay tranh nhanh logarit phuc ln(R t - m0) + i*pi ma SymPy tra ve
    khi tich phan truc tiep theo t.
    """
    t = sp.symbols("t", real=True, nonnegative=True)
    m0, R, vp, g, v0, y0 = sp.symbols("m_0 R v_p g v_0 y_0", positive=True)
    s = sp.symbols("s", positive=True)

    m_lo = m0 - R * t                                   # khoi luong tai thoi diem t
    a_expr = R * vp / (m0 - R * t) - g                  # tu m dv/dt = R v_p - m g
    # v(t) = v0 + int_0^t a dtau ; doi bien s = m0 - R tau  (dtau = -ds/R)
    v_of_s = v0 + vp * sp.log(m0 / s) - g * (m0 - s) / R
    v_expr = v_of_s.subs(s, m_lo)
    # y(t) = y0 + int_0^t v dtau = y0 + (1/R) int_{m0-Rt}^{m0} v(s) ds
    y_expr = y0 + sp.integrate(v_of_s, (s, m_lo, m0)) / R

    # Kiem tra: nhanh log duoc coi la thuc (m0 - R t > 0), dung force=True
    def is_zero(expr):
        return sp.simplify(sp.expand_log(sp.expand(expr), force=True)) == 0

    assert is_zero(sp.diff(v_expr, t) - a_expr), "dv/dt khac a(t)"
    assert is_zero(sp.diff(y_expr, t) - v_expr), "dy/dt khac v(t)"
    assert sp.simplify(v_expr.subs(t, 0) - v0) == 0, "v(0) khac v0"
    assert sp.simplify(y_expr.subs(t, 0) - y0) == 0, "y(0) khac y0"

    y_ref = (y0 + v0 * t
             + vp * (t + ((m0 - R * t) / R) * sp.log((m0 - R * t) / m0))
             - sp.Rational(1, 2) * g * t**2)
    assert is_zero(y_expr - y_ref), "y(t) khac cong thuc trong bao cao"
    return t, (m0, R, vp, g, v0, y0), a_expr, v_expr, y_expr


def get_input_float(prompt_text, default_val):
    raw = input(f"{prompt_text} [mac dinh {default_val}]: ").strip()
    return float(raw) if raw else float(default_val)


def main():
    m0_val = get_input_float("Nhap khoi luong ban dau m0 (kg)", 5000.0)
    m_fuel_val = get_input_float("Nhap khoi luong nhien lieu m_fuel (kg)", 4000.0)
    dm_dt_val = get_input_float("Nhap toc do dot nhien lieu dm/dt (kg/s, so am)", -40.0)
    vp_val = get_input_float("Nhap van toc day khi v' (m/s)", 2500.0)
    y0_val = get_input_float("Nhap vi tri ban dau y0 (m)", 0.0)
    v0_val = 0.0

    R_val = abs(dm_dt_val)
    if R_val <= 0 or m_fuel_val <= 0 or m_fuel_val >= m0_val:
        raise ValueError("Thong so khong hop le: can R > 0 va 0 < m_fuel < m0.")
    thrust, weight0 = R_val * vp_val, m0_val * G
    if thrust <= weight0:
        raise ValueError(
            f"Ten lua khong roi be phong tai t=0 (F={thrust:.1f} N <= P0={weight0:.1f} N)."
        )

    m_dry_val = m0_val - m_fuel_val
    t_burn = m_fuel_val / R_val
    t, syms, a_expr, v_expr, y_expr = solve_rocket_symbolic()
    m0_s, R_s, vp_s, g_s, v0_s, y0_s = syms
    subs_map = {m0_s: m0_val, R_s: R_val, vp_s: vp_val, g_s: G, v0_s: v0_val, y0_s: y0_val}

    print("a(t) =", a_expr)
    print("v(t) =", v_expr)
    print("y(t) =", sp.simplify(y_expr))

    a_fn = sp.lambdify(t, a_expr.subs(subs_map), "numpy")
    v_fn = sp.lambdify(t, v_expr.subs(subs_map), "numpy")
    y_fn = sp.lambdify(t, y_expr.subs(subs_map), "numpy")

    t_grid = np.linspace(0.0, t_burn, 501)
    a_vals, v_vals, y_vals = a_fn(t_grid), v_fn(t_grid), y_fn(t_grid)

    # Doi chieu so (cung phuong trinh vi phan, giai bang RK45 = Dormand-Prince 5(4))
    def ode_rhs(ti, state):
        mi = m0_val - R_val * ti
        return [state[1], R_val * vp_val / mi - G]

    sol = solve_ivp(ode_rhs, [0.0, t_burn], [y0_val, v0_val], t_eval=t_grid,
                    method="RK45", rtol=1e-11, atol=1e-13)
    err_y = np.abs(y_vals - sol.y[0])
    err_v = np.abs(v_vals - sol.y[1])

    # Trang thai luc tat dong co va giai doan bay quan tinh
    v_burn, y_burn = float(v_vals[-1]), float(y_vals[-1])
    t_coast = v_burn / G
    y_apo = y_burn + v_burn**2 / (2 * G)

    print(f"t_burn = {t_burn:.2f} s, m_dry = {m_dry_val:.1f} kg, T/W0 = {thrust / weight0:.3f}")
    print(f"a(0) = {a_vals[0]:.2f} m/s^2, a(t_burn) = {a_vals[-1]:.2f} m/s^2")
    print(f"v_burn = {v_burn:.2f} m/s, y_burn = {y_burn:.2f} m")
    print(f"Bay quan tinh: t_coast = {t_coast:.2f} s, y_max = {y_apo:.2f} m, t_max = {t_burn + t_coast:.2f} s")
    print(f"Sai so cuc dai Symbolic - RK45: |dy| = {err_y.max():.3e} m, |dv| = {err_v.max():.3e} m/s")

    os.makedirs("figures", exist_ok=True)
    os.makedirs("tables", exist_ok=True)

    # Hinh 1: a(t), v(t), y(t)
    fig, ax = plt.subplots(3, 1, figsize=(7.5, 8.0), sharex=True)
    ax[0].plot(t_grid, a_vals, linewidth=2.0)
    ax[0].set_ylabel(r"Gia toc $a(t)$ ($\mathrm{m/s^2}$)")
    ax[0].set_title("Do thi chuyen dong cua ten lua trong giai doan dot nhien lieu")
    ax[1].plot(t_grid, v_vals, linewidth=2.0, color="green")
    ax[1].set_ylabel(r"Van toc $v(t)$ (m/s)")
    ax[2].plot(t_grid, y_vals / 1000.0, linewidth=2.0, color="firebrick")
    ax[2].set_xlabel(r"Thoi gian $t$ (s)")
    ax[2].set_ylabel(r"Do cao $y(t)$ (km)")
    for a_ in ax:
        a_.grid(True, linestyle="--", alpha=0.4)
    fig.tight_layout()
    fig.savefig("figures/fig_kinematics.png", dpi=200)

    # Hinh 2: Symbolic so voi RK45 va sai so tuyet doi
    fig2, ax2 = plt.subplots(2, 1, figsize=(7.5, 6.5), sharex=True)
    ax2[0].plot(t_grid, y_vals / 1000.0, linewidth=2.0, label="Symbolic")
    ax2[0].plot(t_grid[::25], sol.y[0][::25] / 1000.0, "o", markersize=4, label="RK45")
    ax2[0].set_ylabel(r"Do cao $y(t)$ (km)")
    ax2[0].legend()
    ax2[1].semilogy(t_grid[1:], err_y[1:] + 1e-18, linewidth=1.5, color="firebrick")
    ax2[1].set_xlabel(r"Thoi gian $t$ (s)")
    ax2[1].set_ylabel(r"Sai so tuyet doi $|\Delta y|$ (m)")
    for a_ in ax2:
        a_.grid(True, linestyle="--", alpha=0.4)
    fig2.tight_layout()
    fig2.savefig("figures/fig_symbolic_vs_numerical.png", dpi=200)

    # Bang so lieu moi 10 s (ghi ra tep rieng de doi chieu, khong de len tep cu)
    rows = []
    for ti in np.arange(0.0, t_burn + 1e-9, 10.0):
        rows.append(f"    {ti:.0f} & {a_fn(ti):.2f} & {v_fn(ti):.2f} & {y_fn(ti):.1f} \\\\")
    with open("tables/tab_kinematics_data_generated.tex", "w", encoding="utf-8") as f:
        f.write("\n".join(rows) + "\n")

    plt.show()


if __name__ == "__main__":
    main()