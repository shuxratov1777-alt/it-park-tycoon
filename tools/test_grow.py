"""Plays many work days, spends the credits on what founders ask for, and shows when stars and floors come.
good = always the right door, mixed = one wrong door in three, lazy = never builds anything."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parent.parent / 'index.html').as_uri() + '?play=tower'
PLAY = """([how,days])=>{const log=[],bad=[];let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 matchMedia('(prefers-reduced-motion: reduce)');
 const day=()=>{Day.open();
  if(how!=='lazy'&&S.story.ph==='daystart')for(const k of [0,2,1,3])if(S.crew.own.length<2&&S.cash>Team.MATES[k].c+600)Team.hire(k);
  Day.doors();let g=0;
  while(S.story.ph==='day'&&g++<80){
   const w=S.shift.list.filter(v=>v.st==='wait').sort((a,b)=>(a.pat+a.at)-(b.pat+b.at));
   if(how!=='lazy'&&Team.tourOpen()){document.querySelector('[data-day=tour]').click();continue}
   if(!w.length){const b=document.querySelector('[data-day=wait]');if(b)b.click();else break;continue}
   document.querySelector('[data-call="'+w[0].i+'"]').click();
   if(S.story.ph==='dayvisit'){Homes.decide(Park.offer(S.park.people[w[0].i]).options.findIndex(o=>!o.blocked&&!o.cost));Day.lobby();continue}
   const best=bestOf();let t=0;
   if(how==='mixed'&&(ask(0),rnd()<.34)){answer((best+1)%3);if(S.story.ph==='go')skip()}
   while(!/^day/.test(S.story.ph)&&t++<20){const p=S.story.ph;
    if(p==='ask')answer(best);else if(p==='go')skip();else if(p==='sent')own()?answer(best):refer();else if(p==='plan')toCheck();else if(p==='check')check(1);else if(p==='result')nextStory()}
  }
  if(S.story.ph!=='dayend')bad.push(['day not ended',S.story.ph])};
 const buy=()=>{ // first what founders asked for, then stars, then rooms that cost least
  let spent=0,n=0;
  const get=(f,i,t)=>{const r=rooms(f)[i];S.floor=f;sel=i;const c=r?upCost(r):TYPES[t].c;if(S.cash<c)return false;const a=S.cash;r?upgrade():build(t);spent+=a-S.cash;n++;return true};
  for(const w of Grow.wishes()){const x=w.fix;if(x&&!x.locked)get(x.f,x.i,x.t)}
  for(let k=0;k<60;k++){const f=nextFloor();
   if(f&&Grow.canOpen(f)){unlock();continue}
   if(f&&Grow.total()>=FLOORS[f].stars&&S.cash>FLOORS[f].cost*.5)break; // save for the floor
   const free=[];for(const f of S.open)FLOORS[f].rooms.forEach((_,i)=>{const r=rooms(f)[i],t=r?r.t:FLOORS[f].fix[i]||(sum(all(),'cafe')?'lab':'cafe');if(!r||r.l<3)free.push([r?upCost(r)*1.3:TYPES[t].c,f,i,t])});
   free.sort((a,b)=>a[0]-b[0]);if(!free.length||!get(...free[0].slice(1)))break}
  S.floor=5;return [n,spent]};
 for(let k=0;k<days;k++){day();
  const s=S.shift,c={};s.list.forEach(v=>c[v.st]=(c[v.st]||0)+1);
  const w=Grow.wishes().map(w=>w.k+' '+w.n+'x'+w.m);
  const b=how==='lazy'?[0,0]:buy();
  if(how!=='lazy'&&!S.job&&power()){S.job={...S.off[0],done:0}}
  log.push(`day ${s.n}${s.sp?' '+s.sp:''}: ${c.ok||0}/${s.list.length} ${'*'.repeat(s.stars)} until ${540+s.t>0?String(9+Math.floor(s.t/60))+':'+String(s.t%60).padStart(2,'0'):''} | pay ${s.pay+s.all} tower ${s.tower} | bought ${b[0]} for ${b[1]}, left ${S.cash} | floors ${S.open.join(',')} stars ${S.open.map(f=>Grow.stars(f)).join('')} | ${w.join('; ')}`)}
 return [log,bad]}"""

with sync_playwright() as p:
    b = p.chromium.launch() if Path(p.chromium.executable_path).exists() else p.chromium.launch(channel='chrome')
    for how, days in (('good', 14), ('mixed', 16), ('lazy', 7)):
        g = b.new_context(reduced_motion='reduce').new_page()
        g.on('pageerror', lambda e: print('PAGE ERROR', e))
        g.goto(URL); g.wait_for_timeout(700)
        log, bad = g.evaluate(PLAY, [how, days])
        print(how, '-', len(bad), 'problems', bad[:3])
        print('\n'.join('  ' + l for l in log))
        g.close()
    b.close()
