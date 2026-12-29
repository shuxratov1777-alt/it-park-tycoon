"""Reflections and glass under every graphics preset: pictures, flicker, movement and frame time.

    python tools/test_reflections.py [presets] [--sheet]

For each preset: waits until the reflection probes of the floor are captured, takes pictures at
fixed spots (glass corridor, office windows, lift lobby floor and doors, kitchen steel, meeting
room), checks that a still camera gives a still picture (no flicker), walks through a corridor,
a lift ride and into rooms with the game's own routes, and measures the frame time with the GPU
waited for (Render.bench). Pictures go to tools/shots/reflections/.
"""
import json, sys, pathlib
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'index.html').as_uri() + '?play=tower'
OUT = pathlib.Path(__file__).resolve().parent / 'shots' / 'reflections'
OUT.mkdir(parents=True, exist_ok=True)
args = [a for a in sys.argv[1:] if not a.startswith('-')]
PRESETS = args[0].split(',') if args else ['low', 'medium', 'high', 'ultra']
SPOTS = {
    'corridor': dict(level=5, px=-3.84, pz=-0.77, yaw=-1.25, pitch=-0.08),
    'windows': dict(level=5, px=-12.5, pz=-1.6, yaw=-1.35, pitch=-0.1),
    'lobby': dict(level=6, px=0.4, pz=0.9, yaw=3.0, pitch=-0.3),
    'lift': dict(level=6, px=0.6, pz=3.9, yaw=1.45, pitch=-0.12),
    'kitchen': dict(level=6, px=7.3, pz=9.0, yaw=-1.9, pitch=-0.3),
    'floor': dict(level=6, px=0, pz=5.6, yaw=0, pitch=-0.42),
}


def shot(g, name):
    f = OUT / name
    g.screenshot(path=str(f))
    return f


def main():
    problems, res = [], {}
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
        for preset in PRESETS:
            ctx = b.new_context(viewport={'width': 1280, 'height': 720}, reduced_motion='reduce')
            ctx.add_init_script(f"localStorage.setItem('itpark-graphics',JSON.stringify({{preset:'{preset}'}}))")
            g = ctx.new_page()
            g.on('pageerror', lambda e: problems.append(f'{preset} page error: ' + str(e)[:200]))
            g.on('console', lambda m: m.type == 'error' and problems.append(f'{preset} console: ' + m.text[:200]))
            g.goto(URL)
            g.wait_for_timeout(800)
            g.evaluate("()=>{Guide.finish(true);S.walkPoint={px:0,pz:2.65,yaw:0,pitch:0,level:6,plan:2};$('walkStart').click()}")
            g.wait_for_timeout(1200)
            g.evaluate("()=>Cine3D.light('midday')")
            g.add_style_tag(content='#walkTop,#walkHelp,#use3,#reticle,#pad3{visibility:hidden!important}')
            r = {'probes': {}, 'ms': {}}
            for name, s in SPOTS.items():
                g.evaluate(f"()=>{{Cine3D.floor({s['level']});Cine3D.set({json.dumps({k: v for k, v in s.items() if k != 'level'})})}}")
                for _ in range(40):           # probes are captured a face per frame
                    g.wait_for_timeout(250)
                    pr = g.evaluate("()=>Cine3D.probes()")
                    if not pr or pr['count'] == 0 or pr['ready'] == pr['count']:
                        break
                r['probes'][s['level']] = pr
                g.wait_for_timeout(500)
                shot(g, f'{name}-{preset}.png')
                r['ms'][name] = g.evaluate("()=>Render.bench?(Render.bench(10),Render.bench(40)):null")
            # flicker: a still camera on reflective glass and floor must give the same picture
            g.evaluate("()=>{Cine3D.floor(5);Cine3D.set({px:-3.84,pz:-0.77,yaw:-1.25,pitch:-0.08})}")
            for _ in range(160):              # all probes captured, then let the eye adaptation settle
                g.wait_for_timeout(250)
                pr = g.evaluate("()=>Cine3D.probes()")
                if not pr or pr['ready'] == pr['count']:
                    break
            g.wait_for_timeout(3500)
            frames = []
            for i in range(4):
                frames.append(np.asarray(Image.open(shot(g, f'still-{i}-{preset}.png')).convert('L'), np.int16)[100:620, 100:1180])
                g.wait_for_timeout(250)
            changed = max(float((np.abs(frames[i] - frames[i + 1]) > 10).mean()) for i in range(3))
            r['flicker'] = round(changed, 4)
            if changed > .03:
                problems.append(f'{preset}: {changed:.1%} of a still picture changes between frames')
            # movement: corridor walk, a lift ride, routes into an office and a meeting room
            g.evaluate("()=>{Cine3D.floor(6);Cine3D.set({px:0,pz:2.65,yaw:0,pitch:0})}")
            g.wait_for_timeout(400)
            for room in ('Accounting', 'Meeting room'):
                g.evaluate("()=>document.querySelector('[data-walk=directory]').click()")
                g.wait_for_timeout(200)
                v = g.evaluate(f"()=>{{const b=[...document.querySelectorAll('#walkPanel [data-walk=room]')].find(b=>b.textContent.includes({json.dumps(room)}));if(b){{b.click();return +b.dataset.value}}return null}}")
                for i in range(70):
                    g.wait_for_timeout(400)
                    if i == 6:
                        shot(g, f'walk-{room[:7].strip().lower()}-{preset}.png')
                    if v is None or (g.evaluate(f"()=>Cine3D.distanceToRoom({v})") or 0) < .5:
                        break
                g.evaluate("()=>document.querySelector('#walkPanel [data-walk=back]')?.click()")
            g.evaluate("()=>{Cine3D.set({px:0,pz:2.65,yaw:0,pitch:0});document.querySelector('[data-walk=directory]').click()}")
            g.wait_for_timeout(200)
            g.evaluate("()=>document.querySelector('#walkPanel [data-walk=liftRoute]')?.click()")
            for _ in range(40):
                g.wait_for_timeout(300)
                if g.evaluate("()=>!!document.querySelector('#walkPanel [data-walk=ride]')"):
                    break
            g.evaluate("()=>document.querySelector('#walkPanel [data-walk=ride][data-value=\"5\"]')?.click()")
            g.wait_for_timeout(1100)
            shot(g, f'lift-ride-{preset}.png')
            g.wait_for_timeout(2000)
            r['after_lift_floor'] = g.evaluate("()=>Cine3D.get().level")
            if r['after_lift_floor'] != 5:
                problems.append(f'{preset}: lift ride did not arrive on floor 5')
            r['stats'] = g.evaluate("()=>Render.stats()")
            res[preset] = r
            ctx.close()
        b.close()
    print(json.dumps({'results': res, 'problems': problems}, indent=1))
    if '--sheet' in sys.argv:
        from PIL import ImageDraw
        names = list(SPOTS)
        o = Image.new('RGB', (len(PRESETS) * 480, len(names) * 270))
        for c, preset in enumerate(PRESETS):
            for rr, n in enumerate(names):
                f = OUT / f'{n}-{preset}.png'
                if f.exists():
                    im = Image.open(f).resize((480, 270))
                    ImageDraw.Draw(im).text((6, 4), f'{n} · {preset}', fill='red')
                    o.paste(im, (c * 480, rr * 270))
        o.save(OUT / 'sheet.jpg', quality=82)
    return problems


if __name__ == '__main__':
    sys.exit(1 if main() else 0)
