import sys
from cap import *
c=Cap(); g=c.g
g.goto(GAME); c.tick(1)
g.add_style_tag(content=HIDE_CSS)
c.js("""()=>{Guide.finish(true);S.career=Work.fresh({first:'Aziza',last:'Karimova',display:'Aziza',dept:'u0',pos:'p1',mode:'casual',seed:11,look:{female:true,hair:'b',hc:0,skin:3,glasses:true,beard:false,wear:'jacket',cloth:0}});S.menu=1;save();$('career').close();
S.walkPoint={px:0,pz:2.65,yaw:0,pitch:-0.04,level:6,plan:2};$('walkStart').click()}""")
c.tick(1)
shots=[('lobby',dict(px=0,pz=2.65,yaw=0,pitch=-0.04),6),('desk',dict(px=-16.2,pz=-3.4,yaw=0,pitch=-0.05),5),('kitchen',dict(px=6.2,pz=9.35,yaw=-3.14159/2,pitch=0),6),('wide5',dict(px=-8,pz=6,yaw=-1.2,pitch=-0.08),5)]
for name,pose,fl in shots:
    c.js(f"()=>{{Cine3D.floor({fl});Cine3D.set({__import__('json').dumps(pose)})}}"); c.tick(0.6)
    g.screenshot(path=f'work/test/{name}.png')
print('ok')
c.close()
