from cap import *
c=Cap(); g=c.g
g.goto(GAME); c.tick(1)
c.js("""()=>{Guide.finish(true);S.career=Work.fresh({first:'Aziza',last:'Karimova',display:'Aziza',dept:'u0',pos:'p1',mode:'casual',seed:11,look:{female:true,hair:'b',hc:0,skin:3,glasses:true,beard:false,wear:'jacket',cloth:0}});S.menu=1;save();$('career').close();
S.walkPoint={px:0,pz:6,yaw:Math.PI,pitch:-0.04,level:6,plan:2};$('walkStart').click()}""")
c.tick(1); 
def act(sel): c.js(f"()=>document.querySelector('{sel}').click()")
def pose(): return c.js("()=>Cine3D.get()")
act('[data-walk=directory]'); c.tick(0.2); act('#walkPanel [data-walk=liftRoute]')
for i in range(12):
    c.tick(0.5); p=pose(); 
    if i in (2,5): g.screenshot(path=f'work/test/r{i}.png')
    vis=c.js("()=>!$('walkPanel').hidden")
    print(i,p,vis)
    if vis: break
g.screenshot(path='work/test/liftpanel.png')
print(c.js("()=>[...document.querySelectorAll('#walkPanel [data-walk]')].map(b=>b.dataset.walk+':'+b.dataset.value+':'+b.textContent.trim().slice(0,30))"))
act('[data-walk=ride][data-value="5"]')
for i in range(8):
    c.tick(0.4); print('ride',pose())
    if i==2: g.screenshot(path='work/test/ride.png')
g.screenshot(path='work/test/arrive5.png')
c.js("()=>document.querySelector('[data-walk=directory]').click()"); c.tick(0.3)
print(c.js("()=>[...document.querySelectorAll('#walkPanel [data-walk=room]')].slice(0,3).map(b=>b.dataset.value+':'+b.textContent.trim().slice(0,40))"))
c.js("()=>document.querySelector('#walkPanel [data-walk=room]').click()")
for i in range(30):
    c.tick(0.5); p=pose(); u=c.js("()=>$('use3').textContent")
    if i%4==0: print(i,p,u)
    if 'computer' in u: break
g.screenshot(path='work/test/atdesk.png')
c.js("()=>$('use3').click()"); c.tick(1)
g.screenshot(path='work/test/os.png')
c.close()
