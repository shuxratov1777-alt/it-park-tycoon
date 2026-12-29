"""Screenshots and frame rate of the 3D view at fixed camera positions.

    python tools/test_render.py                 # this folder, every graphics preset
    python tools/test_render.py <game folder> before   # another copy (for example the old commit)

The camera is placed through S.walkPoint, which every version of the game reads,
so before and after pictures come from the same spot. Frame rate is measured
with vsync off: frames drawn in 4 seconds of real time at 1280 x 720,
with the GPU waited for after every frame.
"""
import json, sys, pathlib, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parent.parent
LABEL = sys.argv[2] if len(sys.argv) > 2 else 'after'
FAST = '--fast' in sys.argv
sys.argv = [a for a in sys.argv if a != '--fast']
OUT = pathlib.Path(__file__).resolve().parent / 'shots' / 'render'
OUT.mkdir(parents=True, exist_ok=True)
URL = (ROOT / 'index.html').as_uri() + '?play=tower'
SPOTS = {
    'lobby6': dict(px=0, pz=2.65, yaw=0, pitch=-0.04, level=6),
    'office5': dict(px=-12.5, pz=-1.6, yaw=-1.35, pitch=-0.06, level=5),
    'desk5': dict(px=-16.2, pz=-3.4, yaw=0, pitch=-0.12, level=5),
    'corridor5': dict(px=-3.84, pz=-0.77, yaw=-1.47, pitch=-0.03, level=5),
    'kitchen6': dict(px=7.4, pz=8.6, yaw=-2.07, pitch=-0.12, level=6),
    'corridor6': dict(px=-2.66, pz=-0.54, yaw=-1.51, pitch=-0.03, level=6),
    'lounge6': dict(px=-8.6, pz=-0.9, yaw=-0.6, pitch=-0.08, level=6),
}
COUNT = """(()=>{const raf=window.requestAnimationFrame.bind(window),px=new Uint8Array(4);window.__frames=0;
 window.requestAnimationFrame=cb=>raf(t=>{cb(t);window.__frames++;
  const c=document.getElementById('walkCanvas'),gl=c&&(c.getContext('webgl2')||c.getContext('webgl'));
  if(gl)gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)})})()"""
# Each animation frame waits for the GPU (one pixel is read back), so frames per second
# are real frame times for both the old and the new game, measured the same way.


def run():
    res = {}
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist',
                                    '--disable-gpu-vsync', '--disable-frame-rate-limit'])
        presets = [None]
        if LABEL == 'after':
            presets = (sys.argv[3].split(',') if len(sys.argv) > 3 else ['low', 'medium', 'high', 'ultra'])
        for preset in presets:
            ctx = b.new_context(viewport={'width': 1280, 'height': 720}, reduced_motion='reduce')
            ctx.add_init_script(COUNT)
            if preset:
                ctx.add_init_script(f"try{{localStorage.setItem('itpark-graphics',JSON.stringify({{preset:'{preset}'}}))}}catch(e){{}}")
            g = ctx.new_page()
            errors = []
            g.on('pageerror', lambda e: errors.append(str(e)))
            g.goto(URL)
            g.wait_for_timeout(700)
            tag = LABEL + ('-' + preset if preset else '')
            res[tag] = {}
            for name, spot in SPOTS.items():
                g.evaluate("(s)=>{if($('walk3d').open)$('walk3d').close();Guide.finish&&Guide.finish(true);S.walkPoint={...s,plan:2};$('walkStart').click()}", spot)
                g.wait_for_timeout(1500)
                g.evaluate("()=>{$('walkTop').style.visibility='hidden';const h=$('walkHelp');if(h)h.style.visibility='hidden';const u=$('use3');if(u)u.style.visibility='hidden'}")
                g.wait_for_timeout(300)
                g.screenshot(path=str(OUT / f'{name}-{tag}.png'))
                if FAST:
                    continue
                g.wait_for_timeout(1500)   # shaders compiled, first shadow maps drawn
                f0 = g.evaluate('window.__frames')
                t0 = time.time()
                g.wait_for_timeout(4000)
                res[tag][name] = round((g.evaluate('window.__frames') - f0) / (time.time() - t0), 1)
            if errors:
                res[tag]['errors'] = errors[:3]
            ctx.close()
        b.close()
    print(json.dumps(res, indent=1))
    old = OUT / 'fps.json'
    allr = json.loads(old.read_text()) if old.exists() else {}
    allr.update(res)
    old.write_text(json.dumps(allr, indent=1))
    return res


if __name__ == '__main__':
    r = run()
    bad = [k for k, v in r.items() if 'errors' in v]
    print('problems:', bad)
