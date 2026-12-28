"""Deterministic frame capture of the game in Chromium.

requestAnimationFrame, performance.now, Date.now, setTimeout and setInterval are
replaced by a virtual clock. Each frame advances the clock by exactly 1/FPS and
saves one screenshot, so the footage is smooth however slow the screenshot is.

A UI "camera" (centre + zoom, in CSS pixels) crops each screenshot. Chrome
re-rasterises the clip at the output size, so zoomed UI stays sharp.
"""
import base64, json, math, pathlib, shutil
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
GAME = ROOT.joinpath('index.html').as_uri()
WORK = ROOT / 'trailer' / 'work'
FPS = 30
OW, OH = 1920, 1080
FF = r"C:\Users\s.xolmamatov\AppData\Roaming\Python\Python314\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v9.0.2.exe"

CLOCK_JS = r"""
(()=>{
 let vt=0; const t0=1767000000000; const rafs=new Map(); let rid=1; const timers=new Map(); let tid=1;
 performance.now=()=>vt;
 const RD=Date; window.Date=class extends RD{constructor(...a){if(a.length)super(...a);else super(t0+vt)} static now(){return t0+vt}};
 window.requestAnimationFrame=cb=>{rafs.set(rid,cb);return rid++};
 window.cancelAnimationFrame=id=>rafs.delete(id);
 window.setTimeout=(cb,ms=0,...a)=>{if(typeof cb!=='function')return 0;timers.set(tid,{at:vt+Math.max(0,+ms||0),cb,a});return tid++};
 window.clearTimeout=id=>timers.delete(id);
 window.setInterval=(cb,ms=0,...a)=>{const id=tid++;const ev=Math.max(16,+ms||16);const run=()=>{timers.set(id,{at:vt+ev,cb:()=>{run();cb(...a)},a:[]})};run();return id};
 window.clearInterval=id=>timers.delete(id);
 window.__tick=(ms)=>{
  const end=vt+ms;
  for(let guard=0;guard<500;guard++){
   let next=null,nid=null;
   for(const [id,t] of timers) if(t.at<=end&&(!next||t.at<next.at)){next=t;nid=id}
   if(!next)break;
   vt=Math.max(vt,next.at);timers.delete(nid);try{next.cb(...next.a)}catch(e){console.error(e)}
  }
  vt=end;
  const cbs=[...rafs.values()];rafs.clear();
  for(const cb of cbs){try{cb(vt)}catch(e){console.error(e)}}
  if(window.__onframe)try{window.__onframe(vt)}catch(e){console.error(e)}
  if(window.__cur&&window.__cur.isConnected){try{window.__cur.hidePopover();window.__cur.showPopover()}catch(e){}}
  return vt;
 };
})();
"""

CURSOR_JS = r"""()=>{
 if(window.__cur)return;
 const d=document.createElement('div');d.popover='manual';
 d.style.cssText='position:fixed;inset:auto;left:0;top:0;margin:0;padding:0;border:0;background:transparent;width:40px;height:40px;pointer-events:none;overflow:visible;opacity:0';
 d.innerHTML='<div class=rp style="position:absolute;left:-22px;top:-22px;width:44px;height:44px;border-radius:50%;border:3px solid #9ed43c;opacity:0"></div><svg width="30" height="30" viewBox="0 0 24 24" style="position:absolute;left:-3px;top:-2px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))"><path d="M4 2.5l15.5 9.2-6.9 1.5-3.4 6.6z" fill="#14181c" stroke="#fff" stroke-width="1.7" stroke-linejoin="round"/></svg>';
 document.body.appendChild(d);d.showPopover();window.__cur=d;
 window.__curSet=(x,y,o,r)=>{d.style.transform=`translate(${x}px,${y}px)`;d.style.opacity=o;const rp=d.firstChild;rp.style.opacity=r>0?(1-r):0;rp.style.transform=`scale(${.4+r*1.1})`};
}"""

HIDE_3D = """
#walkTop,#reticle,#pad3,#walkHelp,#walkPanel,#lessonExit{display:none!important}
#walk3d::backdrop{background:#000!important}
body.cine-noprompt #use3{display:none!important}
body.cine-panel #walkPanel{display:block!important}
*{scrollbar-width:none!important} ::-webkit-scrollbar{display:none}
#brew3{transition:none!important}
"""
HIDE_UI = """
*{scrollbar-width:thin} .ostoast{transition:none}
"""


