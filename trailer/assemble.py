"""Edits the recorded clips into the trailer, mixes the sound and encodes the MP4.

    python assemble.py            -> out/IT_Park_Simulator_Trailer_EN.mp4 (+ SRT, thumbnail, stills)
    python assemble.py preview    -> half size, fast, for checking the cut
"""
import json, math, subprocess, sys, glob
import numpy as np
import soundfile as sf
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy.signal import butter, sosfilt
from cap import FF, FPS, WORK, ROOT
import subs

HERE = ROOT / 'trailer'
OUT = HERE / 'out'
OUT.mkdir(exist_ok=True)
PREVIEW = 'preview' in sys.argv
W, H = (960, 540) if PREVIEW else (1920, 1080)
DUR = 170.0
SR = 48000
XF = 0.4   # crossfade

# ---------------------------------------------------------------- edit list
# (global start, global end, clip, source start, speed)
EDL = [
    (0.0, 12.3, 'mg_open', 0.0, 1.0),
    (12.0, 25.3, 'reg', 0.3, 1.12),
    (25.0, 40.3, 'walk', 0.1, 1.0),
    (40.0, 44.6, 'sit', 0.8, 1.0),
    (44.2, 57.3, 'os', 0.5, 1.12),
    (57.0, 73.3, 'founder', 0.0, 0.82),
    (73.0, 90.3, 'mg_coop', 0.0, 1.0),
    (90.0, 100.0, 'coffee', 0.0, 1.3),
    (99.6, 103.3, 'vista', 0.2, 1.0),
    (103.0, 118.3, 'impact', 0.0, 0.77),
    (118.0, 132.3, 'career', 0.0, 0.62),
    (132.0, 148.3, 'mg_vision', 0.0, 1.0),
]
MONTAGE = [('walk', 11.8), ('founder', 9.4), ('vista', 0.6), ('os', 13.2), ('coffee', 2.4), ('walk', 7.4), ('impact', 3.4), ('reg', 12.6)]
t = 148.0
for clip, src in MONTAGE:
    EDL.append((t, t + 1.75 + XF, clip, src, 1.0))
    t += 1.75
EDL.append((161.5, 170.0, 'mg_end', 0.5, 1.0))

GAMEPLAY = {'reg', 'walk', 'sit', 'os', 'founder', 'coffee', 'vista', 'impact', 'career', 'lounge'}

CAPTIONS = [
    (13.2, 17.6, 'YOUR IDENTITY. YOUR DEPARTMENT. YOUR CAREER.'),
    (26.0, 31.0, 'EXPLORE A LIVING VIRTUAL WORKPLACE.'),
    (41.0, 45.4, 'REAL RESPONSIBILITIES. INTERACTIVE LEARNING.'),
    (58.0, 62.5, 'EVERY DECISION MAKES A DIFFERENCE.'),
    (90.8, 95.0, 'A WORKPLACE THAT FEELS ALIVE.'),
    (104.0, 108.6, 'BUILD COMPANIES. DEVELOP CAREERS. GROW AN ECOSYSTEM.'),
    (119.0, 123.6, 'FROM YOUR FIRST ASSIGNMENT TO STRATEGIC LEADERSHIP.'),
]
TAGS = [  # small labels that say what the viewer is looking at
    (12.0, 72.9, 'GAMEPLAY · CURRENT PROTOTYPE'),
    (90.0, 132.0, 'GAMEPLAY · CURRENT PROTOTYPE'),
    (103.0, 118.0, 'ALL FIGURES ARE FICTIONAL DEMO DATA'),
    (148.0, 161.5, 'GAMEPLAY · CURRENT PROTOTYPE'),
]

# ---------------------------------------------------------------- frames
frames = {c: sorted(glob.glob(str(WORK / 'frames' / c / '*.jpg'))) for c in {e[2] for e in EDL}}
FONT = str(HERE / 'fonts' / 'Montserrat-ExtraBold.ttf')
FONT_B = str(HERE / 'fonts' / 'Montserrat-Bold.ttf')
S = W / 1920


