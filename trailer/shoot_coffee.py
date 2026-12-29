"""Scene 07 clip: greet a colleague in the kitchen, then make and drink a coffee."""
import json, math
import numpy as np
from cap import *
from shoot_3d import Shoot, PI

s = Shoot()
R = json.load(open(WORK / 'routes.json'))
kitchen = np.array(R['kitchen']); kyaw = R['yaw'][2]
s.start('coffee')
xy, hd = s.path(kitchen, 1.2, yaw1=kyaw)
xy, hd = xy[-int(2.4 * FPS):], hd[-int(2.4 * FPS):]
s.play(6, xy, hd, pitch=-0.06)
s.cursor(); s.cur = [1500, 700]
s.prompt(True); s.hold(0.35)
s.ev('key'); s.press('#use3'); s.panel(True)
s.look(at=(1500, 330), zoom=1.3)
s.hold(1.4)
s.press('#walkPanel [data-walk=back]'); s.panel(False); s.prompt(False)
# step left to the machine
p = s.pose(); x0, z0, y0 = p['px'], p['pz'], p['yaw']
x1, z1, y1 = 6.6, 9.4, -PI / 2
s.look(zoom=1.0)
s.pan(1.5, lambda u: {'px': x0 + (x1 - x0) * u, 'pz': z0 + (z1 - z0) * u, 'yaw': y0 + (y1 - y0) * u, 'pitch': -0.06 - 0.08 * u, 'y': 1.6})
print('  at machine', s.js("()=>$('use3').textContent"))
s.prompt(True); s.hold(0.3)
s.ev('key'); s.press('#use3'); s.panel(True)
s.look(at=(1340, 420), zoom=1.3)
s.hold(0.35)
s.click('#walkPanel [data-walk=brew][data-value="1"]', dur=0.5, after=0.0)
s.ev('coffee_machine', dur=2.4)
for i in range(int(2.45 * FPS)):
    s.js(f"()=>{{const b=$('brew3');if(b)b.style.width='{min(100, (i + 1) / (2.4 * FPS) * 100):.1f}%'}}")
    s.frame()
s.ev('bell_soft')
s.click('#walkPanel [data-walk=cup]', dur=0.45, after=0.3); s.ev('cup')
s.click('#walkPanel [data-walk=drink]', dur=0.45, after=1.0); s.ev('sip')
s.click('#walkPanel [data-walk=tray]', dur=0.4, after=0.2)
s.panel(False); s.prompt(False); s.hide_cursor(); s.look(zoom=1.0)
s.hold(0.6)
s.end(); s.close()
