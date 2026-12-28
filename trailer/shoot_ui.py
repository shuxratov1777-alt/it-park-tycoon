"""Records the interface scenes of the trailer from the real game.

    python shoot_ui.py reg os founder impact career

All people and companies are the game's invented ones. Each clip is written to
work/frames/<name>/00000.jpg ... plus events.json (clicks, typing) for the sound.
"""
import sys, json
from cap import *

LOOK = "{female:true,hair:'b',hc:0,skin:3,glasses:true,beard:false,wear:'jacket',cloth:2}"
W, H = 1280, 720


def reg():
    """Scene 02: main menu, new career, name, appearance, unit, position, ID card."""
    c = Cap(W, H)
    c.cursor()
    c.start('reg')
    c.look(zoom=1.0, now=True)
    c.hold(0.5)
    c.look('#career .cvmenu', 1.35)
    c.click('[data-cv=new]', dur=0.7, after=0.35)
    # About you
    c.look('#career form, #career .cvbody, #career', 1.5)
    c.type('[data-f=first]', 'Aziza', cps=12)
    c.type('[data-f=last]', 'Karimova', cps=14)
    c.hold(0.2)
    c.click('[data-cv=next]', after=0.3)
    # Appearance
    c.look('#cvFace', 1.6, dx=180)
    c.click('.pick label:has(input[name=female][value="1"])', dur=0.45, after=0.25)
    c.click('.pick label:has(input[name=hair][value=b])', dur=0.4, after=0.25)
    c.click('.pick label:has(input[name=skin][value="3"])', dur=0.4, after=0.2)
    c.click('.pick label:has(input[name=cloth][value="2"])', dur=0.4, after=0.2)
    c.click('[data-l=glasses]', dur=0.4, after=0.45)
    c.click('[data-cv=next]', after=0.3)
    # Unit and position
    c.look('select[data-f=dept]', 1.45, dy=120)
    c.choose('select[data-f=dept]', 'u0', after=0.5)
    c.click('label:has(input[name=pos][value=p1])', dur=0.45, after=0.6)
    c.click('[data-cv=next]', after=0.2)
    # ID card
    c.hide_cursor()
    c.look('figure.idcard', 2.0)
    c.ev('id')
    c.hold(2.6)
    c.end()
    c.close()


def os_task():
    """Scene 04: Workplace OS, the resident applications task, sent and reviewed."""
    c = Cap(W, H, url=GAME + '?play=tower')
    c.js(f"""()=>{{Guide.finish(true);S.career=Work.fresh({{first:'Aziza',last:'Karimova',display:'Aziza',dept:'u0',pos:'p1',mode:'casual',seed:11,look:{LOOK}}});S.menu=1;save();
        document.querySelectorAll('dialog[open]').forEach(d=>d.close());WorkOS.open('mail')}}""")
    c.tick(0.6)
    c.cursor()
    c.start('os')
    c.look(zoom=1.12, now=True)
    c.hold(0.4)
    c.click('[data-mail]', dur=0.5, after=0.9)            # mail from the head of unit
    c.look('#workos .osmain', 1.25)
    c.click('[data-app=tasks]', dur=0.45, after=0.3)
    c.click('#workos [data-task]', dur=0.4, after=0.4)
    c.click('[data-do=open]', dur=0.5, after=0.5)
    # ask Control and Execution for the missing date, then wait for the answer
    c.look('[data-do=request][data-to=u6]', 1.7)
    c.click('[data-do=request][data-to=u6]', dur=0.5, after=0.35)
    c.ev('ping')
    c.click('[data-do=wait]', dur=0.35, after=0.15)
    c.js("()=>document.querySelector('[data-do=wait]')&&document.querySelector('[data-do=wait]').click()")
    c.ev('ping')
    c.hold(0.3)
    truth = c.js("()=>S.career.tasks[0].data.apps.map(a=>Work.truth(a))")
    late = c.js("()=>S.career.tasks[0].data.apps.map(a=>Work.isLate(a,S.career.clock.day))")
    c.look('select[data-mark="0"]', 1.55, dx=-260)
    for i, t in enumerate(truth):
        fast = i >= 2
        c.choose(f'select[data-mark="{i}"]', t, dur=0.25 if fast else 0.45, after=0.1 if fast else 0.25)
        if late[i]:
            c.click(f'[data-late="{i}"]', dur=0.25, after=0.1)
        if t != 'send':
            c.js(f"""()=>{{const b=document.querySelector('[data-do=request][data-to=firm][data-i="{i}"]');if(b)b.click()}}""")
        if i == 1:
            c.look(f'select[data-mark="3"]', 1.45, dx=-260)
    c.look('textarea[data-note]', 1.6)
    c.type('textarea[data-note]', 'Two complete files go to the Expert Council. One needs a business plan, one has a wrong TIN.', cps=55)
    c.hold(0.2)
    c.look('[data-do=submit]', 1.3, dx=-300, dy=-200)
    c.click('[data-do=submit]', dur=0.5, after=0.2)
    c.ev('success')
    c.hide_cursor()
    c.look('#workos .review, #workos .done, #workos .osmain', 1.3)
    c.hold(2.4)
    print('  status', c.js("()=>S.career.tasks[0].status"))
    c.end()
    c.close()


