"""Original soundtrack for the IT Park Simulator trailer.

Everything is synthesised here from sine waves and noise, so there are no
samples and no licence questions. 96 BPM, D major, 68 bars = 170 s.

    python music.py            -> work/music.wav
"""
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
BPM = 96
BEAT = 60 / BPM
BAR = 4 * BEAT                     # 2.5 s
BARS = 68
DUR = BARS * BAR                   # 170 s
N = int(DUR * SR) + SR * 4
rng = np.random.default_rng(7)

L = np.zeros(N)
R = np.zeros(N)
send = np.zeros(N)                 # mono send to the reverb


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lp(x, f, order=2):
    return sosfilt(butter(order, min(f, SR / 2 - 100) / (SR / 2), 'low', output='sos'), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f / (SR / 2), 'high', output='sos'), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo / (SR / 2), hi / (SR / 2)], 'band', output='sos'), x)


def put(sig, t, pan=0.0, gain=1.0, rev=0.0):
    i = int(t * SR)
    if i >= N:
        return
    sig = sig[:N - i] * gain
    a = np.cos((pan + 1) * np.pi / 4)
    b = np.sin((pan + 1) * np.pi / 4)
    L[i:i + len(sig)] += sig * a
    R[i:i + len(sig)] += sig * b
    send[i:i + len(sig)] += sig * rev


def env_adsr(n, a, d, s, r):
    """n samples total including release."""
    e = np.ones(n) * s
    na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    na = max(1, min(na, n));
    e[:na] = np.linspace(0, 1, na)
    if nd > 0 and na + nd < n:
        e[na:na + nd] = np.linspace(1, s, nd)
    if nr > 0 and nr < n:
        e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e


def saw_add(f, n, top=5000, detune=0.0, phase=None):
    t = np.arange(n) / SR
    out = np.zeros(n)
    k = 1
    while k * f < top and k < 40:
        ph = rng.uniform(0, 2 * np.pi) if phase is None else phase
        out += np.sin(2 * np.pi * k * f * (1 + detune) * t + ph) / k
        k += 1
    return out


# ---------------------------------------------------------------- harmony
# Bm  G  D  A   (vi IV I V of D major)
CH = [
    [47, 59, 62, 66, 71],   # Bm
    [43, 55, 59, 62, 67],   # G
    [50, 57, 62, 66, 69],   # D
    [45, 57, 61, 64, 69],   # A
]
ROOT = [35, 31, 38, 33]


def chord_of(bar):
    return bar % 4


def level(bar, part):
    """Arrangement: how loud each part is in each bar (0..1)."""
    b = bar
    if part == 'pad':
        return min(1.0, 0.35 + b * 0.08) if b < 52 else 0.85
    if part == 'piano':
        return 1.0 if b < 23 else (0.55 if b < 52 else 0.8)
    if part == 'pulse':
        if b < 10: return 0
        if b < 23: return 0.5 + 0.04 * (b - 10)
        if 36 <= b < 41: return 0.55      # coffee break, lighter
        if 52 <= b < 59: return 0.35
        if b >= 65: return 0
        return 0.9
    if part == 'bass':
        if b < 12: return 0
        if b < 23: return 0.6
        if 52 <= b < 59: return 0.6
        if b >= 65: return 0
        return 1.0
    if part == 'kick':
        if b < 14 or 36 <= b < 41 or 52 <= b < 57 or b >= 65: return 0
        if b < 23: return 0.45
        return 0.85
    if part == 'clap':
        if b < 23 or 36 <= b < 41 or 52 <= b < 59 or b >= 65: return 0
        return 0.6
    if part == 'hat':
        if b < 19 or b >= 65: return 0
        if 52 <= b < 57: return 0.35
        return 0.7
    if part == 'strings':
        if b < 44: return 0
        if b < 52: return 0.35
        if b < 59: return 0.6
        return 1.0
    return 0


# ---------------------------------------------------------------- instruments
def pad_bar(bar):
    c = CH[chord_of(bar)]
    g = level(bar, 'pad')
    n = int((BAR + 1.6) * SR)
    e = env_adsr(n, 0.9, 0.0, 1.0, 1.6)
    for m in c[1:]:
        for dt, pan in ((-0.004, -0.6), (0.0, 0.0), (0.0045, 0.6)):
            s = saw_add(hz(m), n, top=2600, detune=dt)
            s = lp(s, 900 + 900 * g)
            put(s * e, bar * BAR, pan, 0.010 * g, rev=0.6)


def piano(m, t, vel=1.0, dur=3.0, pan=0.0):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    f = hz(m)
    s = np.zeros(n)
    for k, a in enumerate([1, 0.55, 0.28, 0.16, 0.08, 0.05], start=1):
        fk = f * k * (1 + 0.0004 * k * k)
        s += a * np.sin(2 * np.pi * fk * tt) * np.exp(-tt * (0.9 + 0.7 * k))
    click = hp(rng.standard_normal(n), 2000) * np.exp(-tt * 300) * 0.05
    s = (s + click) * np.minimum(1, tt / 0.004)
    s[-2000:] *= np.linspace(1, 0, 2000)
    put(s, t, pan, 0.07 * vel, rev=0.7)


