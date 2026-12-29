"""Pictures of the PBR materials under morning, afternoon and evening (artificial) light.

    python tools/test_materials.py [preset] [--sheet]

Spots are chosen so that every material of js/materials.js is on screen at least once:
oak and fabric (desk), walnut and leather (meeting room), concrete, steel and marble (lift lobby),
tiles and steel (kitchen), glass, aluminium and paint (corridor), fabric (lounge), carpet everywhere.
Pictures go to tools/shots/materials/. Shader errors and page errors are problems.
"""
import json, sys, pathlib, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'index.html').as_uri() + '?play=tower'
OUT = pathlib.Path(__file__).resolve().parent / 'shots' / 'materials'
OUT.mkdir(parents=True, exist_ok=True)
PRESET = next((a for a in sys.argv[1:] if not a.startswith('-')), 'high')
LIGHTS = ['morning', 'afternoon', 'evening']
SPOTS = {
    'desk': dict(level=5, px=-16.2, pz=-3.0, yaw=0, pitch=-0.5),
    'office': dict(level=5, px=-12.5, pz=-1.6, yaw=-1.35, pitch=-0.12),
    'lobby': dict(level=6, px=0, pz=3.4, yaw=0.35, pitch=-0.32),
    'kitchen': dict(level=6, px=7.3, pz=9.0, yaw=-1.9, pitch=-0.28),
    'corridor': dict(level=5, px=-3.84, pz=-0.77, yaw=-1.2, pitch=-0.05),
    'lounge': dict(level=6, px=-8.6, pz=-0.9, yaw=-0.6, pitch=-0.25),
}


def main():
    problems, shots = [], []
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
        ctx = b.new_context(viewport={'width': 1280, 'height': 720}, reduced_motion='reduce')
        ctx.add_init_script(f"localStorage.setItem('itpark-graphics',JSON.stringify({{preset:'{PRESET}'}}))")
        g = ctx.new_page()
        g.on('pageerror', lambda e: problems.append('page error: ' + str(e)[:200]))
        g.on('console', lambda m: m.type == 'error' and problems.append('console: ' + m.text[:200]))
        g.goto(URL)
        g.wait_for_timeout(800)
        ok = g.evaluate("()=>Materials.ready&&Materials.names.length")
        if not ok:
            problems.append('material maps did not load')
        g.evaluate("()=>{Guide.finish(true);S.walkPoint={px:0,pz:2.65,yaw:0,pitch:0,level:6,plan:2};$('walkStart').click()}")
        g.wait_for_timeout(1500)
        g.add_style_tag(content='#walkTop,#walkHelp,#use3,#reticle,#pad3{visibility:hidden!important}')
        for light in LIGHTS:
            g.evaluate(f"()=>Cine3D.light('{light}')")
            for name, s in SPOTS.items():
                g.evaluate(f"()=>{{Cine3D.floor({s['level']});Cine3D.set({json.dumps({k: v for k, v in s.items() if k != 'level'})})}}")
                g.wait_for_timeout(900)
                f = OUT / f'{name}-{light}-{PRESET}.png'
                g.screenshot(path=str(f))
                shots.append(f)
            # a meeting room: walk there with the game's own route and look at the table
            g.evaluate("()=>{Cine3D.floor(5);Cine3D.set({px:-3.84,pz:-0.77,yaw:-1.47,pitch:0});document.querySelector('[data-walk=directory]').click()}")
            g.wait_for_timeout(300)
            g.evaluate("()=>{const b=[...document.querySelectorAll('#walkPanel [data-walk=room]')].find(b=>/Meeting room/.test(b.textContent));b&&b.click()}")
            t0 = time.time()
            last = None
            while time.time() - t0 < 25:
                g.wait_for_timeout(500)
                pose = g.evaluate("()=>Cine3D.get()")
                if last and abs(pose['px'] - last['px']) + abs(pose['pz'] - last['pz']) < 1e-4:
                    break
                last = pose
            g.evaluate("()=>{document.querySelector('#walkPanel [data-walk=back]')?.click();Cine3D.set({pitch:-0.35})}")
            g.wait_for_timeout(700)
            f = OUT / f'meeting-{light}-{PRESET}.png'
            g.screenshot(path=str(f))
            shots.append(f)
        stats = g.evaluate("()=>Render.stats()")
        b.close()
    print(json.dumps({'preset': PRESET, 'shots': len(shots), 'stats': stats, 'problems': problems}, indent=1))
    if '--sheet' in sys.argv:
        from PIL import Image, ImageDraw
        names = list(SPOTS) + ['meeting']
        o = Image.new('RGB', (len(LIGHTS) * 640, len(names) * 360))
        for c, light in enumerate(LIGHTS):
            for r, n in enumerate(names):
                im = Image.open(OUT / f'{n}-{light}-{PRESET}.png').resize((640, 360))
                ImageDraw.Draw(im).text((6, 4), f'{n} · {light}', fill='red')
                o.paste(im, (c * 640, r * 360))
        o.save(OUT / f'sheet-{PRESET}.jpg', quality=82)
    return problems


if __name__ == '__main__':
    sys.exit(1 if main() else 0)
