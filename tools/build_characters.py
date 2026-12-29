"""Builds the realistic characters: assets/characters/<name>.js and assets/characters/index.js.

    python tools/build_characters.py <work folder> <FBX2glTF.exe>

Source: Microsoft Rocketbox Avatar Library, MIT licence (https://github.com/microsoft/Microsoft-Rocketbox).
For each avatar in CAST: download the FBX and its 2048 px TGA textures into the work folder,
convert the FBX to GLB (FBX2glTF), reduce the textures to 1024 px WebP (specular becomes
roughness, the opacity map keeps its alpha) and write one script per avatar with everything as
base64. A page opened with a double-click can load such scripts, but not .glb or image files.
The game loads a character's script only when somebody on the floor wears it.
"""
import base64, io, json, subprocess, sys, pathlib, urllib.request
import numpy as np
from PIL import Image

WORK = pathlib.Path(sys.argv[1])
FBX2GLTF = sys.argv[2]
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets' / 'characters'
RAW = 'https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/Assets/Avatars/'
API = 'https://api.github.com/repos/microsoft/Microsoft-Rocketbox/contents/Assets/Avatars/'
# name: (folder, female, role) — staff wear suits, founders business casual
CAST = {
    'Business_Female_01': ('Professions', True, 'staff'), 'Business_Female_02': ('Professions', True, 'staff'),
    'Business_Female_04': ('Professions', True, 'staff'), 'Business_Male_01': ('Professions', False, 'staff'),
    'Business_Male_02': ('Professions', False, 'staff'), 'Business_Male_03': ('Professions', False, 'staff'),
    'Business_Male_06': ('Professions', False, 'staff'),
    'Female_Adult_02': ('Adults', True, 'founder'), 'Female_Adult_14': ('Adults', True, 'founder'),
    'Male_Adult_02': ('Adults', False, 'founder'), 'Male_Adult_08': ('Adults', False, 'founder'), 'Male_Adult_14': ('Adults', False, 'founder'),
}
N = 1024


def fetch(url, dest):
    if not dest.exists():
        urllib.request.urlretrieve(url, dest)
    return dest


def webp(img, q, lossless=False):
    b = io.BytesIO()
    img.save(b, 'WEBP', quality=q, method=6, lossless=lossless)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()


def textures(folder):
    files = {p.name: p for p in folder.glob('*.tga')}
    def find(part, kind):
        for n, p in files.items():
            if part in n and n.endswith(kind + '.tga'):
                return p
        return None
    out = {}
    for part in ('body', 'head'):
        c, nrm, spec = find(part, '_color'), find(part, '_normal'), find(part, '_specular')
        if c:
            out[part + 'Color'] = webp(Image.open(c).convert('RGB').resize((N, N), Image.LANCZOS), 82)
        if nrm:
            out[part + 'Normal'] = webp(Image.open(nrm).convert('RGB').resize((N, N), Image.LANCZOS), 88)
        if spec:
            s = np.asarray(Image.open(spec).convert('L').resize((N, N), Image.LANCZOS), np.float32) / 255
            rough = np.clip(.92 - s * .7, .25, 1)           # brighter specular = smoother
            g = (rough * 255).astype(np.uint8)
            out[part + 'Rough'] = webp(Image.fromarray(np.stack([g, g, g], 2)), 80)
    op = find('opacity', '_color')
    if op:
        out['opacity'] = webp(Image.open(op).convert('RGBA').resize((512, 512), Image.LANCZOS), 85)
    return out


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    index = []
    for name, (folder, female, role) in CAST.items():
        src = WORK / name
        (src / 'tex').mkdir(parents=True, exist_ok=True)
        base = RAW + f'{folder}/{name}/'
        fbx = fetch(base + f'Export/{name}.fbx', src / f'{name}.fbx')
        listing = json.load(urllib.request.urlopen(API + f'{folder}/{name}/Textures'))
        for f in listing:
            if f['name'].endswith('.tga'):
                fetch(f['download_url'], src / 'tex' / f['name'])
        glb = src / f'{name}.glb'
        if not glb.exists():
            subprocess.run([FBX2GLTF, '--binary', '--input', str(fbx), '--output', str(src / name)], check=True, capture_output=True)
        data = {'glb': base64.b64encode(glb.read_bytes()).decode(), 'tex': textures(src / 'tex'), 'female': female, 'role': role}
        js = f'// {name}: Microsoft Rocketbox Avatar Library, MIT licence. Built by tools/build_characters.py.\n' \
             f'(window.CHARACTER_DATA=window.CHARACTER_DATA||{{}})[{json.dumps(name)}]={json.dumps(data, separators=(",", ":"))};\n'
        (OUT / f'{name}.js').write_text(js, encoding='utf-8')
        index.append({'name': name, 'female': female, 'role': role})
        print(f'{name:20s} {len(js) // 1024} KB')
    (OUT / 'index.js').write_text('// Realistic characters (Microsoft Rocketbox, MIT). Built by tools/build_characters.py.\n'
                                  'window.CHARACTER_SET=' + json.dumps(index) + ';\n', encoding='utf-8')


if __name__ == '__main__':
    main()