def pluck(m, t, vel=1.0, bright=1800, pan=0.0):
    n = int(0.55 * SR)
    tt = np.arange(n) / SR
    f = hz(m)
    s = np.zeros(n)
    k = 1
    while k * f < 6000:
        s += np.sin(2 * np.pi * k * f * tt) / k * np.exp(-tt * (6 + k * f / bright * 6))
        k += 1
    s *= np.minimum(1, tt / 0.002)
    put(s, t, pan, 0.045 * vel, rev=0.35)


def bass(m, t, dur, vel=1.0):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    f = hz(m)
    s = np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(4 * np.pi * f * tt) + 0.08 * np.sin(6 * np.pi * f * tt)
    e = env_adsr(n, 0.006, 0.15, 0.7, min(0.08, dur / 2))
    put(lp(s * e, 600), t, 0.0, 0.16 * vel)


def kick(t, vel=1.0):
    n = int(0.45 * SR)
    tt = np.arange(n) / SR
    f = 46 + 90 * np.exp(-tt * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-tt * 7.5)
    s += hp(rng.standard_normal(n), 3000) * np.exp(-tt * 400) * 0.08
    put(s, t, 0, 0.28 * vel)


def clap(t, vel=1.0):
    n = int(0.35 * SR)
    tt = np.arange(n) / SR
    nz = bp(rng.standard_normal(n), 900, 5000)
    e = np.exp(-tt * 18)
    for d in (0.0, 0.011, 0.022):
        i = int(d * SR)
        e[i:] += np.exp(-(tt[:n - i]) * 120) * 0.6
    put(nz * e, t, 0.1, 0.05 * vel, rev=0.5)


def hat(t, vel=1.0, open_=False):
    n = int((0.25 if open_ else 0.06) * SR)
    tt = np.arange(n) / SR
    s = hp(rng.standard_normal(n), 7500, 3) * np.exp(-tt * (14 if open_ else 70))
    put(s, t, 0.35, 0.03 * vel, rev=0.15)


def strings_bar(bar, gain):
    c = CH[chord_of(bar)]
    n = int((BAR + 1.2) * SR)
    tt = np.arange(n) / SR
    e = env_adsr(n, 1.1, 0.0, 1.0, 1.2)
    for m in c[1:] + [c[-1] + 12]:
        for dt, pan in ((-0.003, -0.7), (0.0025, 0.7), (0.0, 0.0)):
            vib = 1 + 0.003 * np.sin(2 * np.pi * 5.2 * tt + rng.uniform(0, 6))
            ph = 2 * np.pi * np.cumsum(hz(m) * (1 + dt) * vib) / SR
            s = sum(np.sin(k * ph) / k for k in range(1, 12))
            s = lp(s, 2800)
            put(s * e, bar * BAR, pan, 0.0065 * gain, rev=0.8)


def boom(t, vel=1.0, m=26):
    n = int(4.5 * SR)
    tt = np.arange(n) / SR
    f = hz(m) * (1 + 0.6 * np.exp(-tt * 9))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 1.1)
    s += lp(rng.standard_normal(n), 400) * np.exp(-tt * 4) * 0.3
    put(s, t, 0, 0.35 * vel, rev=0.9)


def riser(t0, t1, vel=1.0):
    n = int((t1 - t0) * SR)
    x = rng.standard_normal(n)
    out = np.zeros(n)
    blk = 2400
    for i in range(0, n, blk):
        p = i / n
        lo = 300 + 5000 * p ** 2
        seg = bp(x[i:i + blk + 512], lo, lo * 1.8)[:blk]
        out[i:i + len(seg)] = seg[:len(out[i:i + blk])]
    out *= np.linspace(0, 1, n) ** 2.5
    put(out, t0, 0, 0.09 * vel, rev=0.6)