def ease(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def ease2(x):
    x = max(0.0, min(1.0, x))
    return 0.5 - 0.5 * math.cos(math.pi * x)


class Cap:
    def __init__(self, vw=1920, vh=1080, url=GAME, fresh=True, pr3d=None):
        self.vw, self.vh = vw, vh
        self.p = sync_playwright().start()
        self.b = self.p.chromium.launch(args=[
            '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--force-color-profile=srgb',
            '--font-render-hinting=none'])
        self.ctx = self.b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=1,
                                      reduced_motion='reduce')
        self.ctx.add_init_script(CLOCK_JS)
        self.ctx.add_init_script("try{localStorage.setItem('itpark-sound','0')}catch(e){}")
        self.g = self.ctx.new_page()
        self.g.on('pageerror', lambda e: print('  [pageerror]', str(e)[:300]))
        self.cdp = self.ctx.new_cdp_session(self.g)
        self.cam = [vw / 2, vh / 2, 1.0]      # current UI camera: centre x, y, zoom
        self.goal = list(self.cam)
        self.k = 0.07                         # camera smoothing per frame
        self.cur = [vw * 0.62, vh * 0.7]
        self.cur_on = 0.0
        self.cur_goal = 0.0
        self.ripple = -1
        self.events = []
        self.dir = None
        self.n = 0
        if url:
            self.g.goto(url)
            if fresh:
                self.js('()=>localStorage.clear()')
                self.js("()=>localStorage.setItem('itpark-sound','0')")
                self.g.reload()
            self.tick(0.8)

    # ------------------------------------------------------------ basics
    def js(self, code, arg=None):
        return self.g.evaluate(code, arg) if arg is not None else self.g.evaluate(code)

    def tick(self, sec):
        for _ in range(int(round(sec * FPS))):
            self.js(f'__tick({1000 / FPS})')

    def style(self, css):
        self.g.add_style_tag(content=css)

    def cursor(self):
        self.js(CURSOR_JS)

    def start(self, name):
        self.dir = WORK / 'frames' / name
        if self.dir.exists():
            shutil.rmtree(self.dir)
        self.dir.mkdir(parents=True)
        self.n = 0
        self.name = name
        self.events = []
        print('clip', name)

    def ev(self, kind, **kw):
        self.events.append({'t': round(self.n / FPS, 3), 'kind': kind, **kw})

    def _step_cam(self):
        for i in range(3):
            self.cam[i] += (self.goal[i] - self.cam[i]) * self.k
        self.cur_on += (self.cur_goal - self.cur_on) * 0.25

    def frame(self, k=1, each=None):
        for _ in range(k):
            if each:
                each(self.n / FPS)
            self._step_cam()
            if self.ripple >= 0:
                self.ripple += 1 / 9
                if self.ripple > 1:
                    self.ripple = -1
            if self.cur_on > 0.01 or self.cur_goal > 0:
                self.js(f'()=>window.__curSet&&__curSet({self.cur[0]:.1f},{self.cur[1]:.1f},{self.cur_on:.3f},{max(self.ripple, 0):.3f})')
            self.js(f'__tick({1000 / FPS})')
            z = max(1.0, self.cam[2])
            w, h = self.vw / z, self.vh / z
            x = min(max(self.cam[0] - w / 2, 0), self.vw - w)
            y = min(max(self.cam[1] - h / 2, 0), self.vh - h)
            r = self.cdp.send('Page.captureScreenshot', {'format': 'jpeg', 'quality': 92,
                              'clip': {'x': x, 'y': y, 'width': w, 'height': h, 'scale': OW / w}})
            (self.dir / f'{self.n:05d}.jpg').write_bytes(base64.b64decode(r['data']))
            self.n += 1

    def hold(self, sec, each=None):
        self.frame(int(round(sec * FPS)), each)

    def end(self):
        (self.dir / 'events.json').write_text(json.dumps(self.events, indent=0))
        print(f'  {self.name}: {self.n} frames = {self.n / FPS:.2f}s')

    def close(self):
        self.b.close()
        self.p.stop()

    # ------------------------------------------------------------ UI camera and cursor
    def box(self, sel):
        return self.js(f"""()=>{{const e=document.querySelector({json.dumps(sel)});if(!e)return null;
          e.scrollIntoView({{block:'nearest'}});const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}}""")

    def look(self, sel=None, zoom=1.0, at=None, now=False, dx=0, dy=0):
        if at:
            cx, cy = at
        elif sel:
            b = self.box(sel)
            if not b:
                print('  look: missing', sel)
                return
            cx, cy = b[0] + b[2] / 2 + dx, b[1] + b[3] / 2 + dy
        else:
            cx, cy = self.vw / 2, self.vh / 2
        self.goal = [cx, cy, zoom]
        if now:
            self.cam = list(self.goal)

    def move(self, sel, dur=0.55, dx=0, dy=0):
        b = self.box(sel)
        if not b:
            print('  move: missing', sel)
            return False
        self.cur_goal = 1.0
        x0, y0 = self.cur
        x1, y1 = b[0] + min(b[2] * 0.5, 60) + dx, b[1] + b[3] * 0.55 + dy
        n = max(1, int(dur * FPS))
        for i in range(n):
            e = ease2((i + 1) / n)
            self.cur = [x0 + (x1 - x0) * e, y0 + (y1 - y0) * e - math.sin(e * math.pi) * 18]
            self.frame()
        return True

    def click(self, sel, dur=0.55, after=0.25, js=True, dx=0, dy=0):
        if not self.move(sel, dur, dx, dy):
            return False
        self.ripple = 0
        self.ev('click')
        self.frame(3)
        if js:
            self.js(f"()=>document.querySelector({json.dumps(sel)}).click()")
        self.hold(after)
        return True

    def choose(self, sel, value, dur=0.45, after=0.2):
        self.move(sel, dur)
        self.ripple = 0
        self.ev('click')
        self.frame(3)
        self.js(f"""()=>{{const e=document.querySelector({json.dumps(sel)});e.value={json.dumps(value)};
           e.dispatchEvent(new Event('input',{{bubbles:true}}));e.dispatchEvent(new Event('change',{{bubbles:true}}))}}""")
        self.hold(after)

    def type(self, sel, text, cps=16, move=True):
        if move:
            self.move(sel, 0.4)
            self.ripple = 0
            self.frame(2)
        self.js(f"()=>{{const e=document.querySelector({json.dumps(sel)});e.focus();e.value=''}}")
        per = FPS / cps
        acc = 0.0
        s = ''
        self.ev('typing', dur=round(len(text) / cps, 2))
        for ch in text:
            s += ch
            acc += per
            self.js(f"""()=>{{const e=document.querySelector({json.dumps(sel)});e.value={json.dumps(s)};
               e.dispatchEvent(new Event('input',{{bubbles:true}}))}}""")
            while acc >= 1:
                self.frame()
                acc -= 1
        self.js(f"()=>{{const e=document.querySelector({json.dumps(sel)});e.dispatchEvent(new Event('change',{{bubbles:true}}))}}")

    def hide_cursor(self):
        self.cur_goal = 0.0
