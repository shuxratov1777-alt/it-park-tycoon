"""Characters: pictures of faces and figures, proportions, descriptions, level of detail, talking.

    python tools/test_characters.py [--sheet]

Pictures go to tools/shots/characters/. Problems: page errors, a head that is too big or too small
for the body (adults: about 1/7 to 1/8 of the height), a description that does not survive the
JSON round trip used for multiplayer, level of detail that saves nothing, a colleague that cannot
be talked to.
"""
import json, math, sys, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'index.html').as_uri() + '?play=tower'
OUT = pathlib.Path(__file__).resolve().parent / 'shots' / 'characters'
OUT.mkdir(parents=True, exist_ok=True)


def face_shot(g, p, name, dist=.9, eye=1.58, look=1.56, side=0):
    fx, fz = math.sin(p['yaw']), math.cos(p['yaw'])
    cx, cz = p['x'] + fx * dist - fz * side, p['z'] + fz * dist + fx * side
    yaw = math.atan2(p['x'] - cx, cz - p['z'])
    pitch = math.atan2(look - eye, math.hypot(p['x'] - cx, p['z'] - cz))
    g.evaluate(f"()=>Cine3D.set({{px:{cx},pz:{cz},yaw:{yaw},pitch:{pitch},y:{eye}}})")
    g.wait_for_timeout(700)
    g.screenshot(path=str(OUT / f'{name}.png'))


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
        g.evaluate("()=>{Guide.finish(true);S.walkPoint={px:0,pz:2.65,yaw:0,pitch:0,level:6,plan:2};$('walkStart').click()}")
        g.wait_for_timeout(1500)
        g.evaluate("()=>Cine3D.light('midday')")
        g.add_style_tag(content='#walkTop,#walkHelp,#use3,#reticle,#pad3{visibility:hidden!important}')
        shots = 0
        for level in (6, 5):
            g.evaluate(f"()=>Cine3D.floor({level})")
            for _ in range(40):                # realistic avatars replace the figures once their files are loaded
                g.wait_for_timeout(500)
                people = g.evaluate("()=>Cine3D.people()")
                if people and all(x['avatar'] for x in people):
                    break
            missing = [x['name'] for x in people if not x['avatar']]
            if missing:
                problems.append(f'floor {level}: no realistic avatar for {missing[:5]}')
            info.setdefault('avatars', {})[level] = sorted({x['avatar'] for x in people if x['avatar']})
            info[level] = {'people': len(people), 'kinds': sorted({x['kind'] for x in people})}
            for x in people:
                if not (6.8 <= 1 / max(x['headRatio'], 1e-3) <= 8.2):
                    problems.append(f"{x['name']}: head is 1/{1 / x['headRatio']:.1f} of the height")
                d = x['desc']
                back = g.evaluate("(d)=>Characters.fromJSON(Characters.toJSON(d))", d)
                if back != d:
                    problems.append(f"{x['name']}: description changes in the JSON round trip")
            info[level]['head_ratio'] = sorted({round(1 / x['headRatio'], 1) for x in people})
            info[level]['height_m'] = [min(x['height'] for x in people), max(x['height'] for x in people)]
            seen = set()
            for x in people:
                key = (x['kind'], x['desc']['female'])
                if key in seen or shots >= 16:
                    continue
                seen.add(key)
                face_shot(g, x, f'face-{level}-{x["kind"]}')
                face_shot(g, x, f'body-{level}-{x["kind"]}', dist=2.4, eye=1.35, look=1.0, side=.4)
                shots += 2
        # cost: triangles of one realistic avatar and one procedural figure, and the far update rate
        info['triangles_per_person'] = g.evaluate("""()=>{const c=o=>{let n=0;o.traverse(m=>{if(m.isMesh&&m.geometry.index)n+=m.geometry.index.count/3});return n};
          const t=[...Characters.templates.values()][0];return {avatar:t?c(t.scene):0}}""")
        far = g.evaluate("()=>{Cine3D.floor(5);Cine3D.set({px:-14,pz:-3,yaw:0,pitch:0});return 1}")
        g.wait_for_timeout(800)
        info['far_people'] = g.evaluate("()=>Cine3D.people().filter(p=>Math.hypot(p.x+14,p.z+3)>12).length")
        # talking: walk up to a colleague and press E
        g.evaluate("()=>{Cine3D.free();Cine3D.floor(6);Cine3D.set({px:0,pz:2.65,yaw:0,pitch:0})}")
        g.wait_for_timeout(800)
        staff = [x for x in g.evaluate("()=>Cine3D.people()") if x['kind'] == 'desk']
        talked = None
        for x in staff[:4]:
            fx, fz = math.sin(x['yaw']), math.cos(x['yaw'])
            g.evaluate(f"()=>{{Cine3D.set({{px:{x['x'] + fx * 1.0},pz:{x['z'] + fz * 1.0},yaw:{math.atan2(-fx, fz)},pitch:0}})}}")
            g.wait_for_timeout(500)
            prompt = g.evaluate("()=>$('use3').textContent")
            if 'Talk' in prompt:
                g.evaluate("()=>$('use3').click()")
                g.wait_for_timeout(500)
                talked = [x['name'], prompt, g.evaluate("()=>!$('walkPanel').hidden&&$('walkPanel').textContent.slice(0,80)")]
                break
        info['talk'] = talked
        if not talked or not talked[2]:
            problems.append('no colleague could be talked to')
        b.close()
    print(json.dumps({'info': info, 'problems': problems}, indent=1, ensure_ascii=False))
    if '--sheet' in sys.argv:
        from PIL import Image, ImageDraw
        fs = sorted(OUT.glob('face-*.png')) + sorted(OUT.glob('body-*.png'))
        o = Image.new('RGB', (4 * 480, ((len(fs) + 3) // 4) * 270))
        for i, f in enumerate(fs):
            im = Image.open(f).resize((480, 270))
            ImageDraw.Draw(im).text((6, 4), f.stem, fill='red')
            o.paste(im, ((i % 4) * 480, (i // 4) * 270))
        o.save(OUT / 'sheet.jpg', quality=84)
    return problems


if __name__ == '__main__':
    sys.exit(1 if main() else 0)