def founder():
    """Scene 05: a founder with a question, the interview, the advice and the result."""
    c = Cap(W, H, url=GAME + '?play=tower')
    c.js("()=>{Guide.finish(true);save();Day.open();if(S.story.ph==='daystart')Day.doors()}")
    c.tick(9)                                   # founders come up by lift and wait
    c.cursor()
    c.start('founder')
    c.look(at=(470, 360), zoom=1.25, now=True)
    c.hold(1.3)
    c.look(at=(1060, 330), zoom=1.45)
    c.hold(0.5)
    c.click('.guest', dur=0.6, after=0.7)
    c.ev('ping')
    c.click('[data-clue]', dur=0.5, after=1.1)  # first interview question
    best = c.js("()=>SIT[S.story.i].a.findIndex(a=>a.st===3)")
    c.look(f'#ans{best}', 1.5, dy=-60)
    c.click(f'#ans{best}', dur=0.6, after=0.3)
    # the founder walks to the right division on the map
    c.hide_cursor()
    c.look(at=(460, 380), zoom=1.3)
    c.hold(2.4)
    c.js("()=>{if(S.story.ph==='go')skip()}")
    c.hold(0.2)
    c.look(at=(1060, 360), zoom=1.45)
    if c.js("()=>S.story.ph") == 'plan':
        c.click('[data-story=skip]', dur=0.5, after=0.6)
    if c.js("()=>S.story.ph") == 'check':
        c.click('[data-chk="1"]', dur=0.5, after=0.4)
    c.ev('success')
    c.hide_cursor()
    c.look(at=(1060, 400), zoom=1.5)
    c.hold(2.6)
    print('  phase', c.js("()=>S.story.ph"))
    c.end()
    c.close()


