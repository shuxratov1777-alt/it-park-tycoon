from cap import *
c=Cap(1920,1080)
c.style(HIDE_3D); c.js("()=>document.body.classList.add('cine-noprompt')")
c.js("""()=>{Guide.finish(true);S.career=Work.fresh({first:'Aziza',last:'Karimova',display:'Aziza',dept:'u0',pos:'p1',seed:11});S.menu=1;save();document.querySelectorAll('dialog[open]').forEach(d=>d.close());
S.walkPoint={px:6.2,pz:9.35,yaw:-Math.PI/2,pitch:0,level:6,plan:2};$('walkStart').click()}""")
c.tick(0.5)
for f in (6,5):
    c.js(f"()=>Cine3D.floor({f})"); c.tick(0.2)
    c.js("()=>document.querySelector('[data-walk=directory]').click()"); c.tick(0.2)
    print(f, c.js("()=>[...document.querySelectorAll('#walkPanel [data-walk=room]')].map(b=>b.dataset.value+':'+b.textContent.trim()).join(' | ')"))
    c.js("()=>document.querySelector('#walkPanel [data-walk=back]')?.click()"); c.tick(0.2)
c.js("()=>Cine3D.floor(6)"); c.tick(0.2)
import math
for k,y in enumerate([-math.pi/2,0,math.pi/2,math.pi]):
    c.js(f"()=>Cine3D.set({{px:6.2,pz:9.35,yaw:{y},pitch:0}})"); c.tick(0.2); c.g.screenshot(path=f'work/test/k{k}.png')
c.close()
