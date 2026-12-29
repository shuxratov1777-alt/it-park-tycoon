"""Pictures of the architecture of the 3D floors from fixed spots, and checks that nothing blocks the way.

    python tools/test_arch.py [label] [--sheet]

Floor 6 first (lobby, reception, corridor, kitchen, lounge, meeting room, open office), then one
spot on every other floor. Midday light, High preset, 1280 x 720. Pictures go to tools/shots/arch/.
Problems: page errors, a floor that fails to build, a lift, room door or person's visit point that
lies inside a solid, and directory routes that do not arrive.
"""
import json, sys, pathlib, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'index.html').as_uri() + '?play=tower'
OUT = pathlib.Path(__file__).resolve().parent / 'shots' / 'arch'
OUT.mkdir(parents=True, exist_ok=True)
LABEL = next((a for a in sys.argv[1:] if not a.startswith('-')), 'after')
SPOTS = {
    '6-lobby': dict(level=6, px=0, pz=1.2, yaw=3.14159, pitch=-0.06),
    '6-lobby-back': dict(level=6, px=0, pz=6.2, yaw=0, pitch=-0.04),
    '6-corridor': dict(level=6, px=-2.66, pz=-0.54, yaw=-1.51, pitch=0.02),
    '6-corridor-up': dict(level=6, px=-4.5, pz=-0.6, yaw=-1.51, pitch=0.42),
    '6-kitchen': dict(level=6, px=7.6, pz=9.6, yaw=-1.75, pitch=-0.12),
    '6-lounge': dict(level=6, px=-8.6, pz=-0.9, yaw=-0.3, pitch=-0.18),
    '6-office': dict(level=6, px=8.6, pz=-2.0, yaw=1.2, pitch=-0.05),
    '5-office': dict(level=5, px=-12.5, pz=-1.6, yaw=-1.35, pitch=-0.06),
    '5-corridor': dict(level=5, px=-3.84, pz=-0.77, yaw=-1.2, pitch=-0.03),
    '9-lobby': dict(level=9, px=0, pz=1.2, yaw=3.14159, pitch=-0.06),
    '10-corridor': dict(level=10, px=-3.0, pz=-0.6, yaw=-1.5, pitch=-0.03),
    '11-corridor': dict(level=11, px=3.0, pz=-0.6, yaw=1.5, pitch=-0.03),
}
CHECK = """(f)=>{const out=[];
 // every room entrance, lift cabin and visit point must be walkable
 const c=Cine3D.check?Cine3D.check():null;return c}"""


def main():
    problems = []
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
        ctx = b.new_context(viewport={'width': 1280, 'height': 720}, reduced_motion='reduce')
        ctx.add_init_script("localStorage.setItem('itpark-graphics',JSON.stringify({preset:'high'}))")
        g = ctx.new_page()
        g.on('pageerror', lambda e: problems.append('page error: ' + str(e)[:200]))
        g.on('console', lambda m: m.type == 'error' and problems.append('console: ' + m.text[:200]))
        g.goto(URL)
        g.wait_for_timeout(800)
        g.evaluate("()=>{Guide.finish(true);S.walkPoint={px:0,pz:2.65,yaw:0,pitch:0,level:6,plan:2};$('walkStart').click()}")
        g.wait_for_timeout(1500)
        g.evaluate("()=>Cine3D.light('midday')")
        g.add_style_tag(content='#walkTop,#walkHelp,#use3,#reticle,#pad3{visibility:hidden!important}')
        for name, s in SPOTS.items():
            g.evaluate(f"()=>{{Cine3D.floor({s['level']});Cine3D.set({json.dumps({k: v for k, v in s.items() if k != 'level'})})}}")
            g.wait_for_timeout(900)
            g.screenshot(path=str(OUT / f'{name}-{LABEL}.png'))
        info = {}
        for level in (5, 6, 9, 10, 11):
            g.evaluate(f"()=>Cine3D.floor({level})")
            g.wait_for_timeout(500)
            r = g.evaluate("()=>Cine3D.check?Cine3D.check():null")
            info[level] = r
            if r and r.get('blocked'):
                problems.append(f'F{level} blocked: {r["blocked"][:6]}')
        # walk to every room of floor 6 with the game's own routes
        g.evaluate("()=>{Cine3D.floor(6);Cine3D.set({px:0,pz:2.65,yaw:0,pitch:0})}")
        g.wait_for_timeout(400)
        g.evaluate("()=>document.querySelector('[data-walk=directory]').click()")
        g.wait_for_timeout(300)
        rooms = g.evaluate("()=>[...document.querySelectorAll('#walkPanel [data-walk=room]')].map(b=>[b.dataset.value,b.textContent.trim()])")
        arrived = 0
        for val, text in rooms[1:]:
            g.evaluate("()=>{Cine3D.set({px:0,pz:2.65,yaw:0,pitch:0});document.querySelector('[data-walk=directory]').click()}")
            g.wait_for_timeout(200)
            g.evaluate(f"()=>document.querySelector('#walkPanel [data-walk=room][data-value=\"{val}\"]')?.click()")
            t0 = time.time()
            while time.time() - t0 < 45:   # walkers wait at doors, so wait for arrival, not for stillness
                g.wait_for_timeout(500)
                if (g.evaluate(f"()=>Cine3D.distanceToRoom({val})") or 0) < 1.6:
                    break
            d = g.evaluate(f"()=>Cine3D.distanceToRoom?Cine3D.distanceToRoom({val}):0")
            if d is not None and d > 1.6:
                problems.append(f'route to "{text}" stopped {d:.1f} m away')
            else:
                arrived += 1
        b.close()
    print(json.dumps({'label': LABEL, 'rooms_reached': f'{arrived}/{len(rooms) - 1}', 'floors': info, 'problems': problems}, indent=1))
    if '--sheet' in sys.argv:
        from PIL import Image, ImageDraw
        names = list(SPOTS)
        cols = 3
        o = Image.new('RGB', (cols * 640, ((len(names) + cols - 1) // cols) * 360))
        for i, n in enumerate(names):
            im = Image.open(OUT / f'{n}-{LABEL}.png').resize((640, 360))
            ImageDraw.Draw(im).text((6, 4), n, fill='red')
            o.paste(im, ((i % cols) * 640, (i // cols) * 360))
        o.save(OUT / f'sheet-{LABEL}.jpg', quality=82)
    return problems


if __name__ == '__main__':
    sys.exit(1 if main() else 0)
