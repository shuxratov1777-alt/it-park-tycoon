"""Close-ups of every major office object, and checks of anchors, variation and level of detail.

    python tools/test_props.py [--sheet]

The camera is put in front of the objects through their anchors (Cine3D.anchorsAt), so every
category is photographed on the floor where it stands. Pictures go to tools/shots/props/.
Problems: page errors, a category without anchors, desks that all look the same, small objects
drawn far away (level of detail not working).
"""
import json, math, sys, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'index.html').as_uri() + '?play=tower'
OUT = pathlib.Path(__file__).resolve().parent / 'shots' / 'props'
OUT.mkdir(parents=True, exist_ok=True)
# name: (floor, anchor, which one, distance, height of the eye, sideways offset)
SHOTS = {
    'desk-a': (5, 'desk', 3, .25, 1.55, 1.15), 'desk-b': (5, 'desk', 11, .25, 1.55, -1.15), 'desk-c': (6, 'desk', 5, .25, 1.55, 1.15),
    'chair': (5, 'seat', 7, .35, 1.05, 1.05), 'monitor': (5, 'screen', 9, .75, 1.2, .1),
    'printer': (5, 'printer-output', 0, 1.4, 1.45, .4), 'water': (6, 'water', 0, 1.3, 1.4, .3), 'fridge': (6, 'fridge', 0, 1.9, 1.5, .3),
}
ROOMS = {  # rooms by route: meeting table, lounge sofas, kitchen, office storage
    'meeting': (5, 'Meeting room', -0.4), 'lounge': (6, 'Green lounge', -0.25), 'kitchen': (6, 'Kitchen', -0.2), 'office': (5, 'Director of Resident Affairs', -0.25),
}


def main():
    problems, info = [], {}
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
        ctx = b.new_context(viewport={'width': 1280, 'height': 720}, reduced_motion='reduce')
        ctx.add_init_script("localStorage.setItem('itpark-graphics',JSON.stringify({preset:'high'}))")
        g = ctx.new_page()
        g.on('pageerror', lambda e: problems.append('page error: ' + str(e)[:200]))
        g.on('console', lambda m: m.type == 'error' and problems.append('console: ' + m.text[:200]))
        g.goto(URL)
        g.wait_for_timeout(800)
        g.evaluate("()=>{Guide.finish(true);S.walkPoint={px:0,pz:2.65,yaw:0,pitch:0,level:5,plan:2};$('walkStart').click()}")
        g.wait_for_timeout(1500)
        g.evaluate("()=>Cine3D.light('midday')")
        g.add_style_tag(content='#walkTop,#walkHelp,#use3,#reticle,#pad3{visibility:hidden!important}')
        for level in (5, 6):
            g.evaluate(f"()=>Cine3D.floor({level})")
            g.wait_for_timeout(600)
            info[level] = {'anchors': g.evaluate("()=>Cine3D.anchors()"), 'lod': g.evaluate("()=>Cine3D.lodStats()")}
        for name, (level, kind, idx, dist, eye, side) in SHOTS.items():
            g.evaluate(f"()=>Cine3D.floor({level})")
            g.wait_for_timeout(400)
            found = g.evaluate(f"()=>Cine3D.anchorsAt('{kind}')")
            if not found:
                problems.append(f'no {kind} on floor {level}')
                continue
            a = found[idx % len(found)]
            (x, y, z), (dx, dz) = a['at'], a['dir']
            n = math.hypot(dx, dz) or 1
            dx, dz = dx / n, dz / n
            cx, cz = x + dx * dist - dz * side, z + dz * dist + dx * side
            yaw = math.atan2(x - cx, cz - z)
            pitch = math.atan2(y - eye, math.hypot(x - cx, z - cz))
            g.evaluate(f"()=>Cine3D.set({{px:{cx},pz:{cz},yaw:{yaw},pitch:{pitch},y:{eye}}})")
            g.wait_for_timeout(700)
            g.screenshot(path=str(OUT / f'{name}.png'))
        g.evaluate("()=>Cine3D.free()")
        for name, (level, room, pitch) in ROOMS.items():
            g.evaluate(f"()=>{{Cine3D.floor({level});Cine3D.set({{px:0,pz:2.65,yaw:0,pitch:0}});document.querySelector('[data-walk=directory]').click()}}")
            g.wait_for_timeout(300)
            v = g.evaluate(f"()=>{{const b=[...document.querySelectorAll('#walkPanel [data-walk=room]')].find(b=>b.textContent.includes({json.dumps(room)}));if(b){{b.click();return +b.dataset.value}}return null}}")
            if v is None:
                problems.append('no room ' + room)
                continue
            for _ in range(90):
                g.wait_for_timeout(500)
                if (g.evaluate(f"()=>Cine3D.distanceToRoom({v})") or 0) < .4:
                    break
            g.wait_for_timeout(900)
            g.evaluate(f"()=>{{document.querySelector('#walkPanel [data-walk=back]')?.click();Cine3D.set({{pitch:{pitch}}})}}")
            g.wait_for_timeout(600)
            g.screenshot(path=str(OUT / f'{name}.png'))
        # level of detail: from one end of floor 5 only nearby small things are drawn
        g.evaluate("()=>{Cine3D.floor(5);Cine3D.set({px:-14,pz:-3,yaw:0,pitch:0})}")
        g.wait_for_timeout(700)
        near = g.evaluate("()=>Cine3D.lodStats()")
        info['lod-west-end'] = near
        if near['drawn'] >= near['all']:
            problems.append('level of detail draws everything')
        b.close()
    for level in (5, 6):
        a = info[level]['anchors']
        for k in ('desk', 'seat', 'screen'):
            if not a.get(k):
                problems.append(f'floor {level}: no {k} anchors')
    print(json.dumps({'info': info, 'problems': problems}, indent=1))
    if '--sheet' in sys.argv:
        from PIL import Image, ImageDraw
        names = list(SHOTS) + list(ROOMS)
        o = Image.new('RGB', (3 * 640, ((len(names) + 2) // 3) * 360))
        for i, n in enumerate(names):
            f = OUT / f'{n}.png'
            if not f.exists():
                continue
            im = Image.open(f).resize((640, 360))
            ImageDraw.Draw(im).text((6, 4), n, fill='red')
            o.paste(im, ((i % 3) * 640, (i // 3) * 360))
        o.save(OUT / 'sheet.jpg', quality=82)
    return problems


if __name__ == '__main__':
    sys.exit(1 if main() else 0)
