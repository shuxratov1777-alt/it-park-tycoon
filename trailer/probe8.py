from cap import *
c=Cap(1920,1080)
c.style(HIDE_3D); c.js("()=>document.body.classList.add('cine-noprompt')")
c.js("""()=>{Guide.finish(true);S.career=Work.fresh({first:'Aziza',last:'Karimova',display:'Aziza',dept:'u0',pos:'p1',seed:11});S.menu=1;save();document.querySelectorAll('dialog[open]').forEach(d=>d.close());
S.walkPoint={px:6.9,pz:9.35,yaw:-Math.PI/2,pitch:-0.12,level:6,plan:2};$('walkStart').click()}""")
c.tick(0.5); c.js("()=>Cine3D.set({pr:1.5})"); c.tick(0.2); c.g.screenshot(path='work/test/mach.png')
c.js("()=>Cine3D.set({px:7.4,pz:8.6,yaw:-Math.PI/2-0.5,pitch:-0.15})"); c.tick(0.2); c.g.screenshot(path='work/test/mach2.png')
c.close()
