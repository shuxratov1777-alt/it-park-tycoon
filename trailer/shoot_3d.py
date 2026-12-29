"""Records the first-person 3D scenes of the trailer.

Routes come from the game's own path finding (Directory, lifts). They are
recorded once, smoothed into a steady camera path and replayed frame by frame
through Cine3D (js/walk.js). The lift ride and the coffee machine are played live.

    python shoot_3d.py
"""
import json, math
import numpy as np
from cap import *

PI = math.pi


def gsmooth(a, sigma):
    if sigma <= 0 or len(a) < 3:
        return a.copy()
    r = int(3 * sigma)
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2)
    k /= k.sum()
    pad = np.concatenate([np.repeat(a[:1], r, 0), a, np.repeat(a[-1:], r, 0)])
    return np.array([np.convolve(pad[:, i], k, 'valid') for i in range(a.shape[1])]).T if a.ndim == 2 else np.convolve(pad, k, 'valid')


class Shoot(Cap):
    def __init__(self):
        super().__init__(1920, 1080)
        self.style(HIDE_3D)
        self.js("""()=>{Guide.finish(true);S.career=Work.fresh({first:'Aziza',last:'Karimova',display:'Aziza',dept:'u0',pos:'p1',mode:'casual',seed:11,
          look:{female:true,hair:'b',hc:0,skin:3,glasses:true,beard:false,wear:'jacket',cloth:2}});S.career.clock.min=9*60+40;S.menu=1;save();
          document.querySelectorAll('dialog[open]').forEach(d=>d.close());
          S.walkPoint={px:0,pz:2.65,yaw:0,pitch:-0.04,level:6,plan:2};$('walkStart').click()}""")
        self.tick(0.4)
        self.js("()=>Cine3D.set({pr:1.6})")
        self.prompt(False)
        self.tick(0.3)

    def prompt(self, on):
        self.js(f"()=>document.body.classList.toggle('cine-noprompt',{'false' if on else 'true'})")

    def panel(self, on):
        self.js(f"()=>document.body.classList.toggle('cine-panel',{'true' if on else 'false'})")

    def put(self, floor, **pose):
        self.js(f"()=>{{Cine3D.floor({floor});Cine3D.set({json.dumps(pose)})}}")

    def pose(self):
        return self.js('()=>Cine3D.get()')

    def press(self, sel):
        self.js(f"()=>document.querySelector({json.dumps(sel)})?.click()")

    def route(self, floor, start, clicks):
        """Let the game walk a route; return its positions and the final yaw."""
        self.put(floor, **start)
        self.tick(0.1)
        for sel in clicks:
            self.press(sel)
            self.tick(0.12)
        pts, still, last = [], 0, None
        for _ in range(1500):
            self.js(f'__tick({1000 / FPS})')
            p = self.pose()
            pts.append([p['px'], p['pz']])
            if last and abs(p['px'] - last['px']) + abs(p['pz'] - last['pz']) < 1e-5 and len(pts) > 10:
                still += 1
                if still > 6:
                    break
            else:
                still = 0
            last = p
        self.press('#walkPanel [data-walk=back]')
        self.tick(0.1)
        print(f'  route on F{floor}: {len(pts)} samples, end {pts[-1]}, yaw {last["yaw"]:.2f}')
        return np.array(pts), last['yaw']

    @staticmethod
    def path(pts, v, yaw0=None, yaw1=None, cut0=0.0, cut1=None, sigma=0.35):
        """Resample a route at speed v (m/s) with smooth heading. cut0/cut1 trim it by metres."""
        d = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
        keep = np.r_[True, np.diff(d) > 1e-6]
        pts, d = pts[keep], d[keep]
        L = d[-1]
        cut1 = L if cut1 is None else (L + cut1 if cut1 <= 0 else cut1)
        s = np.arange(cut0, cut1, v / FPS)
        xy = np.stack([np.interp(s, d, pts[:, 0]), np.interp(s, d, pts[:, 1])], 1)
        n_sig = sigma / (v / FPS)
        xy_s = gsmooth(xy, n_sig)
        # keep the ends exactly where the game put them
        w = np.clip(np.minimum(np.arange(len(s)), np.arange(len(s))[::-1]) / max(1, n_sig * 2), 0, 1)[:, None]
        xy = xy * (1 - w) + xy_s * w
        ahead = max(1, int(1.1 / (v / FPS)))
        idx = np.minimum(np.arange(len(xy)) + ahead, len(xy) - 1)
        dv = xy[idx] - xy
        dv[np.hypot(*dv.T) < 1e-4] = np.nan
        head = np.arctan2(dv[:, 0], -dv[:, 1])
        # fill the end where there is nothing ahead
        last = np.where(~np.isnan(head))[0]
        head[np.isnan(head)] = head[last[-1]] if len(last) else (yaw1 or 0)
        head = np.unwrap(head)
        head = gsmooth(head, int(0.5 * FPS))
        n = len(head)
        if yaw0 is not None:
            y0 = head[0] + ((yaw0 - head[0] + PI) % (2 * PI) - PI)
            b = int(min(n, FPS * 1.0))
            e = np.array([ease2(i / b) for i in range(b)])
            head[:b] = y0 + (head[:b] - y0) * e
        if yaw1 is not None:
            y1 = head[-1] + ((yaw1 - head[-1] + PI) % (2 * PI) - PI)
            b = int(min(n, FPS * 1.2))
            e = np.array([ease2(i / b) for i in range(b)])
            head[-b:] = head[-b:] + (y1 - head[-b:]) * e
        return xy, head

    def play(self, floor, xy, head, pitch=-0.05, bob=True, each=None):
        self.js(f"()=>Cine3D.floor({floor})")
        for i in range(len(xy)):
            y = 1.6 + (0.012 * math.sin(i / FPS * 2 * PI * 0.9) if bob else 0)
            self.js(f"()=>Cine3D.set({{px:{xy[i, 0]:.4f},pz:{xy[i, 1]:.4f},yaw:{head[i]:.4f},pitch:{pitch},y:{y:.4f}}})")
            if i % 16 == 0:
                self.ev('step')
            self.frame(each=each)

    def pan(self, sec, f):
        """f(u) -> dict of pose values for u in 0..1 (eased)."""
        n = int(sec * FPS)
        for i in range(n):
            self.js(f"()=>Cine3D.set({json.dumps(f(ease2((i + 1) / n)))})")
            self.frame()


