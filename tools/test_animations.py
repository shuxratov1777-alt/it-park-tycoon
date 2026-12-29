"""Every animation of the realistic people, in the real floors: pictures over time and measurements.

    python tools/test_animations.py [--sheet]

For each state a person is made to do it (Cine3D.animate) and photographed three times over two
seconds. Measured: toes on the floor when standing (no floating or sinking), the pelvis on the seat
when sitting, the walk clip played at the speed the person moves (no foot sliding). Pictures go to
tools/shots/animations/.
"""
import json, math, sys, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'index.html').as_uri() + '?play=tower'
OUT = pathlib.Path(__file__).resolve().parent / 'shots' / 'animations'
OUT.mkdir(parents=True, exist_ok=True)
STATES = ['idle', 'talk', 'listen', 'wave', 'handshake', 'phone', 'documents', 'documentsCheck', 'drink', 'present', 'door', 'press']


def frame_person(g, x, dist=2.3, eye=1.4, look=.95, side=.5):
    fx, fz = math.sin(x['yaw']), math.cos(x['yaw'])
    cx, cz = x['x'] + fx * dist - fz * side, x['z'] + fz * dist + fx * side
    yaw = math.atan2(cx - x['x'], cz - x['z'])      # the camera looks along -(sin yaw, cos yaw)
    g.evaluate(f"()=>Cine3D.set({{px:{cx},pz:{cz},yaw:{yaw},pitch:{math.atan2(look - eye, dist)},y:{eye}}})")


def person(g, name):
    return next(q for q in g.evaluate("()=>Cine3D.people()") if q['name'] == name)


