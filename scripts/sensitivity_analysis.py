"""Khao sat do nhay: anh huong cua R va v_p den quy dao (m0, m_fuel co dinh)."""
import os
import numpy as np
import matplotlib.pyplot as plt

G, M0, MFUEL = 9.81, 5000.0, 4000.0


def metrics(R, vp):
    mdry = M0 - MFUEL
    tb = MFUEL / R
    def y(t):
        return vp * (t + ((M0 - R * t) / R) * np.log((M0 - R * t) / M0)) - 0.5 * G * t**2
    v_b = vp * np.log(M0 / mdry) - G * tb
    y_b = y(tb)
    return dict(R=R, vp=vp, tb=tb, a0=R * vp / M0 - G, ab=R * vp / mdry - G,
                vb=v_b, yb=y_b, yapo=y_b + v_b**2 / (2 * G), tapo=tb + v_b / G, yfun=y)


def trajectory(c, n=400):
    tb = c["tb"]
    t1 = np.linspace(0, tb, n)
    t2 = np.linspace(tb, c["tapo"], n)
    y2 = c["yb"] + c["vb"] * (t2 - tb) - 0.5 * G * (t2 - tb) ** 2
    return t1, c["yfun"](t1), t2, y2


def main():
    group1 = [metrics(R, 2500.0) for R in (25.0, 40.0, 60.0, 80.0)]
    group2 = [metrics(40.0, vp) for vp in (2000.0, 2500.0, 3000.0)]
    for c in group1 + group2:
        print(f"R={c['R']:.0f} vp={c['vp']:.0f} tb={c['tb']:.2f} a0={c['a0']:.2f} ({c['a0']/G:.2f}g) "
              f"a_burn={c['ab']:.2f} ({c['ab']/G:.2f}g) vb={c['vb']:.2f} yb={c['yb']/1e3:.2f} km "
              f"yapo={c['yapo']/1e3:.2f} km  g*tb={G*c['tb']:.1f}")
    os.makedirs("figures", exist_ok=True)
    fig, ax = plt.subplots(1, 2, figsize=(11, 4.5), sharey=True)
    for c in group1:
        t1, y1, t2, y2 = trajectory(c)
        l, = ax[0].plot(np.r_[t1, t2], np.r_[y1, y2] / 1e3, label=f"R = {c['R']:.0f} kg/s")
        ax[0].plot(c["tb"], c["yb"] / 1e3, "o", color=l.get_color())
    for c in group2:
        t1, y1, t2, y2 = trajectory(c)
        l, = ax[1].plot(np.r_[t1, t2], np.r_[y1, y2] / 1e3, label=f"v' = {c['vp']:.0f} m/s")
        ax[1].plot(c["tb"], c["yb"] / 1e3, "o", color=l.get_color())
    ax[0].set_title(r"(a) Thay doi toc do dot $R$")
    ax[1].set_title(r"(b) Thay doi van toc phut khi $v'$")
    ax[0].set_ylabel(r"Do cao $y(t)$ (km)")
    for a in ax:
        a.set_xlabel(r"Thoi gian $t$ (s)")
        a.grid(True, linestyle="--", alpha=0.4)
        a.legend()
    fig.tight_layout()
    fig.savefig("figures/fig_sensitivity.png", dpi=200)


if __name__ == "__main__":
    main()