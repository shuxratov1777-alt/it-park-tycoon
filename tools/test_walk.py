"""Play a first-person interview and return visit in an isolated Chrome profile."""
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 t=b.new_page(viewport={'width':1280,'height':800})
 t.set_default_timeout(8000)
 t.route('https://**',lambda r:r.abort())
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('console',lambda m:print(m.text[:230]) if m.type in ['error','warning'] else None)
 t.goto((Path(__file__).resolve().parents[1]/'index.html').as_uri() + '?play=tower'); t.evaluate('()=>Guide.finish(true)')
 def snap(n):
  t.wait_for_timeout(500)
  assert not errors, errors
 def click(k,v=None):
  t.locator('[data-walk="'+k+'"]'+('' if v==None else '[data-value="'+str(v)+'"]')).first.click()
 t.click('#walkStart');snap('start')

 t.set_default_timeout(24000)
 click('use');snap('staff')
 t.click('#walkPanel [data-do=hire]');click('back')
 click('directory');click('visit',0)
 click('ask',0);click('ask',1);click('answer',1)
 click('routeCase');click('ride',5)
 t.wait_for_function("document.querySelector('#use3').textContent==='Meet Madina'")
 snap('arrival');click('use');click('check');click('quiz',1)
 print('case',t.evaluate('S.park.people[0]'))
 click('directory');click('advance')
 t.locator('[data-walk="visit"]').filter(has_text="Madina").first.click()
 t.wait_for_selector('#walkPanel [data-do=choose]');snap('founder')
 t.click('#walkPanel [data-do=choose][data-v="0"]');click('back')
 print('followup',t.evaluate('S.park.people[0]'))
 click('directory');click('liftRoute');click('ride',10)
 t.wait_for_function("document.querySelector('#floor3').textContent==='F10' && document.querySelector('#use3').textContent==='Select floor'")
 t.keyboard.down('w');t.wait_for_timeout(1700);t.keyboard.up('w');snap('ten')
 print(t.locator('#walk3d').inner_text())
 click('exit')
 t.set_viewport_size(dict(width=390,height=800));t.click('#walkStart');snap('phone')
 click('exit');print(t.evaluate('S.walkPoint'))

 assert t.evaluate('S.park.people[0].step===1 && S.park.people[0].trust===5 && S.walkPoint.level===10')
 assert not errors, errors
 b.close()