def spaced(text, font, track):
    """RGBA image of text with letter spacing."""
    d = ImageDraw.Draw(Image.new('L', (1, 1)))
    widths = [d.textlength(ch, font=font) for ch in text]
    w = int(sum(widths) + track * (len(text) - 1)) + 4
    asc, desc = font.getmetrics()
    im = Image.new('L', (w, asc + desc + 4), 0)
    dr = ImageDraw.Draw(im)
    x = 2
    for ch, cw in zip(text, widths):
        dr.text((x, 2), ch, font=font, fill=255)
        x += cw + track
    return im


def cap_layer(text):
    f = ImageFont.truetype(FONT, int(44 * S))
    m = spaced(text, f, 3.2 * S)
    h = m.size[1]
    im = np.zeros((h + int(10 * S), m.size[0] + int(40 * S), 4), np.float32)
    bar = int(7 * S)
    im[int(6 * S):h - int(4 * S), :bar, :3] = [158, 212, 60]
    im[int(6 * S):h - int(4 * S), :bar, 3] = 255
    a = np.asarray(m, np.float32)
    x0 = int(26 * S)
    im[:a.shape[0], x0:x0 + a.shape[1], :3] = 255
    im[:a.shape[0], x0:x0 + a.shape[1], 3] = np.maximum(im[:a.shape[0], x0:x0 + a.shape[1], 3], a)
    return im


def tag_layer(text):
    f = ImageFont.truetype(FONT_B, int(17 * S))
    m = np.asarray(spaced(text, f, 2.2 * S), np.float32)
    ph, pw = int(14 * S), int(22 * S)
    h, w = m.shape[0] + ph, m.shape[1] + 2 * pw
    im = np.zeros((h, w, 4), np.float32)
    im[..., :3] = [6, 21, 15]
    im[..., 3] = 150
    yy = ph // 2
    im[yy:yy + m.shape[0], pw:pw + m.shape[1], :3] = np.where(m[..., None] > 0, [158, 212, 60], im[yy:yy + m.shape[0], pw:pw + m.shape[1], :3])
    im[yy:yy + m.shape[0], pw:pw + m.shape[1], 3] = np.maximum(150, m)
    return im


CAP_IM = {t: cap_layer(t) for _, _, t in CAPTIONS}
TAG_IM = {t: tag_layer(t) for _, _, t in TAGS}
yy, xx = np.mgrid[0:H, 0:W]
VIGN = (1 - 0.22 * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) ** 1.4).clip(0.6, 1)[..., None].astype(np.float32)
GRAD = (np.clip((yy - H * 0.62) / (H * 0.38), 0, 1) ** 1.6 * 0.55)[..., None].astype(np.float32)

cache = {}


def load(clip, src):
    fs = frames[clip]
    i = min(len(fs) - 1, max(0, int(round(src * FPS))))
    key = (clip, i)
    if key not in cache:
        if len(cache) > 12:
            cache.clear()
        im = Image.open(fs[i]).convert('RGB')
        if im.size != (W, H):
            im = im.resize((W, H), Image.LANCZOS)
        cache[key] = np.asarray(im, np.float32)
    return cache[key]


def over(img, layer, x, y, alpha):
    if alpha <= 0:
        return
    h, w = layer.shape[:2]
    x, y = int(x), int(y)
    region = img[y:y + h, x:x + w]
    a = layer[:region.shape[0], :region.shape[1], 3:4] / 255 * alpha
    region[:] = region * (1 - a) + layer[:region.shape[0], :region.shape[1], :3] * a


def smooth(x):
    x = min(1, max(0, x))
    return x * x * (3 - 2 * x)