# ---------------------------------------------------------------- score
MEL = {  # bar -> list of (beat, midi) piano motifs, gentle and sparse
    0: [(0, 74)], 1: [(0, 71), (2, 74)], 2: [(0, 78)], 3: [(0, 76), (3, 73)],
    4: [(0, 74), (2, 78)], 5: [(0, 79), (2, 78)], 6: [(0, 78), (1.5, 76), (3, 74)], 7: [(0, 73), (2, 76)],
}
for bar in range(BARS):
    t = bar * BAR
    ci = chord_of(bar)
    if bar < BARS - 3:
        pad_bar(bar)
    # piano
    lv = level(bar, 'piano')
    motif = MEL.get(bar % 8)
    if bar < 10:
        for beat, m in motif:
            piano(m, t + beat * BEAT, vel=0.8 * lv, pan=0.15)
        if bar >= 4:
            for k, m in enumerate(CH[ci][1:4]):
                piano(m, t + (k * 0.5 + 0.5) * BEAT, vel=0.35, pan=-0.3)
    elif bar < 65:
        for beat, m in motif:
            piano(m + 12 if bar >= 59 else m, t + beat * BEAT, vel=0.6 * lv, pan=0.2)
    # pulse arpeggio (8ths, 16ths in the busy parts)
    lv = level(bar, 'pulse')
    if lv:
        notes = CH[ci][1:]
        step = 0.25 if (23 <= bar < 52 or 59 <= bar < 65) and not (36 <= bar < 41) else 0.5
        k = 0
        b = 0.0
        while b < 4:
            m = notes[[0, 2, 1, 3, 2, 1][k % 6]] + 12
            acc = 1.0 if (b % 1) == 0 else 0.7
            bright = 900 + 2600 * min(1, max(0, (bar - 10) / 40))
            pluck(m, t + b * BEAT, vel=lv * acc, bright=bright, pan=0.45 if k % 2 else -0.45)
            b += step
            k += 1
    # bass
    lv = level(bar, 'bass')
    if lv:
        r = ROOT[ci]
        if bar >= 23 and not (52 <= bar < 59):
            for i in range(8):
                if i in (0, 3, 4, 6):
                    bass(r + (12 if i == 6 else 0), t + i * 0.5 * BEAT, 0.5 * BEAT * 0.95, lv)
        else:
            bass(r, t, BAR * 0.95, lv * 0.8)
    # drums
    lv = level(bar, 'kick')
    if lv:
        for b in range(4):
            kick(t + b * BEAT, lv)
    lv = level(bar, 'clap')
    if lv:
        clap(t + 1 * BEAT, lv)
        clap(t + 3 * BEAT, lv)
    lv = level(bar, 'hat')
    if lv:
        for b in range(4):
            hat(t + (b + 0.5) * BEAT, lv)
            if bar >= 23:
                hat(t + (b + 0.75) * BEAT, lv * 0.45)
        if bar % 4 == 3:
            hat(t + 3.5 * BEAT, lv, open_=True)
    lv = level(bar, 'strings')
    if lv:
        strings_bar(bar, lv)

# accents and transitions
boom(10 * BAR, 0.5)                  # title (25 s)
riser(21 * BAR, 23 * BAR, 0.6)       # into the groove at 57.5 s
boom(23 * BAR, 0.7)
riser(50 * BAR, 52 * BAR, 0.4)
riser(61 * BAR, 65 * BAR, 1.0)       # finale build
for b in (59, 61, 63):
    boom(b * BAR, 0.55, m=26)
for k in range(8):                   # timpani roll before the resolution
    boom(64 * BAR + k * BEAT / 2, 0.12 + 0.05 * k, m=33)
END = 65 * BAR                       # 162.5 s, resolution
boom(END, 1.2, m=26)
for m in [38, 50, 57, 62, 66, 69, 74, 78]:
    piano(m, END, vel=0.9, dur=7.0)
n = int(7.5 * SR)
tt = np.arange(n) / SR
for m in [50, 57, 62, 66, 69, 74]:
    for dt, pan in ((-0.003, -0.7), (0.003, 0.7)):
        ph = 2 * np.pi * np.cumsum(hz(m) * (1 + dt) * (1 + 0.003 * np.sin(2 * np.pi * 5 * tt))) / SR
        s = lp(sum(np.sin(k * ph) / k for k in range(1, 10)), 2400)
        put(s * np.minimum(1, tt / 0.15) * np.exp(-tt * 0.45), END, pan, 0.009, rev=0.9)

# ---------------------------------------------------------------- reverb and master
ir_n = int(3.2 * SR)
it = np.arange(ir_n) / SR
irL = rng.standard_normal(ir_n) * np.exp(-it * 2.1)
irR = rng.standard_normal(ir_n) * np.exp(-it * 2.1)
irL, irR = lp(irL, 5000), lp(irR, 5000)
pre = int(0.02 * SR)
sendf = np.concatenate([np.zeros(pre), hp(send, 200)])[:N]
L += fftconvolve(sendf, irL)[:N] * 0.06
R += fftconvolve(sendf, irR)[:N] * 0.06

mix = np.stack([L, R], 1)[:int(DUR * SR)]
mix = hp(mix.T, 28).T
# fade the very end
fade = int(2.5 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
# gentle soft clip, then normalise to -1 dBFS peak
mix = np.tanh(mix * 1.6) / 1.6
mix *= 10 ** (-1 / 20) / np.max(np.abs(mix))

import soundfile as sf
sf.write('work/music.wav', mix.astype(np.float32), SR, subtype='FLOAT')
print('music', mix.shape[0] / SR, 's')
