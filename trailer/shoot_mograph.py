"""Renders the motion graphics of mograph.html frame by frame."""
import sys
from cap import *
PAGE = (ROOT / 'trailer' / 'mograph.html').as_uri()
LEN = {'open': 12.4, 'coop': 17.4, 'vision': 16.4, 'end': 9.0}
c = Cap(1920, 1080, url=PAGE, fresh=False)
c.js("()=>{window.IMG1='work/frames/sit/00048.jpg';window.IMG2='work/frames/coffee/00072.jpg';window.ENDLEN=%s}" % LEN['end'])
c.js("()=>document.fonts.ready")
for name in sys.argv[1:] or LEN:
    c.start('mg_' + name)
    n = int(LEN[name] * FPS)
    for i in range(n):
        c.js(f"()=>render('{name}',{i / FPS})")
        c.frame()
    c.end()
c.close()
