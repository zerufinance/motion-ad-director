#!/usr/bin/env python3
"""Music + SFX mix for Film A "Race" (36 s). Writes audio/mix.wav (48 kHz stereo float).

Music: "Tech House" by JonasBlakewood (Pixabay, 160 bpm), the series' track, ONE straight piece:
  film 0.000-36.000 = source 3.211-39.211. Bars on film 0 + 1.5k. The drop (source 12.211) lands on
  film 9.0, the track's own break (source 35.45) on 32.25, its final chord (source 36.211) on the
  logo at 33.0. No splice. The chord's tail rings out on a raised cosine 35.1 -> 36.0.
SFX: Mixkit (free licence), placed on picture events from remotion/src/motion.ts EV, each by its
own peak so the hit lands on the picture frame.
"""
import subprocess, numpy as np
from scipy.io import wavfile
from pathlib import Path

SR = 48000
DUR = 36.0
OFF = 3.211
HERE = Path(__file__).parent
SRC = HERE / "src"

def load(name, rate=1.0):
    af = f"asetrate={int(44100 * rate)},aresample={SR}" if rate != 1.0 else f"aresample={SR}"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(SRC / name), "-af", af, "-ac", "2", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()

def db(x): return 10 ** (x / 20)

N = int(SR * DUR)
music = load("music-tech-house-jonasblakewood-557624.mp3")
M = music[int(round(OFF * SR)):int(round(OFF * SR)) + N]
if len(M) < N:
    M = np.concatenate([M, np.zeros((N - len(M), 2), np.float32)])
t = np.arange(N) / SR
g = np.ones(N)
g[t < 0.012] = t[t < 0.012] / 0.012                      # 12 ms in, on the bar
m = t >= 35.1
g[m] = 0.5 * (1 + np.cos(np.pi * np.clip((t[m] - 35.1) / 0.9, 0, 1)))
M = M * g[:, None]
# level ride (dB, linear between points), as the series: the breakdown before the drop comes up 3 dB
# so the bed never drops out; the groove sits 3 dB lower so the drop lands about 5 dB over the intro.
ride_t = [0, 7.9, 8.0, 8.95, 9.0, 32.15, 32.25, DUR]
ride_db = [0, 0, 3, 3, -3, -3, 0, 0]
M = M * (10 ** (np.interp(t, ride_t, ride_db) / 20))[:, None]
# short ducks under the big hits so they cut through: 10 ms down, 130 ms held, 160 ms back
duck_db = np.zeros(N)
for at, d in [(9.0, -4), (11.25, -2), (17.27, -2), (26.33, -4), (31.5, -4.5), (32.25, -2.5), (33.0, -4)]:
    duck_db = np.minimum(duck_db, np.interp(t, [at - 0.01, at, at + 0.13, at + 0.29], [0, d, d, 0], left=0, right=0))
M = M * (10 ** (duck_db / 20))[:, None]
mix = M.astype(np.float64).copy()

def place(name, at, gain_db, rate=1.0, length=None, fade=0.03, pan=0.0):
    s = load(name, rate)
    if length:
        s = s[: int(length * SR)]
        f = int(fade * SR)
        if f and len(s) > f:
            s[-f:] *= np.linspace(1, 0, f)[:, None]
    s = s * db(gain_db)
    if pan:
        s[:, 0] *= np.sqrt(0.5 * (1 - pan)) * np.sqrt(2)
        s[:, 1] *= np.sqrt(0.5 * (1 + pan)) * np.sqrt(2)
    i = int(round(at * SR))
    if i < 0:
        s = s[-i:]; i = 0
    j = min(N, i + len(s))
    if j > i:
        mix[i:j] += s[: j - i]

PK = {"1492": 1.079, "1491": 0.296, "2150": 0.184, "2655": 0.156}
def whoosh(peak, gain, rate=1.0, pan=0.0): place("mixkit-1491.wav", peak - PK["1491"] / rate, gain, rate=rate, pan=pan)
def air(peak, gain, rate=1.0): place("mixkit-1492.wav", peak - PK["1492"] / rate, gain, rate=rate)
def tick(at, gain, rate=1.0, pan=0.0, length=None): place("mixkit-2568.wav", at, gain, rate=rate, pan=pan, length=length)
def pop(at, gain, rate=1.0, pan=0.0, length=None): place("mixkit-3005.wav", at, gain, rate=rate, pan=pan, length=length)
def hit(at, gain): place("mixkit-2182.wav", at - 0.03, gain)
def body(at, gain, rate=0.8): place("mixkit-2655.wav", at - PK["2655"] / rate, gain, rate=rate)

# A1 hook
pop(0.0, -16, rate=1.1, length=0.25); tick(0.0, -15, rate=1.1)   # zETH MINER pops
whoosh(0.45, -18, rate=1.15, pan=0.3)                     # LEADERBOARD slams in from the right
tick(0.75, -13)                                           # INK -> IND
air(1.5, -21)                                             # the window rises behind the title
whoosh(1.55, -20, rate=1.2)                               # the title leaves up
air(3.0, -24, rate=1.2)                                   # the camera leans in on the board
place("mixkit-1485.wav", 1.62 - 0.09, -20)                # IS LIVE. rises from behind the window
# A2 board climbs, A3 clan swaps: a dry tick each, pitched up as they go
for k, at in enumerate([2.25, 3.0, 3.75, 4.5, 5.25]):
    tick(at, -17, rate=1.0 + 0.04 * k, pan=(-0.2 if k % 2 else 0.2))
    pop(at + 0.02, -27, rate=1.15, length=0.2)
