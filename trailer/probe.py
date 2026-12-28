import time
from cap import *
c=Cap()
g=c.g
g.goto(GAME); c.tick(1)
print(c.js("()=>[!!$('career').open, typeof Career, typeof Cine3D]"))
g.screenshot(path='work/test/menu.png')
c.js("""()=>{Guide.finish(true);S.career=Work.fresh({first:'Aziza',last:'Karimova',display:'Aziza',dept:'u0',pos:'p1',mode:'casual',seed:11,look:{female:true,hair:'b',hc:0,skin:3,glasses:true,beard:false,wear:'jacket',cloth:0}});S.menu=1;save();$('career').close();
S.walkPoint={px:0,pz:2.65,yaw:0,pitch:-0.04,level:6,plan:2};$('walkStart').click()}""")
c.tick(1.5)
t=time.time(); g.screenshot(path='work/test/walk.png'); print('shot',time.time()-t)
r=c.js("()=>{const gl=document.createElement('canvas').getContext('webgl');const d=gl.getExtension('WEBGL_debug_renderer_info');return gl.getParameter(d.UNMASKED_RENDERER_WEBGL)}"); print(r)
t=time.time(); c.start_clip('probe'); c.frame(10); print('10 frames',time.time()-t)
c.close()
