import base64
from cap import *
from playwright.sync_api import sync_playwright
p=sync_playwright().start(); b=p.chromium.launch(args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
ctx=b.new_context(viewport={'width':1280,'height':720},device_scale_factor=1,reduced_motion='reduce'); ctx.add_init_script(CLOCK_JS); g=ctx.new_page()
cdp=ctx.new_cdp_session(g)
g.goto(GAME); [g.evaluate('__tick(33)') for _ in range(30)]
import time; t=time.time()
r=cdp.send('Page.captureScreenshot',{'format':'jpeg','quality':93,'clip':{'x':400,'y':250,'width':480,'height':270,'scale':4}})
print(time.time()-t)
open('work/test/clip.jpg','wb').write(base64.b64decode(r['data']))
from PIL import Image; print(Image.open('work/test/clip.jpg').size)
b.close(); p.stop()