def render(t):
    img = None
    for g0, g1, clip, s0, sp in EDL:
        if g0 <= t < g1:
            w = min(1.0, (t - g0) / XF) if g0 > 0 else 1.0
            src = s0 + (t - g0) * sp
            f = load(clip, src)
            if clip in GAMEPLAY:
                f = f * VIGN
            img = f.copy() if img is None else img * (1 - w) + f * w
    img = img.copy()
    any_cap = False
    for a, b, text in CAPTIONS:
        if a - 0.1 <= t <= b + 0.1:
            k = min(smooth((t - a) / 0.6), 1 - smooth((t - b + 0.5) / 0.5))
            if k > 0:
                if not any_cap:
                    img *= (1 - GRAD * k)
                    any_cap = True
                L = CAP_IM[text]
                over(img, L, 96 * S - (1 - k) * 30 * S, H - 150 * S, k)
    for a, b, text in TAGS:
        if a <= t <= b:
            k = min(smooth((t - a - 0.6) / 0.5), 1 - smooth((t - b + 0.6) / 0.5))
            L = TAG_IM[text]
            y = 40 * S if 'GAMEPLAY' in text else 92 * S
            over(img, L, W - L.shape[1] - 40 * S, y, k * 0.95)
    return np.clip(img, 0, 255).astype(np.uint8)


# ---------------------------------------------------------------- sound
rng = np.random.default_rng(3)
N = int(DUR * SR)


def lp(x, f):
    return sosfilt(butter(2, f / (SR / 2), 'low', output='sos'), x)


def hp(x, f):
    return sosfilt(butter(2, f / (SR / 2), 'high', output='sos'), x)


def bp(x, a, b):
    return sosfilt(butter(2, [a / (SR / 2), b / (SR / 2)], 'band', output='sos'), x)


def env(n, a, r):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)


