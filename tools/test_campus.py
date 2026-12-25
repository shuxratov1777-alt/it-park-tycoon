"""Check save migration, all 28 visitors and 14 partnerships in an isolated Chrome context."""
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 t=b.new_page()
 t.route('https://**',lambda r:r.abort())
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto((Path(__file__).resolve().parents[1]/'index.html').as_uri() + '?play=tower')
 t.evaluate("""()=>{delete S.park;S.story.stars=Array(65).fill(3);S.cash=50000;save()}""")
 t.reload()
 print(t.evaluate("""()=>{
 const press=(cmd,v)=>{const b=document.querySelector('#campus [data-do="'+cmd+'"]'+(v==null?'':'[data-v="'+v+'"]'));if(!b||b.disabled)throw Error(cmd+' '+v);b.click()};
 const p=S.park; if(Object.keys(p.people).length!==28||p.contacts.length!==37)throw Error('legacy');
 $('parkBtn').click();press('nav','network');press('site',0);press('site',2);press('wait',1);
 for(let i=0;i<28;i++){
  press('nav','people');press('person',i);
  let joint=document.querySelector('[data-do=joint]');
  if(joint){joint.click();press('pair',i%2);press('person',i)}
  press('choose',i%3===1?0:i%2);press('wait',p.people[i].due-S.day);
  press('choose',i%3);press('wait',p.people[i].due-S.day);
  press('choose',(i+1)%3);
  if(p.people[i].step!==3||!p.people[i].rent)throw Error('visitor '+i);
 }
 if(Object.keys(p.pairs).length!==14)throw Error('pairs');
 press('close');Park.record(0);if(p.people[0].step!==3)throw Error('replay');
 return [p.xp,p.contacts.length,Object.keys(p.pairs).length,Park.bonus()]
}"""))
 print(errors)
 t.reload()
 assert t.evaluate('S.park.people[27].step===3')
 b.close()
 assert not errors