def impact():
    """Scene 08: tower goals, campus, simulated export indicators, the company registry."""
    c = Cap(W, H, url=GAME + '?play=tower')
    c.js("()=>{delete S.park;Guide.finish(true);S.story.stars=Array(65).fill(3);S.cash=50000;save()}")
    c.g.reload()
    c.tick(1)
    c.js("()=>{Guide.finish(true);$('tbuild').click()}")
    c.tick(0.5)
    c.cursor()
    c.start('impact')
    c.look(at=(640, 360), zoom=1.15, now=True)
    c.look(at=(1060, 330), zoom=1.5)
    c.hold(2.6)
    c.hide_cursor()
    c.js("()=>$('parkBtn').click()")
    c.ev('whoosh')
    c.look(at=(640, 360), zoom=1.08, now=True)
    c.look(at=(560, 360), zoom=1.22)
    c.hold(2.6)
    c.js("()=>document.querySelector('#campus [data-do=close]').click()")
    # an analyst's month: simulated exports and jobs by region
    c.js(f"""()=>{{S.career=Work.fresh({{first:'Aziza',last:'Karimova',dept:'u31',pos:'p1',seed:7,look:{LOOK}}});S.menu=1;save();WorkOS.open();
         const b=document.querySelector('[data-do=open]');if(b)b.click()}}""")
    c.tick(0.3)
    c.look('#workos table', 1.0, now=True)
    c.look('#workos table', 1.6)
    c.hold(3.4)
    # the registry after a finished task
    c.js("""()=>{const st=Work.fresh({first:'Aziza',last:'Karimova',dept:'u0',pos:'p1',seed:11,look:%s});S.career=st;
      const t=st.tasks[0];Work.act(st,{type:'open',task:t.id});Work.act(st,{type:'request',task:t.id,to:'u6'});Work.act(st,{type:'wait'});Work.act(st,{type:'wait'});
      t.data.apps.forEach((a,i)=>{const v=Work.truth(a);Work.act(st,{type:'mark',task:t.id,i,value:v});if(Work.isLate(a,st.clock.day))Work.act(st,{type:'late',task:t.id,i,value:true});if(v!=='send')Work.act(st,{type:'request',task:t.id,to:'firm',i})});
      Work.act(st,{type:'write',task:t.id,value:'Two complete files go to the Expert Council. One needs a business plan.'});Work.act(st,{type:'submit',task:t.id});
      const t2=st.tasks.find(x=>x.kind==='notify');if(t2){Work.act(st,{type:'open',task:t2.id});t2.data.apps.forEach((a,i)=>Work.act(st,{type:'notice',task:t2.id,i,value:a.want}));Work.act(st,{type:'submit',task:t2.id})}
      save();WorkOS.open('firms')}""" % LOOK)
    c.tick(0.3)
    c.look(at=(700, 330), zoom=1.15, now=True)
    c.look(at=(760, 300), zoom=1.35)
    c.hold(3.2)
    print('  firms', c.js("()=>Object.keys(S.career.firms||{}).length"))
    c.end()
    c.close()


def career():
    """Scene 09: profile, promotion, and the ladder of posts of a unit."""
    c = Cap(W, H, url=GAME + '?play=tower')
    dept = 'u24'   # Accounting: leading accountant, deputy chief accountant, chief accountant (head)
    low = c.js(f"()=>Work.positionsOf('{dept}').filter(p=>!p.exclusive).sort((a,b)=>a.rank-b.rank)[0].id")
    c.js(f"""()=>{{Guide.finish(true);S.career=Work.fresh({{first:'Aziza',last:'Karimova',display:'Aziza',dept:'{dept}',pos:'{low}',seed:5,look:{LOOK}}});
        S.career.xp=460;S.career.perf=[{{task:'t1',score:86,tries:1}},{{task:'t2',score:91,tries:1}},{{task:'t3',score:94,tries:1}}];S.menu=1;save();
        document.querySelectorAll('dialog[open]').forEach(d=>d.close());WorkOS.open('me')}}""")
    c.tick(0.4)
    c.cursor()
    c.start('career')
    c.look(at=(640, 360), zoom=1.12, now=True)
    c.hold(0.6)
    c.look('#workos .osmain', 1.3, dy=-40)
    c.hold(1.6)
    ok = c.click('[data-do=promote]', dur=0.7, after=0.4)
    c.ev('success')
    c.hold(1.6)
    print('  promoted', ok, c.js("()=>S.career.pos"))
    # the posts of the unit, from intern to head
    c.hide_cursor()
    c.js(f"""()=>{{WorkOS.close();Career.menu();const n=document.querySelector('[data-cv=new]');n.click();if(document.querySelector('[data-cv=new]'))document.querySelector('[data-cv=new]').click()}}""")
    c.tick(0.2)
    c.js("""()=>{const f=document.querySelector('[data-f=first]');if(f){f.value='Aziza';f.dispatchEvent(new Event('input',{bubbles:true}))}
        document.querySelector('[data-cv=next]').click();document.querySelector('[data-cv=next]').click()}""")
    c.tick(0.2)
    c.choose('select[data-f=dept]', dept, dur=0.01, after=0.05)
    c.hide_cursor()
    c.look(':has(> label > input[name=pos])', 1.0, now=True)
    c.look(':has(> label > input[name=pos])', 1.75, dy=20)
    c.hold(3.4)
    c.end()
    c.close()


SCENES = {'reg': reg, 'os': os_task, 'founder': founder, 'impact': impact, 'career': career}
if __name__ == '__main__':
    for name in sys.argv[1:] or SCENES:
        SCENES[name]()