def tone(f, dur, decay, amp=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    return amp * np.sin(2 * np.pi * f * t) * env(n, 0.002, decay)


def sfx(kind, dur=0.0):
    n = lambda d: int(d * SR)
    if kind == 'click':
        return 0.25 * hp(rng.standard_normal(n(0.03)), 2500) * env(n(0.03), 0.0005, 0.006) + tone(2300, 0.03, 0.008, 0.08)
    if kind == 'key':
        return 0.3 * bp(rng.standard_normal(n(0.05)), 800, 5000) * env(n(0.05), 0.001, 0.01)
    if kind == 'typing':
        out = np.zeros(n(dur + 0.1))
        t = 0.0
        while t < dur:
            k = 0.22 * bp(rng.standard_normal(n(0.04)), 1200, 6000) * env(n(0.04), 0.0005, 0.007) * rng.uniform(0.6, 1)
            i = n(t)
            out[i:i + len(k)] += k[:len(out) - i]
            t += rng.uniform(0.055, 0.12)
        return out
    if kind in ('ping', 'success'):
        a = tone(1318.5, 0.9, 0.25, 0.12) + tone(2637, 0.9, 0.12, 0.03)
        b = tone(1975.5 if kind == 'success' else 1760, 1.0, 0.3, 0.12)
        out = np.zeros(n(1.2))
        out[:len(a)] += a
        out[n(0.11):n(0.11) + len(b)] += b
        return out
    if kind == 'step':
        x = lp(rng.standard_normal(n(0.12)), 600) * env(n(0.12), 0.003, 0.03)
        return 0.5 * x + tone(70, 0.12, 0.03, 0.15)
    if kind == 'bell':
        return tone(1046.5, 2.0, 0.6, 0.16) + tone(1318.5, 2.0, 0.5, 0.06) + tone(2093, 2.0, 0.3, 0.03)
    if kind == 'bell_soft':
        return tone(1568, 1.0, 0.25, 0.09) + tone(2093, 1.0, 0.2, 0.04)
    if kind == 'lift_ride':
        d = 2.9
        x = lp(rng.standard_normal(n(d)), 180) * 0.25 + tone(55, d, 9, 0.06)
        e = np.minimum(1, np.arange(n(d)) / n(0.4)) * np.minimum(1, (n(d) - np.arange(n(d))) / n(0.5))
        door = bp(rng.standard_normal(n(0.9)), 300, 2400) * np.hanning(n(0.9)) * 0.14
        x = x * e
        x[:len(door)] += door
        x[n(2.0):n(2.0) + len(door)] += door[:len(x) - n(2.0)]
        return x
    if kind == 'lift_call':
        return tone(880, 0.25, 0.06, 0.05)
    if kind == 'coffee_machine':
        d = dur + 0.2
        t = np.arange(n(d)) / SR
        x = bp(rng.standard_normal(n(d)), 150, 1800) * 0.18 + 0.08 * np.sign(np.sin(2 * np.pi * 50 * t)) * 0.5
        x = lp(x, 2200)
        e = np.minimum(1, t / 0.15) * np.minimum(1, (d - t) / 0.25)
        return x * e
    if kind == 'cup':
        return tone(3200, 0.5, 0.08, 0.08) + tone(4700, 0.5, 0.05, 0.05) + tone(2100, 0.5, 0.1, 0.05)
    if kind == 'sip':
        return 0.04 * bp(rng.standard_normal(n(0.35)), 500, 3000) * np.hanning(n(0.35))
    if kind == 'chair':
        return 0.2 * lp(rng.standard_normal(n(0.3)), 400) * env(n(0.3), 0.01, 0.08)
    if kind == 'whoosh':
        d = 1.2
        x = rng.standard_normal(n(d))
        out = np.zeros(n(d))
        for i in range(0, n(d), 2400):
            p = i / n(d)
            f0 = 300 + 3500 * math.sin(p * math.pi)
            out[i:i + 2400] = bp(x[i:i + 2800], f0, f0 * 1.6)[:2400][:len(out[i:i + 2400])]
        return out * np.hanning(n(d)) * 0.12
    return np.zeros(1)


def global_events():
    """Map clip events onto the timeline through the edit list (only the main use of a clip)."""
    evs = []
    for g0, g1, clip, s0, sp in EDL:
        if clip.startswith('mg_') or g0 >= 148:
            continue
        p = WORK / 'frames' / clip / 'events.json'
        if not p.exists():
            continue
        for e in json.loads(p.read_text()):
            gt = g0 + (e['t'] - s0) / sp
            if g0 <= gt < g1 - XF:
                evs.append((gt, e['kind'], e.get('dur', 0) / sp))
    for t in (8.9, 73.0, 132.0, 161.4):
        evs.append((t, 'whoosh', 0))
    return sorted(evs)


def mix():
    print('mixing sound')
    voice = np.zeros(N)
    for k, at in enumerate(subs.NARR_AT):
        v, sr = sf.read(WORK / 'voice' / f'scene_{k + 1:02d}.wav', dtype='float64')
        v = v if v.ndim == 1 else v.mean(1)
        rms = np.sqrt(np.mean(v[np.abs(v) > 0.01] ** 2))
        v = v * (0.11 / rms)                       # same speech level for every file
        i = int(at * SR)
        voice[i:i + len(v)] += v[:N - i]
    # duck the music under the narration
    e = np.abs(voice)
    e = lp(lp(e, 3), 3)
    e = np.clip(e / 0.05, 0, 1)
    duck = 1 - 0.62 * e
    m, sr = sf.read(WORK / 'music.wav', dtype='float64')
    m = m[:N]
    music = m * duck[:len(m), None] * 0.62
    # sound effects and room tone
    fx = np.zeros(N)
    for gt, kind, d in global_events():
        s = sfx(kind, d)
        i = int(gt * SR)
        if i < N:
            fx[i:i + len(s)] += s[:N - i]
    room = lp(rng.standard_normal(N), 500) * 0.012 + bp(rng.standard_normal(N), 300, 2500) * 0.004
    room_env = np.zeros(N)
    for g0, g1, clip, s0, sp in EDL:
        if clip in GAMEPLAY:
            a, b = int(g0 * SR), int(g1 * SR)
            room_env[a:b] = 1
    room_env = lp(lp(room_env, 2), 2)
    fx += room * room_env
    fxs = np.stack([fx, fx], 1) * 0.8
    out = music + np.stack([voice, voice], 1) + fxs
    # end: let the music tail close cleanly
    out[-int(0.8 * SR):] *= np.linspace(1, 0, int(0.8 * SR))[:, None]
    sf.write(WORK / 'mix_raw.wav', out.astype(np.float32), SR, subtype='FLOAT')
    # two-pass loudness normalisation to -14 LUFS, -1.5 dBTP
    r = subprocess.run([FF, '-hide_banner', '-i', str(WORK / 'mix_raw.wav'), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
                       capture_output=True, text=True)
    js = r.stderr[r.stderr.rindex('{'):r.stderr.rindex('}') + 1]
    mjs = json.loads(js)
    af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={mjs['input_i']}:measured_TP={mjs['input_tp']}:measured_LRA={mjs['input_lra']}"
          f":measured_thresh={mjs['input_thresh']}:offset={mjs['target_offset']}:linear=true")
    subprocess.run([FF, '-y', '-loglevel', 'error', '-i', str(WORK / 'mix_raw.wav'), '-af', af, '-ar', '48000', str(WORK / 'mix.wav')], check=True)
    print('  measured', mjs['input_i'], 'LUFS ->', '-14')
    sf.write(OUT / 'music_IT_Park_Simulator.wav', m.astype(np.float32), SR, subtype='PCM_24')


def encode():
    srt = subs.write_all(OUT)
    name = 'IT_Park_Simulator_Trailer_EN_preview.mp4' if PREVIEW else 'IT_Park_Simulator_Trailer_EN.mp4'
    cmd = [FF, '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
           '-i', str(WORK / 'mix.wav'), '-i', str(srt['en']),
           '-map', '0:v', '-map', '1:a', '-map', '2:s',
           '-c:v', 'libx264', '-preset', 'veryfast' if PREVIEW else 'slow', '-crf', '28' if PREVIEW else '17',
           '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart',
           '-c:a', 'aac', '-b:a', '256k', '-c:s', 'mov_text', '-metadata:s:s:0', 'language=eng',
           '-t', str(DUR), str(OUT / name)]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    n = int(DUR * FPS)
    for i in range(n):
        p.stdin.write(render(i / FPS).tobytes())
        if i % 300 == 0:
            print(f'  frame {i}/{n}')
    p.stdin.close()
    p.wait()
    print('wrote', OUT / name)


def stills():
    """Thumbnail and gameplay screenshots, full size."""
    sh = OUT / 'screenshots'
    sh.mkdir(exist_ok=True)
    for clip, t, name in [('walk', 12.6, '01_floor5_offices'), ('vista', 1.5, '02_open_office_view'), ('sit', 1.6, '03_colleague_at_desk'),
                          ('reg', 13.5, '04_id_card'), ('os', 15.0, '05_workplace_os_review'), ('founder', 11.0, '06_founder_result'),
                          ('coffee', 9.6, '07_coffee_machine'), ('impact', 9.0, '08_simulated_exports'), ('career', 4.0, '09_promotion'),
                          ('walk', 8.2, '10_lift_arrival')]:
        fs = frames[clip] if clip in frames else sorted(glob.glob(str(WORK / 'frames' / clip / '*.jpg')))
        Image.open(fs[min(len(fs) - 1, int(t * FPS))]).convert('RGB').save(sh / f'{name}.png')
    # thumbnail: the open office with the title
    fs = frames['vista'] if 'vista' in frames else sorted(glob.glob(str(WORK / 'frames' / 'vista' / '*.jpg')))
    im = Image.open(fs[45]).convert('RGB').resize((1920, 1080))
    a = np.asarray(im, np.float32)
    g = np.linspace(0, 1, 1920)[None, :, None]
    a = a * (0.35 + 0.65 * g ** 0.8) * np.array([0.82, 0.92, 0.86])
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(im)
    f1 = ImageFont.truetype(FONT, 150)
    f2 = ImageFont.truetype(str(HERE / 'fonts' / 'Montserrat-Light.ttf'), 64)
    f3 = ImageFont.truetype(FONT_B, 36)
    d.rectangle([110, 300, 124, 700], fill=(158, 212, 60))
    d.text((170, 290), 'IT PARK', font=f1, fill='white')
    d.text((176, 470), 'S I M U L A T O R', font=f2, fill='white')
    d.text((176, 600), 'PLAY. WORK. INNOVATE.', font=f3, fill=(158, 212, 60))
    im.save(OUT / 'thumbnail.png')
    im.convert('RGB').save(OUT / 'thumbnail.jpg', quality=92)


if __name__ == '__main__':
    if 'stills' in sys.argv:
        stills()
        sys.exit()
    mix()
    encode()
    if not PREVIEW:
        stills()
