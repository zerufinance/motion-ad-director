#!/usr/bin/env python3
"""Rendered-frame smoothness: measures how a patch of the picture moves between consecutive frames
(sub-pixel phase correlation) and splits that motion into a smooth part (Savitzky-Golay fit) and a
residual. Jitter, integer snapping or a dropped frame shows up as residual; a smooth render keeps the
residual well under 0.1 px.

  python3 scripts/track.py ../renders/draft2-video.mp4 [--json out.json]

Windows are holds and calm moves where nothing should step: the title hold, the Settings hold,
the sheet hold, the profile hold under the count, the end card. (Phase correlation needs a pure
translation, so the camera pushes are checked in scripts/smooth.mjs instead.)
"""
import json, subprocess, sys
import numpy as np
from scipy.signal import savgol_filter

W, H, FPS = 1920, 1080, 60
# name, t0, t1, roi (x, y, w, h) in 1920x1080
WINDOWS = [
    ("title hold (drift + hover)", 0.95, 1.45, (560, 240, 512, 256)),
    ("Settings hold on the row", 2.32, 3.20, (520, 560, 384, 192)),
    ("sign sheet hold", 3.98, 4.42, (700, 560, 512, 256)),
    ("profile hold under the count", 6.95, 7.50, (770, 690, 384, 128)),
    ("end card hold", 9.10, 9.95, (640, 560, 640, 192)),
]


def frames(path, t0, t1, roi):
    x, y, w, h = roi
    n = int(round((t1 - t0) * FPS))
    cmd = ["ffmpeg", "-v", "error", "-ss", f"{t0:.4f}", "-i", path, "-frames:v", str(n),
           "-vf", f"crop={w}:{h}:{x}:{y},format=gray", "-f", "rawvideo", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float64)


def shift(a, b):
    """sub-pixel translation of b relative to a (phase correlation + parabolic peak)."""
    win = np.outer(np.hanning(a.shape[0]), np.hanning(a.shape[1]))
    A = np.fft.fft2((a - a.mean()) * win)
    B = np.fft.fft2((b - b.mean()) * win)
    R = A.conj() * B
    R /= np.abs(R) + 1e-9
    r = np.fft.ifft2(R).real
    py, px = np.unravel_index(np.argmax(r), r.shape)

    def sub(c, m, axis):
        g = lambda k: r[(py + (k if axis == 0 else 0)) % r.shape[0], (px + (k if axis == 1 else 0)) % r.shape[1]]
        l, c0, rr = g(-1), g(0), g(1)
        d = (l - rr) / (2 * (l - 2 * c0 + rr) + 1e-12)
        v = c + d
        return v - m if v > m / 2 else v

    return sub(px, r.shape[1], 1), sub(py, r.shape[0], 0)


def main():
    path = sys.argv[1]
    out = []
    for name, t0, t1, roi in WINDOWS:
        F = frames(path, t0, t1, roi)
        d = np.array([shift(F[i - 1], F[i]) for i in range(1, len(F))])  # px per frame
        k = min(15, (len(d) // 2) * 2 - 1)
        fit = savgol_filter(d, k, 3, axis=0)
        res = d - fit
        rms = float(np.sqrt((res ** 2).sum(axis=1).mean()))
        worst = float(np.abs(res).max())
        wi = int(np.abs(res).max(axis=1).argmax())
        speed = np.hypot(d[:, 0], d[:, 1])
        snap = float(np.mean(np.isclose(np.abs(d), np.round(np.abs(d)), atol=0.02) & (np.abs(d) > 0.5)))
        row = dict(window=name, t0=t0, t1=t1, frames=len(F), mean_speed_px=float(speed.mean()), max_speed_px=float(speed.max()),
                   residual_rms_px=rms, residual_max_px=worst, worst_at_s=round(t0 + (wi + 1) / FPS, 3), integer_steps=snap)
        out.append(row)
        print(f"{name:32s} {t0:5.2f}-{t1:5.2f}s  speed mean {speed.mean():6.2f} max {speed.max():6.2f} px/f   "
              f"residual rms {rms:.3f} max {worst:.3f} px @ {row['worst_at_s']:.3f}s   integer-steps {snap:.0%}")
    if "--json" in sys.argv:
        json.dump(out, open(sys.argv[sys.argv.index("--json") + 1], "w"), indent=1)


if __name__ == "__main__":
    main()
