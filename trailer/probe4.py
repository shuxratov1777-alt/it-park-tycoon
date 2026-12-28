from cap import *
import cap
c=Cap.__new__(Cap)
from playwright.sync_api import sync_playwright
c.p=sync_playwright().start()
c.b=c.p.chromium.launch(args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
c.ctx=c.b.new_context(viewport={'width':1280,'height':720},device_scale_factor=1.5,reduced_motion='reduce')
c.ctx.add_init_script(CLOCK_JS); c.g=c.ctx.new_page(); g=c.g
g.on('pageerror', lambda e: print('ERR',e))
g.goto(GAME+'?play=tower'); c.tick(1)
c.js("()=>{Guide.finish(true);save()}"); c.tick(1)
g.screenshot(path='work/test/t_over.png')
c.js("()=>{Day.open()}"); c.tick(0.5); print(c.js("()=>S.story.ph"))
if c.js("()=>S.story.ph")=='daystart': c.js("()=>Day.doors()")
c.tick(10); g.screenshot(path='work/test/t_day.png')
print(c.js("()=>[...document.querySelectorAll('.guest')].length"))
c.js("()=>document.querySelector('.guest').click()"); c.tick(1.5); g.screenshot(path='work/test/t_call.png')
print(c.js("()=>S.story.ph"))
c.js("()=>{ask(0)}"); c.tick(1.5); g.screenshot(path='work/test/t_ask.png')
c.js("()=>{answer(SIT[S.story.i].a.findIndex(a=>a.st===3))}"); c.tick(3); g.screenshot(path='work/test/t_go.png'); print(c.js("()=>S.story.ph"))
c.js("()=>{skip()}"); c.tick(1); g.screenshot(path='work/test/t_plan.png'); print(c.js("()=>S.story.ph"))
c.js("()=>{toCheck()}"); c.tick(1); c.js("()=>check(1)"); c.tick(1.5); g.screenshot(path='work/test/t_result.png'); print(c.js("()=>S.story.ph"))
c.b.close(); c.p.stop()
