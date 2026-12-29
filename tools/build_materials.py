"""Builds assets/materials.js: the PBR texture maps of the 3D walk as data URLs.

    python tools/build_materials.py <download folder>

The download folder holds the CC0 sources (see SOURCES.md):
  ph/<id>_color.jpg, ph/<id>_normal.jpg, ph/<id>_arm.jpg   from Poly Haven (1k JPG; arm = AO, rough, metal)
  acg/<Id>/<Id>_1K-JPG_Color.jpg, _NormalGL, _Roughness, _Metalness, _AmbientOcclusion   from ambientCG

A page opened with a double-click may not give image files to WebGL, so the maps travel
inside a script, like assets/city.js. Each material gets three 512 px WebP maps:
  color   sRGB base colour; for tinted materials a grey detail with mean 1 in linear light
  normal  OpenGL tangent-space normal
  orm     R ambient occlusion, G roughness, B metalness (linear)
plus one shared map of imperfections: R smudges and fingerprints, G fine scratches, B large-scale variation.
"""
import base64, io, json, math, sys, pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SRC = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
OUT = pathlib.Path(__file__).resolve().parent.parent / 'assets' / 'materials.js'
N = 512

# name: (source, metres covered by one tile, tint, detail contrast for tinted maps)
LIB = {
    'oak':       (('ph', 'oak_veneer_01'), 1.2, False, 1),
    'walnut':    (('ph', 'walnut_veneer'), 1.2, False, 1),
    'concrete':  (('ph', 'concrete_wall_008'), 2.4, False, 1),
    'marble':    (('ph', 'marble_01'), 2.0, False, 1),
    'tiles':     (('ph', 'interior_tiles'), 1.2, False, 1),
    'paint':     (('ph', 'painted_plaster_wall'), 1.6, True, .55),
    'leather':   (('ph', 'brown_leather'), .55, True, .8),
    'carpet':    (('acg', 'Carpet016'), .6, True, .9),
    'fabric':    (('acg', 'Fabric010'), .22, True, .75),
    'steel':     (('acg', 'Metal009'), .5, False, 1),
    'aluminium': (('acg', 'Metal032'), .6, False, 1),
    'plastic':   (('acg', 'Plastic010'), .3, True, .6),
    'rubber':    (('acg', 'Rubber004'), .3, True, .7),
}


def load(path, mode='RGB'):
    return Image.open(path).convert(mode).resize((N, N), Image.LANCZOS)


def srgb_to_lin(a):
    return np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)


def lin_to_srgb(a):
    return np.where(a <= .0031308, a * 12.92, 1.055 * np.power(np.clip(a, 0, None), 1 / 2.4) - .055)


def webp(img, q):
    b = io.BytesIO()
    img.save(b, 'WEBP', quality=q, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()


def maps(src):
    kind, id = src
    if kind == 'ph':
        p = SRC / 'ph'
        color = load(p / f'{id}_color.jpg')
        normal = load(p / f'{id}_normal.jpg')
        orm = load(p / f'{id}_arm.jpg')
        return color, normal, orm
    p = SRC / 'acg' / id
    f = lambda m: p / f'{id}_1K-JPG_{m}.jpg'
    color = load(f('Color'))
    normal = load(f('NormalGL'))
    rough = np.asarray(load(f('Roughness'), 'L'))
    metal = np.asarray(load(f('Metalness'), 'L')) if f('Metalness').exists() else np.zeros((N, N), np.uint8)
    ao = np.asarray(load(f('AmbientOcclusion'), 'L')) if f('AmbientOcclusion').exists() else np.full((N, N), 255, np.uint8)
    return color, normal, Image.fromarray(np.stack([ao, rough, metal], 2))


def tinted(color, contrast):
    """Grey detail in linear light with mean 1, stored as sRGB around the mean of 0.5 linear."""
    a = srgb_to_lin(np.asarray(color, np.float32) / 255)
    lum = a @ [.2126, .7152, .0722]
    d = 1 + (lum / lum.mean() - 1) * contrast
    d = np.clip(d * .5, 0, 1)                     # mean 0.5 linear: the shader multiplies by 2
    g = (lin_to_srgb(d) * 255).round().astype(np.uint8)
    return Image.fromarray(np.stack([g, g, g], 2))


def imperfections():
    rng = np.random.default_rng(11)
    # R: soft smudges and fingerprint whorls
    r = Image.new('L', (N, N), 0)
    d = ImageDraw.Draw(r)
    for _ in range(46):
        x, y, s = rng.uniform(0, N), rng.uniform(0, N), rng.uniform(10, 28)
        for k in range(int(s / 2.2)):        # concentric ridges of a print
            e = s - k * 2.2
            for ox in (-N, 0, N):
                for oy in (-N, 0, N):
                    d.ellipse([x - e + ox, y - e * 1.25 + oy, x + e + ox, y + e * 1.25 + oy], outline=int(rng.uniform(40, 90)), width=1)
    for _ in range(26):
        x, y, s = rng.uniform(0, N), rng.uniform(0, N), rng.uniform(30, 90)
        for ox in (-N, 0, N):
            for oy in (-N, 0, N):
                d.ellipse([x - s + ox, y - s + oy, x + s + ox, y + s + oy], fill=int(rng.uniform(20, 55)))
    r = r.filter(ImageFilter.GaussianBlur(1.6))
    # G: fine scratches, mostly short and in a few directions, as on a used desk or steel
    g = Image.new('L', (N, N), 0)
    d = ImageDraw.Draw(g)
    for _ in range(420):
        x, y = rng.uniform(0, N), rng.uniform(0, N)
        a = rng.choice([0.2, 1.1, 2.4]) + rng.normal(0, .25)
        ln = rng.uniform(6, 60)
        for ox in (-N, 0, N):
            for oy in (-N, 0, N):
                d.line([x + ox, y + oy, x + ox + math.cos(a) * ln, y + oy + math.sin(a) * ln], fill=int(rng.uniform(60, 200)), width=1)
    # B: large, smooth variation that breaks up the repeat of every material
    b = np.zeros((N, N))
    for octave, amp in ((4, .55), (8, .3), (16, .15)):
        grid = rng.uniform(0, 1, (octave, octave))
        up = np.asarray(Image.fromarray((grid * 255).astype(np.uint8)).resize((N, N), Image.BICUBIC), np.float32) / 255
        b += up * amp
    b = ((b - b.min()) / (b.max() - b.min()) * 255).astype(np.uint8)
    return Image.merge('RGB', (r, g, Image.fromarray(b)))


def main():
    out = {}
    for name, (src, size, tint, contrast) in LIB.items():
        color, normal, orm = maps(src)
        if tint:
            color = tinted(color, contrast)
        out[name] = {'color': webp(color, 82), 'normal': webp(normal, 88), 'orm': webp(orm, 85), 'size': size, 'tint': tint}
        print(f'{name:10s} {sum(len(v) for v in out[name].values() if isinstance(v, str)) // 1024} KB')
    out['imperfections'] = webp(imperfections(), 85)
    js = ('// PBR texture maps of the 3D walk (CC0, Poly Haven and ambientCG; see SOURCES.md). Built by tools/build_materials.py.\n'
          'window.MATERIAL_MAPS=' + json.dumps(out, separators=(',', ':')) + ';\n')
    OUT.write_text(js, encoding='utf-8')
    print('wrote', OUT, len(js) // 1024, 'KB')


if __name__ == '__main__':
    main()
