"""Builds assets/characters/anim_f.js and anim_m.js: motion-captured animation clips for the avatars.

    python tools/build_animations.py <work folder> <FBX2glTF.exe>

Source: Microsoft Rocketbox Avatar Library, MIT licence. The clips use the same Biped skeleton as the
avatars, so they play on them directly. Each clip is converted to a GLB baked at 24 frames a second,
then repacked: rotations of the bones that move (int16), the root position (float32), one 24 fps grid.
The game builds AnimationClips from that and plays them with an AnimationMixer.
"""
import base64, json, struct, subprocess, sys, pathlib, urllib.request
import numpy as np

WORK = pathlib.Path(sys.argv[1])
FBX2GLTF = sys.argv[2]
OUT = pathlib.Path(__file__).resolve().parent.parent / 'assets' / 'characters'
RAW = 'https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/Assets/Animations/'
S, XY, XYZ = 'all_animations_max_motextr_static', 'all_animations_max_motextr_xy', 'all_animations_max_motextr_xyz'
# state name: (folder, clip without the f_/m_ prefix)
CLIPS = {
    'idle': (S, 'idle_breathe_01'), 'idle2': (S, 'idle_neutral_01'), 'idle3': (S, 'idle_neutral_02'), 'idle4': (S, 'idle_look_around_01'),
    'walk': (XY, 'walk_neutral_01'), 'walkFast': (XY, 'walk_fast_01'), 'walkSlow': (XY, 'walk_slow_01'),
    'sitDown': (XYZ, 'sit_down_chair_01'), 'standUp': (XYZ, 'sit_stand_up_chair_01'),
    'sitIdle': (S, 'sit_table_idle_neutral_01'), 'sitBreathe': (S, 'sit_table_breathe_01'), 'type': (S, 'sit_table_breathe_01'),
    'phone': (S, 'cell_phone_textmessage'), 'documents': (S, 'documentfile_idle'), 'documentsCheck': (S, 'documents_check'),
    'drink': (S, 'drink_drinking'), 'drinkIdle': (S, 'drink_idle'), 'wave': (S, 'wave_01'),
    'talk': (S, 'gestic_talk_neutral_01'), 'talk2': (S, 'gestic_talk_neutral_02'), 'listen': (S, 'gestic_listen_neutral_01'),
    'listen2': (S, 'gestic_listen_accept_01'), 'present': (S, 'gestic_presentation_left_01'), 'moderate': (S, 'moderate_01'),
    'door': (S, 'try_door_outwards'), 'knock': (S, 'knock_door'),
}


def repack(glb_path):
    """GLB animation -> compact clip: 24 fps grid, rotations of moving bones as int16, root position as float32."""
    b = glb_path.read_bytes()
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    off = 20 + n
    blen = struct.unpack('<I', b[off:off + 4])[0]
    bin_ = b[off + 8:off + 8 + blen]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]
        comp = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
        start = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        return np.frombuffer(bin_, np.float32, a['count'] * comp, start).reshape(a['count'], comp)
    an = j['animations'][0]
    dur = max(float(acc(an['samplers'][c['sampler']]['input']).max()) for c in an['channels'])
    frames = max(2, int(round(dur * 24)) + 1)
    grid = np.linspace(0, dur, frames)
    bones, quats, pos = [], [], None
    for c in an['channels']:
        node = j['nodes'][c['target']['node']].get('name', '')
        if not node.startswith('Bip01'):
            continue                                 # helpers of the exporter, not bones
        smp = an['samplers'][c['sampler']]
        t, v = acc(smp['input'])[:, 0], acc(smp['output'])
        res = np.stack([np.interp(grid, t, v[:, k]) for k in range(v.shape[1])], 1)
        if c['target']['path'] == 'rotation':
            res /= np.linalg.norm(res, axis=1, keepdims=True)
            for i in range(1, len(res)):            # keep neighbours in the same hemisphere
                if np.dot(res[i], res[i - 1]) < 0:
                    res[i] = -res[i]
            if np.abs(res - res[0]).max() < 1e-4 and node != 'Bip01':
                continue                             # never moves: the rest pose is enough
            bones.append(node.replace(' ', '_'))
            quats.append(np.round(res * 32767).astype(np.int16))
        elif c['target']['path'] == 'translation' and node == 'Bip01':
            pos = res.astype(np.float32)
    q = np.stack(quats, 1) if quats else np.zeros((frames, 0, 4), np.int16)
    out = {'d': round(dur, 4), 'n': frames, 'b': bones, 'q': base64.b64encode(q.tobytes()).decode()}
    if pos is not None:
        out['p'] = base64.b64encode(pos.tobytes()).decode()
    return out


def build(prefix):
    pack = {}
    for state, (folder, clip) in CLIPS.items():
        name = f'{prefix}_{clip}'
        fbx = WORK / f'{name}.fbx'
        if not fbx.exists():
            try:
                urllib.request.urlretrieve(RAW + f'{folder}/{name}.max.fbx', fbx)
            except Exception:
                other = ('m' if prefix == 'f' else 'f') + f'_{clip}'
                urllib.request.urlretrieve(RAW + f'{folder}/{other}.max.fbx', fbx)
        glb = WORK / f'{name}.glb'
        if not glb.exists():
            subprocess.run([FBX2GLTF, '--binary', '--anim-framerate', 'bake24', '--input', str(fbx), '--output', str(WORK / name)], check=True, capture_output=True)
        pack[state] = repack(glb)
        print(f'{prefix} {state:15s} {len(json.dumps(pack[state])) // 1024} KB, {len(pack[state]["b"])} bones, {pack[state]["n"]} frames')
    js = f'// Animation clips ({"female" if prefix == "f" else "male"}): Microsoft Rocketbox Avatar Library, MIT licence. Built by tools/build_animations.py.\n' \
         f'(window.CHARACTER_ANIM=window.CHARACTER_ANIM||{{}})[{json.dumps(prefix)}]={json.dumps(pack, separators=(",", ":"))};\n'
    (OUT / f'anim_{prefix}.js').write_text(js, encoding='utf-8')
    print('wrote', OUT / f'anim_{prefix}.js', len(js) // 1024, 'KB')


if __name__ == '__main__':
    WORK.mkdir(parents=True, exist_ok=True)
    build('f')
    build('m')
