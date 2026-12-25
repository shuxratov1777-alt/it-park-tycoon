from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 t=b.new_page()
 t.set_default_timeout(25000)
 t.route('https://**',lambda r:r.abort())
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('console',lambda m:print(m.text[:260]) if m.type=='error' and 'ERR_NAME' not in m.text else None)
 root=Path(__file__).resolve().parents[1]
 s=(root/'js/walk.js').read_text(encoding='utf8')
 s=s.replace(' function resize(){','''window.checkFloor=f=>{
 makeFloor(f);const errors=[];
 function run(){
  for(let i=0;i<1800&&plan;i++){animateDoors(.04);motion(.04)}
 }
 for(const r of places){
  px=0;pz=2.65;toRoom(r);run();
  if(roomAt(px,pz)!==r||!r.host||Math.hypot(px-r.at[0],pz-r.at[1])>.1)errors.push([r.name,'in',px,pz]);
  toLift();run();if(!inCab())errors.push([r.name,'out',px,pz]);
 }
 for(const l of lifts){
  px=0;pz=1;path(l.x+l.s*1.43,l.z,()=>{});run();if(inCab()!==l)errors.push(['lift',l])
 }
 for(let i=0;i<1000;i++){px=0;pz=4;updatePeople(.05);for(const o of people)if(o.track&&!clear(o.root.position.x,o.root.position.z,.19)){errors.push(['patrol',o.name,o.root.position.x,o.root.position.z]);return errors}}
 return {floor:f,rooms:places.length,lifts:lifts.length,errors}
 };function resize(){''')
 t.route('**/walk.js',lambda r:r.fulfill(body=s,content_type='application/javascript'))
 t.goto((root/'index.html').resolve().as_uri() + '?play=tower'); t.evaluate('()=>Guide.finish(true)')
 t.click('#walkStart')
 for f in [5,6,9,10,11]:
  result=t.evaluate(f'checkFloor({f})')
  print(result);errors+=result['errors'] if isinstance(result,dict) else result
 assert not errors,errors
 b.close()