def main():
    s = Shoot()
    # ---- routes from the game's path finding
    lounge, lounge_yaw = s.route(6, dict(px=0, pz=2.65, yaw=0), ['[data-walk=directory]', '#walkPanel [data-walk=room][data-value="5"]'])
    end = lounge[-1]
    to_lift, lift_yaw = s.route(6, dict(px=float(end[0]), pz=float(end[1]), yaw=lounge_yaw), ['[data-walk=directory]', '#walkPanel [data-walk=liftRoute]'])
    kitchen, kitchen_yaw = s.route(6, dict(px=0, pz=2.65, yaw=0), ['[data-walk=directory]', '#walkPanel [data-walk=room][data-value="12"]'])
    cab = to_lift[-1]
    s.put(5, px=float(cab[0]), pz=float(cab[1]), yaw=lift_yaw)
    s.tick(0.2)
    desk, desk_yaw = s.route(5, dict(px=float(cab[0]), pz=float(cab[1]), yaw=lift_yaw), ['[data-walk=directory]', '#walkPanel [data-walk=room][data-value="0"]'])
    json.dump({'lounge': lounge.tolist(), 'to_lift': to_lift.tolist(), 'kitchen': kitchen.tolist(), 'desk': desk.tolist(),
               'yaw': [lounge_yaw, lift_yaw, kitchen_yaw, desk_yaw]}, open(WORK / 'routes.json', 'w'))

    # ---- Scene 03: through floor 6 to the lift, ride down, out on floor 5
    s.start('walk')
    xy, hd = s.path(to_lift, 1.45, yaw0=lounge_yaw + PI, yaw1=lift_yaw)
    xy, hd = xy[-int(6.2 * FPS):], hd[-int(6.2 * FPS):]
    s.play(6, xy, hd)
    s.ev('lift_call')
    # the real lift: open the floor panel and choose floor 5
    s.js(f"()=>Cine3D.set({{px:{cab[0]},pz:{cab[1]},yaw:{lift_yaw},pitch:-0.05}})")
    s.press('[data-walk=directory]')
    s.press('#walkPanel [data-walk=liftRoute]')
    s.tick(0.05)
    s.hold(0.3)
    s.press('#walkPanel [data-walk=ride][data-value="5"]')
    s.ev('lift_ride')
    s.js("()=>Cine3D.free()")
    s.js("()=>Cine3D.set({pr:1.6,y:1.6,pitch:-0.05})")
    s.hold(2.0)
    s.ev('bell')
    s.hold(0.9)
    xy, hd = s.path(desk, 1.55, yaw0=lift_yaw)
    n = int(6.0 * FPS)
    s.play(5, xy[:n], hd[:n])
    s.end()

    # ---- Scene 04 (start): the last metres to the desk, sit down, the computer opens
    s.start('sit')
    xy, hd = s.path(desk, 1.0, yaw1=desk_yaw)
    xy, hd = xy[-int(2.6 * FPS):], hd[-int(2.6 * FPS):]
    s.play(5, xy, hd, bob=True)
    s.prompt(True)
    s.hold(0.8)
    s.ev('key')
    s.pan(0.9, lambda u: {'y': 1.6 - 0.42 * u, 'pitch': -0.05 - 0.13 * u})
    s.press('#use3')
    s.ev('chair')
    s.js("()=>Cine3D.set({y:1.18})")
    s.hold(1.4)
    s.press('[data-os=close]')
    s.prompt(False)
    s.end()

    # ---- Scene 07: kitchen, coffee, a colleague, the green lounge
    s.start('coffee')
    xy, hd = s.path(kitchen, 1.2, yaw1=kitchen_yaw)
    xy, hd = xy[-int(2.6 * FPS):], hd[-int(2.6 * FPS):]
    s.play(6, xy, hd, pitch=-0.1)
    kp = s.pose()
    s.cursor()
    s.cur = [1500, 760]
    s.prompt(True)
    s.hold(0.4)
    s.ev('key')
    s.press('#use3')
    s.panel(True)
    s.hold(0.4)
    s.click('#walkPanel [data-walk=brew][data-value="1"]', dur=0.5, after=0.0)
    s.ev('coffee_machine', dur=2.4)
    for i in range(int(2.45 * FPS)):
        s.js(f"()=>{{const b=$('brew3');if(b)b.style.width='{min(100, (i + 1) / (2.4 * FPS) * 100):.1f}%'}}")
        s.frame()
    s.ev('bell_soft')
    s.click('#walkPanel [data-walk=cup]', dur=0.45, after=0.3)
    s.ev('cup')
    s.click('#walkPanel [data-walk=drink]', dur=0.45, after=0.9)
    s.ev('sip')
    s.click('#walkPanel [data-walk=tray]', dur=0.4, after=0.1)
    s.panel(False)
    s.prompt(False)
    s.hide_cursor()
    # look up at the colleague by the machine
    y0 = kp['yaw']
    s.pan(1.6, lambda u: {'yaw': y0 + 1.05 * u, 'pitch': -0.1 + 0.08 * u})
    s.hold(0.4)
    s.end()

    s.start('lounge')
    xy, hd = s.path(lounge, 1.1, yaw1=lounge_yaw)
    xy, hd = xy[-int(2.2 * FPS):], hd[-int(2.2 * FPS):]
    s.play(6, xy, hd)
    p = s.pose()
    s.pan(2.6, lambda u: {'yaw': p['yaw'] + 0.9 * u, 'y': 1.6 - 0.45 * u, 'pitch': -0.03 + 0.05 * u})
    s.pan(1.6, lambda u: {'yaw': p['yaw'] + 0.9 + 0.25 * u})
    s.end()

    # ---- extra views for the montage and the concept scene
    s.start('vista')
    s.put(5, px=-12.5, pz=-1.6, yaw=-1.5, pitch=-0.04, y=1.6)
    s.pan(4.0, lambda u: {'px': -12.5 - 3.0 * u, 'yaw': -1.5 + 0.35 * u})
    s.end()
    s.close()


if __name__ == '__main__':
    main()