def main():
    problems, info = [], {}
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
        ctx = b.new_context(viewport={'width': 1280, 'height': 720})
        ctx.add_init_script("localStorage.setItem('itpark-graphics',JSON.stringify({preset:'high'}))")
        g = ctx.new_page()
        g.on('pageerror', lambda e: problems.append('page error: ' + str(e)[:200]))
        g.on('console', lambda m: m.type == 'error' and problems.append('console: ' + m.text[:200]))
        g.goto(URL)
        g.wait_for_timeout(800)
        g.evaluate("()=>{Guide.finish(true);S.walkPoint={px:0,pz:2.65,yaw:0,pitch:0,level:6,plan:2};$('walkStart').click()}")
        ppl = []
        for _ in range(80):
            g.wait_for_timeout(500)
            ppl = g.evaluate("()=>Cine3D.people()")
            if ppl and all(x['anim'] for x in ppl):
                break
        info['animated'] = f"{sum(1 for x in ppl if x['anim'])}/{len(ppl)}"
        if not ppl or not all(x['anim'] for x in ppl):
            problems.append('not every person is animated: ' + str([x['name'] for x in ppl if not x['anim']][:5]))
        g.evaluate("()=>Cine3D.light('midday')")
        g.add_style_tag(content='#walkTop,#walkHelp,#use3,#reticle,#pad3{visibility:hidden!important}')
        who = next((x for x in ppl if x['anim'] and not x['seat'] and x['speed'] < .05), None) or next(x for x in ppl if x['anim'])
        info['performer'] = who['name']
        spot = {'x': 0, 'z': 4.4, 'yaw': math.pi}          # the lobby of floor 6, facing the camera
        for st in STATES:
            g.evaluate(f"()=>Cine3D.animate({json.dumps(who['name'])},{json.dumps(st)},{json.dumps(spot)})")
            frame_person(g, {**spot})
            feet = []
            for k in range(3):
                g.wait_for_timeout(700)
                g.screenshot(path=str(OUT / f'{st}-{k}.png'))
                x = person(g, who['name'])
                feet.append(x['feet'])
                if x['feet'] is not None and not (-.04 <= x['feet'] <= .07):
                    problems.append(f'{st}: toes at {x["feet"]} m (floating or sinking)')
            info.setdefault('states', {})[st] = {'clip': x['anim'], 'feet': feet}
            if x['anim'] is None:
                problems.append(f'{st}: no clip')
        # face: the three moods, close up (expressions on the head bones; blinking runs all the time)
        for mood in ['calm', 'happy', 'cross', 'unsure']:
            g.evaluate(f"()=>Cine3D.animate({json.dumps(who['name'])},'idle',{json.dumps({**spot, 'mood': mood})})")
            g.evaluate("()=>Cine3D.set({px:0,pz:3.75,yaw:Math.PI,pitch:-.02,y:1.5})")
            g.wait_for_timeout(1500)
            g.screenshot(path=str(OUT / f'face-{mood}.png'), clip={'x': 440, 'y': 60, 'width': 400, 'height': 400})
            if mood != 'calm':
                from PIL import Image, ImageChops
                diff = ImageChops.difference(Image.open(OUT / 'face-calm.png').convert('L'), Image.open(OUT / f'face-{mood}.png').convert('L'))
                changed = sum(1 for v in diff.getdata() if v > 12)
                info.setdefault('face_pixels_changed', {})[mood] = changed
                if changed < 150:
                    problems.append(f'face: {mood} barely differs from calm ({changed} px)')
            if person(g, who['name'])['mood'] != mood:
                problems.append(f'face: mood {mood} not applied')
        g.evaluate(f"()=>Cine3D.animate({json.dumps(who['name'])},null)")
        # sitting: a person with a chair; the pelvis must sit on the seat
        seated = [q for q in g.evaluate("()=>Cine3D.people()") if q['seat']]
        info['with_chairs'] = len(seated)
        if seated:
            s0 = seated[0]
            g.evaluate(f"()=>Cine3D.animate({json.dumps(s0['name'])},'type')")
            st0 = s0['seat']                                  # a side view of the chair
            fx, fz = math.sin(st0['yaw']), math.cos(st0['yaw'])
            cx, cz = st0['x'] + fz * 1.7 + fx * .5, st0['z'] - fx * 1.7 + fz * .5
            g.evaluate(f"()=>Cine3D.set({{px:{cx},pz:{cz},yaw:{math.atan2(st0['x'] - cx, st0['z'] - cz)},pitch:-.25,y:1.45}})")
            g.wait_for_timeout(4500)
            g.screenshot(path=str(OUT / 'sit-type.png'))
            x = person(g, s0['name'])
            info['sitting'] = {'name': x['name'], 'clip': x['anim'], 'seated': x['seated'], 'pelvis': x['pelvis']}
            if not x['seated'] or not (.4 <= x['pelvis'] <= .8):
                problems.append(f"sitting: pelvis at {x['pelvis']} m, seated={x['seated']}")
            g.evaluate(f"()=>Cine3D.animate({json.dumps(s0['name'])},'idle')")
            for k in range(3):
                g.wait_for_timeout(700)
                g.screenshot(path=str(OUT / f'stand-up-{k}.png'))
            x = person(g, s0['name'])
            info['stood_up'] = {'clip': x['anim'], 'seated': x['seated'], 'feet': x['feet']}
            g.evaluate(f"()=>Cine3D.animate({json.dumps(s0['name'])},null)")
        else:
            problems.append('nobody has a chair')
        # walking: the clip's rate times its natural speed must equal the person's speed
        walkers = []
        for _ in range(40):
            g.wait_for_timeout(300)
            walkers = [q for q in g.evaluate("()=>Cine3D.people()") if q['walking'] and q['anim'] and q['anim'] == 'walk']
            if walkers:
                break
        if walkers:
            w = walkers[0]
            frame_person(g, w, dist=4.0, side=.2)
            for k in range(3):
                g.wait_for_timeout(250)
                g.screenshot(path=str(OUT / f'walk-{k}.png'))
            spd = w['speed'] or 1.1
            slide = abs(w['rate'] * w['walkSpeed'] - spd)
            info['walking'] = {'name': w['name'], 'speed': spd, 'clip_speed': w['walkSpeed'], 'rate': w['rate'], 'mismatch_m_s': round(slide, 3), 'feet': w['feet']}
            if slide > .12:
                problems.append(f'walking: clip moves {w["rate"] * w["walkSpeed"]:.2f} m/s, person {spd:.2f} m/s (feet slide)')
        else:
            problems.append('nobody walked during the test')
        info['frame_ms'] = g.evaluate("()=>Render.stats?Render.stats().frame:null") if g.evaluate("()=>typeof Render!=='undefined'") else None
        b.close()
    print(json.dumps({'info': info, 'problems': problems}, indent=1))
    if '--sheet' in sys.argv:
        from PIL import Image, ImageDraw
        names = [f'{s}-1' for s in STATES] + ['sit-type', 'stand-up-0', 'stand-up-2', 'walk-0', 'walk-2'] + [f'face-{m}' for m in ['calm', 'happy', 'cross', 'unsure']]
        o = Image.new('RGB', (5 * 384, ((len(names) + 4) // 5) * 216))
        for i, n in enumerate(names):
            f = OUT / f'{n}.png'
            if f.exists():
                im = Image.open(f).resize((384, 216))
                ImageDraw.Draw(im).text((6, 4), n, fill='red')
                o.paste(im, ((i % 5) * 384, (i // 5) * 216))
        o.save(OUT / 'sheet.jpg', quality=84)
    return problems


if __name__ == '__main__':
    sys.exit(1 if main() else 0)
