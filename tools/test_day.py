"""Plays several work days: a perfect player, a careless one and one who only waits. Also saves, reloads and changes language in the middle."""
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parent.parent / 'index.html').as_uri() + '?play=tower'
PLAY = """async(how)=>{const out=[],click=q=>{const b=document.querySelector(q);if(!b)return false;b.click();return true};
 const sit=()=>S.story,run=n=>{for(let k=0;k<n;k++){walk(1/30);storyTick(1/30,1/30)}};
 for(let day=0;day<8;day++){
  click('[data-day=open]');
  if(S.story.ph==='daystart'){const h=document.querySelector('[data-hire]:not(:disabled)');if(h&&how==='good')h.click();if(!click('[data-day=doors]'))out.push(['no morning',day])}
  run(500);
  if(!Day.board())out.push(['no board',day,S.story.ph]);
  let guard=0;
  while(S.story.ph==='day'&&guard++<60){
   const guests=[...document.querySelectorAll('.guest')];
   if(how!=='idle'&&guests.length){
    guests[how==='good'?0:guests.length-1].click();
    if(S.story.ph==='dayvisit'){if(!click('[data-visit]:not(:disabled)'))out.push(['no choice',day]);if(!S.story.told)out.push(['no result',day]);click('[data-day=lobby]');run(120);continue}
    run(200);
    let g2=0;
    while(!/^day/.test(S.story.ph)&&g2++<40){
     const s=sit(),best=SIT[s.i].a.findIndex(a=>a.st===3);
     if(s.ph==='ask'){if(how==='bad'){click('[data-clue]');click('[data-clue]')}
       click('#ans'+(how==='good'?best:(best+1)%3));let t=0;while(s.ph==='go'&&t++<4000)run(1);if(s.ph==='go')out.push(['stuck',day,s.i])}
     else if(s.ph==='sent'){if(!click('[data-story=refer]'))click('#ans'+best);let t=0;while(S.story.ph==='go'&&t++<4000)run(1);if(S.story.ph==='go')out.push(['stuck2',day,s.i])}
     else if(s.ph==='plan')click('[data-story=skip]');
     else if(s.ph==='check'){if(how==='bad')click('[data-chk="2"]');click('[data-chk="1"]')}
     else if(s.ph==='result')click('[data-story=next]');
     else out.push(['odd',s.ph])}
   }else if(!click('[data-day=wait]')){click('[data-day=end]');click('[data-day=end]')}
   run(120);
   const w=S.shift.list.filter(v=>v.st==='wait').map(v=>v.i).sort().join(),m=walkers.filter(x=>x.q!=null&&!x.go&&x.mode!=='wait').map(x=>x.q).sort().join();
   if(S.story.ph==='day'&&w!==m)out.push(['people',day,w,m]);
  }
  const c={};S.shift.list.forEach(v=>c[v.st]=(c[v.st]||0)+1);
  out.push({day:S.shift.n,sp:S.shift.sp,visits:S.shift.list.filter(v=>v.home).length,time:S.shift.t,stars:S.shift.stars,pay:S.shift.pay+S.shift.all,...c});
  if(S.story.ph!=='dayend')out.push(['not ended',S.story.ph]);
 }
 return out}"""

with sync_playwright() as p:
    b = p.chromium.launch() if Path(p.chromium.executable_path).exists() else p.chromium.launch(channel='chrome')
    for how in ('good', 'bad', 'idle'):
        g = b.new_page(viewport={'width': 1280, 'height': 800})
        g.set_default_timeout(400000)
        g.on('pageerror', lambda e: print('PAGE ERROR', e))
        g.goto(URL); g.wait_for_timeout(800)
        before = g.evaluate("()=>{Guide.finish(true);S.story.stars=[2];S.story.i=1;after();return S.story.i}")
        print(how)
        for r in g.evaluate(PLAY, how): print('  ', r)
        g.click('#tstory')
        print('   story kept:', g.evaluate("[S.story.ph,S.story.i,S.story.stars[0]]"), 'tab', g.evaluate("document.querySelector('#tstory').getAttribute('aria-selected')"))
        # leave and come back in the middle of a day, with a reload and another language
        g.click('#tday'); g.wait_for_timeout(300)
        g.evaluate("()=>{Day.doors();S.shift.list=S.shift.list.filter(v=>!v.home);after()}")
        g.locator('.guest').first.click()
        g.evaluate("()=>{ask(0)}")
        t = g.evaluate("S.shift.t"); i = g.evaluate("S.story.i")
        g.reload(); g.wait_for_timeout(800)
        if not g.evaluate('ENGLISH_ONLY'): g.select_option('#gameLanguage', '2')  # English only for now
        g.click('#tstory'); g.wait_for_timeout(200); g.click('#tday'); g.wait_for_timeout(400)
        print('   back in the day:', g.evaluate("S.shift.t") == t, g.evaluate("S.story.i") == i, g.evaluate("S.story.ph"))
        g.close()
    b.close()