whoosh(6.45, -21, rate=0.95, pan=0.25)                    # camera glides to Top clans
for k, at in enumerate([6.75, 7.5, 8.25]):
    tick(at, -17, rate=1.1 + 0.05 * k, pan=0.3)
air(9.0, -17)                                             # riser through the breakdown, peak on the drop
# A4 the drop
hit(9.0, -7); body(9.0, -9)
for i in range(9):                                        # COUNTDOWN letters land, counting down in pitch
    tick(9.375 + i * 0.04 + 0.1, -26, rate=1.3 - 0.04 * i, length=0.08, pan=(-0.3 + 0.075 * i))
for i in range(12):                                       # the departure-board digits clatter
    tick(9.05 + i * 0.094, -31 + (i % 2) * 2, rate=1.6 + 0.03 * (i % 3), length=0.05, pan=(0.35 if i % 2 else -0.35))
whoosh(10.62, -18)                                        # the number flies into the card
tick(10.9, -17, rate=0.95)                                # and lands
# A5
whoosh(11.42, -17, rate=1.2, pan=-0.3)                    # HAS STARTED. runners off the line
hit(11.25, -15)
for at in [13.875, 14.625]:                               # trades knock the supply; the letters hop
    tick(at, -16, rate=1.05); place("mixkit-1993.wav", at + 0.02, -26, rate=0.95, length=0.15)
# A6
whoosh(15.12, -19, rate=1.25)                             # EVERY TRADE whips up / page scrolls
for k, at in enumerate([15.375, 15.75, 16.125, 16.5, 16.875, 17.25, 17.625, 18.0, 18.375, 18.75, 19.125]):
    tick(at + 0.05, -17 + 0.2 * k, rate=1.0 + 0.025 * k, pan=(-0.15 if k % 2 else 0.15))    # a row lands
    place("mixkit-1993.wav", at + 0.06, -29, rate=0.9 + 0.02 * k, length=0.12)            # its burn
place("mixkit-1485.wav", 15.8 - 0.09, -20)                # BURNS IT. flares
hit(17.27, -13)                                           # the number drops into the top band
# A7
whoosh(19.7, -19)                                         # the number flies back into the card
pop(19.9, -22, length=0.25)                               # THE MORE WE TRADE, rises
for k, at in enumerate([20.25, 21.0, 21.75, 22.5, 23.25]):
    tick(at, -14, rate=0.95 + 0.04 * k)                   # a trade lands
    place("mixkit-1993.wav", at + 0.02, -24, rate=1.0 + 0.04 * k, length=0.25, pan=0.2)   # Zaps tick up
whoosh(22.6, -20, rate=1.2)                               # THE LESS THERE IS. rolls in
# A8
tick(24.0, -13); whoosh(24.45, -18, rate=0.9)             # ground -> BLUE, the camera pulls back
air(24.4, -23, rate=1.3)                                  # the letters gather
for i in range(3):
    pop(24.75 + i * 0.12 + 0.05, -21, rate=1.0 + 0.06 * i, length=0.3, pan=(-0.4 + 0.4 * i))   # share cards fan in
for at in [24.75, 25.5, 26.25, 27.0, 27.75]:
    tick(at, -21, rate=1.15)
hit(26.33, -6); body(26.33, -9)                         # DECIDES THE SUPPLY.
whoosh(26.15, -22, rate=1.1)                              # the share cards drop away
# A9
place("mixkit-1485.wav", 28.67 - 0.09, -16)               # IT LOCKS SOON. clamps shut
whoosh(29.1, -21, rate=0.85)                              # push into the digits
for at in [28.875, 29.625, 30.375, 31.125]:
    tick(at, -22, rate=1.3, length=0.08)
air(31.5, -20, rate=1.15)                                 # into the lock
place("mixkit-2183.wav", 31.5 - 0.01, -6); tick(31.5, -5, rate=0.75); hit(31.5, -8)    # the lock clicks shut
whoosh(32.2, -22, rate=1.3)                               # the lock leaves up
hit(32.25, -12)                                           # THEN
for i, at in enumerate([32.344, 32.438, 32.531]):
    tick(at, -20, rate=1.2 + 0.1 * i, length=0.08)
whoosh(32.85, -20, rate=1.08)                             # the dot leaves for the logo
# A10
place("mixkit-2150.wav", 33.0 - PK["2150"], -5)          # logo impact on the final chord
place("mixkit-1485.wav", 33.0 - 0.05, -22)                # glow sparkle
body(33.0, -7)

peak = np.abs(mix).max()
print(f"pre-master peak {20 * np.log10(peak):.2f} dBFS")
wavfile.write(str(HERE / "mix.wav"), SR, mix.astype(np.float32))
print("wrote", HERE / "mix.wav", f"{len(mix) / SR:.3f} s")
