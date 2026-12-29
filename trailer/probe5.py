from cap import *
from playwright.sync_api import sync_playwright
p=sync_playwright().start(); b=p.chromium.launch(args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
ctx=b.new_context(viewport={'width':1280,'height':720},device_scale_factor=1.5,reduced_motion='reduce'); ctx.add_init_script(CLOCK_JS); g=ctx.new_page()
g.on('pageerror', lambda e: print('ERR',e))
T=lambda s: [g.evaluate(f'__tick({1000/30})') for _ in range(int(s*30))]
g.goto(GAME+'?play=tower'); T(1)
g.evaluate("()=>{delete S.park;Guide.finish(true);S.story.stars=Array(65).fill(3);S.cash=50000;save()}"); g.reload(); T(1)
g.evaluate("()=>{Guide.finish(true);$('tbuild').click()}"); T(1); g.screenshot(path='work/test/i_build.png')
g.evaluate("()=>$('parkBtn').click()"); T(1.5); g.screenshot(path='work/test/i_campus.png')
g.evaluate("()=>document.querySelector('#campus [data-do=nav][data-v=people]').click()"); T(1); g.screenshot(path='work/test/i_people.png')
g.evaluate("()=>document.querySelector('#campus [data-do=close]').click()"); T(0.5)
g.evaluate("()=>{S.career=Work.fresh({first:'Aziza',last:'Karimova',dept:'u31',pos:'p1',seed:7,look:{female:true,hair:'b',hc:0,skin:3,glasses:true,beard:false,wear:'jacket',cloth:0}});S.menu=1;save();WorkOS.open()}"); T(1)
g.evaluate("()=>document.querySelector('[data-do=open]')?.click()"); T(1); g.screenshot(path='work/test/i_data.png')
g.evaluate("()=>document.querySelector('[data-app=firms]').click()"); T(1); g.screenshot(path='work/test/i_firms.png')
g.evaluate("()=>{S.career.xp=420;S.career.perf=[{task:'a',score:88,tries:1},{task:'b',score:92,tries:1},{task:'c',score:84,tries:1}];save();document.querySelector('[data-app=me]').click()}"); T(1); g.screenshot(path='work/test/i_me.png')
print(g.evaluate("()=>JSON.stringify(Work.positionsOf('u31'))")[:600])
print(g.evaluate("()=>Object.keys(Work).join(' ')"))
b.close(); p.stop()
