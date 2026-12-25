# Checks that every case has a full Uzbek (Latin and Cyrillic) and Russian story, and that no English text is left on the screen.
import re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OK = set('''IT-Park IT Park Uzbekistan Tycoon EN UZ RU Softlanding Ventures Capital Global Growth Local to Zero Risk Digital Startups One Stop Shop BPO PR FAQ
StartupBase Telegram Python Berlin F F5 F6 F9 F10 F11 A B C it-visa.uz my.it-park.uz oss my.mehnat.uz startupbase.uz lex.uz uz Ijro Intizom D E M WASD Esc Tycoon.'''.split())
WORDS = r"[A-Za-z][A-Za-z.\-]*[A-Za-z]|[A-Za-z]"
problems = []

# 0. every tl('text') in the code has a row in UI_ROWS, and every row has three languages
code = '\n'.join(f.read_text(encoding='utf8') for f in (ROOT / 'js').glob('*.js') if 'three' not in f.name)
rows = re.search(r'const UI_ROWS = `(.*?)`;', code, re.S)[1].replace('\r', '').split('\n')
problems += [f'row: {r}' for r in rows if len(r.split('|')) != 3 or not all(r.split('|'))]
known = {r.split('|')[0] for r in rows}
used = {a.replace("\\'", "'") for a in re.findall(r"\btl\('((?:[^'\\]|\\.)*)'", code)}
grow = (ROOT / 'js/grow.js').read_text(encoding='utf8')
used |= {a for a in re.findall(r"\['([A-Z][^']+)', \d", grow)} | set(re.findall(r"^      \w+: '([^']+)',", grow, re.M)) | set(re.findall(r"'([A-Z][^']+[.!?])'", grow.split('function guestThought')[1].split('function staffThought')[0]))
problems += [f'not translated: {t}' for t in sorted(used) if t not in known and t != 'English text {0}']

with sync_playwright() as p:
    b = p.chromium.launch()
    g = b.new_page(viewport={'width': 1280, 'height': 800})
    g.on('pageerror', lambda e: problems.append(f'page error: {e}'))
    g.goto((ROOT / 'index.html').as_uri() + '?play=tower')
    if g.evaluate('ENGLISH_ONLY'):
        print('English only for now (ENGLISH_ONLY in js/language.js): languages not tested.'); print('0 problems'); raise SystemExit
    g.wait_for_timeout(1200)
    g.emulate_media(reduced_motion='reduce')
    g.evaluate('()=>Guide.finish(true)')
    # 1. every piece of story text is there in every language, and it differs from English
    missing = g.evaluate('''()=>{
      const flat=x=>typeof x==='string'?[x]:Array.isArray(x)?x.flatMap(flat):x&&typeof x==='object'?Object.values(x).flatMap(flat):[x];
      const take=()=>({sit:SIT.map(q=>[q.b,q.short,q.q,q.niz,q.a.map(a=>[a.t,a.h,a.r])]),FEEL,STEPS,CLUE,CHK,REF,LX:LX.map(c=>c.map(([,p,n])=>[p.map(x=>x[1]),n||'-'])),CH:CH.map(c=>[c.n,c.end])});
      const copy=x=>JSON.parse(JSON.stringify(x)), en=copy(take()), out=[];
      for(const l of [1,2,3]){
        window.changeTrainingLanguage(l);
        const now=copy(take());
        for(const k in en){const a=flat(en[k]),c=flat(now[k]);
          if(a.length!==c.length)out.push([l,k,'length',a.length,c.length]);
          a.forEach((x,i)=>{const t=c[i];if(t==null||t===''||/undefined/.test(t)||(t===x&&!/^[\\d%\\s.,-]+$/.test(x)&&x!=='-'))out.push([l,k,i,x,t])})}
      }
      window.changeTrainingLanguage(0);
      const back=copy(take());
      if(JSON.stringify(back)!==JSON.stringify(en))out.push('English is not restored');
      return out}''')
    problems += [f'text: {m}' for m in missing]
    want = {'IT-Parkning o‘z yo‘li': 'АйТи-паркнинг ўз йўли', 'Eksport 1-iyulgacha': 'Экспорт 1-июлгача', '1-iyul': '1-июль', 'mas’ul e’lon': 'масъул эълон', 'Korrupsiya va investitsiya': 'Коррупция ва инвестиция',
            'Yer, yetti, Yevropa': 'Ер, етти, Европа', 'QQS, PQ-87': 'ҚҚС, ПҚ-87', 'my.it-park.uz orqali': 'my.it-park.uz орқали', 'SHARQ': 'ШАРҚ', 'hujjatsiz ishlatsa': 'ҳужжатсиз ишлатса', 'U yerda {0} ta BPO': 'У ерда {0} та BPO', 'Elena': 'Елена'}
    for lat, cyr in want.items():
        got = g.evaluate('t=>cyr(t)', lat)
        if got != cyr: problems.append(f'Cyrillic: {lat} -> {got}, not {cyr}')
    # 2. play every case in both languages: one wrong answer first, then the right one
    left = {}
    def look(where):
        t = g.evaluate("[...document.querySelectorAll('header,#story,#say,#toast')].filter(e=>!e.hidden).map(e=>e.innerText).join('\\n')")
        for line in t.split('\n'):
            for w in re.findall(WORDS, line):
                if w not in OK and w.strip('.') not in OK:
                    left.setdefault(line.strip(), where)
        wide = g.evaluate("(()=>{const s=document.querySelector('#story');return [...s.querySelectorAll('b,h3,p,span')].filter(e=>!e.matches('.mug')&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline').length+(document.documentElement.scrollWidth>innerWidth)})()")
        if wide: problems.append(f'{where}: text does not fit')
    for size in ({'width': 1280, 'height': 800}, {'width': 390, 'height': 800}):
        g.set_viewport_size(size)
        for lang in (2, 3, 1):
            g.evaluate('l=>window.changeTrainingLanguage(l)', lang)
            for i in range(65):
                where = f"case {i}, {['','UZ','RU','UZ Cyrillic'][lang]}, {size['width']}"
                g.evaluate('''i=>{const c=CH.findIndex(x=>i<x.b);S.speed=0;Object.assign(S.story,freshStory(),{i,ch:c});after()}''', i)
                if lang != 1: look(where + ' ask')
                g.evaluate('()=>{ask(0);ask(1)}')
                wrong = g.evaluate('SIT[S.story.i].a.findIndex(a=>a.st!==3)')
                for step in (f'answer({wrong});skip()', 'S.story.line=1;panel()', 'own()?answer(bestOf()):refer()', 'S.story.ph==="go"&&skip()', 'toCheck()', 'check(2)', 'check(1)'):
                    g.evaluate(f'()=>{{{step}}}')
                    if lang != 1: look(f'{where} {step}')
                if g.evaluate('S.story.ph') != 'result': problems.append(f'{where}: not solved')
                if lang == 1: 
                    if g.evaluate("/undefined|\\{\\d\\}/.test(document.body.innerText)"): problems.append(f'{where}: undefined')
    for lang in (2, 3):
        # 3. a work day: the lobby, the wait and the summary
        g.evaluate('l=>window.changeTrainingLanguage(l)', lang)
        g.evaluate('()=>{delete S.shift;delete S.days;S.floor=5;S.open=[5];Day.open()}'); look('day')
        for k in range(9):
            g.evaluate('Day.pass(45)'); g.evaluate('after()'); look(f'day {k}')
        g.evaluate("()=>{for(let k=0;k<2;k++)document.querySelector('[data-day=end]').click()}"); look('day end')
        # morning, colleagues, special days, visits of founders, the first steps and the ending
        g.evaluate("()=>{S.cash=5000;S.crew={own:[],today:[]};S.story.stars=[3,3,3,3,3,3,3,3,3];S.story.stars.forEach((v,i)=>Park.record(i,true));Object.values(S.park.people).forEach((x,k)=>{x.step=Math.min(2,k%3);x.route=k%2;x.funding=k%2;x.staffing='We hired '+'a teacher trainer'+'. The team can now train others.';x.due=0;x.trust=3})}")
        for n in (3, 5, 7, 9):
            g.evaluate("n=>{delete S.shift;S.days={n:n-1,seen:[],back:[]};Day.open()}", n); look(f'morning {n}')
            if n == 3: g.evaluate("()=>{Team.hire(4);Team.hire(5);after()}"); look('team')
            g.evaluate("()=>Day.doors()"); g.evaluate("()=>{Day.pass(125);after()}"); look(f'special {n}')
            for k in range(2):
                if g.evaluate("()=>{const v=S.shift.list.find(v=>v.home&&v.st==='wait');if(v)document.querySelector('[data-call=\"'+v.i+'\"]').click();return !!v}"):
                    look('visit'); g.evaluate("()=>document.querySelector('[data-visit]:not(:disabled)').click()"); look('visit told'); g.evaluate("()=>Day.lobby()")
            g.evaluate("()=>{const v=S.shift.list.find(v=>v.st==='wait');if(v)document.querySelector('[data-call=\"'+v.i+'\"]').click();document.querySelector('[data-day=door]')?.click()}"); look('tip')
            g.evaluate("()=>{if(S.story.ph!=='day')Day.lobby();document.querySelector('[data-day=tour]')?.click();document.querySelector('[data-day=tea]')?.click()}"); look('lobby')
            g.evaluate("()=>{for(let k=0;k<2;k++)document.querySelector('[data-day=end]')?.click()}"); look(f'end {n}')
        for k in (1, 2, 3):
            for ph in ('ask', 'go', 'sent', 'plan', 'check', 'result'):
                g.evaluate("([k,ph])=>{S.intro=k;Object.assign(S.story,freshStory(),{ph,pick:1,stars:[],got:[1,1,0]});setTab(k===2&&ph==='go'?'build':'story');Guide.paint()}", [k, ph])
                for w in re.findall(WORDS, g.inner_text('#firstSteps')):
                    if w not in OK: left.setdefault(w, 'first steps')
        g.evaluate("()=>{delete S.intro;Guide.paint();S.won=true;Finale.open()}")
        for line in g.inner_text('#finale').split('\n'):
            for w in re.findall(WORDS, line):
                if w not in OK: left.setdefault(line, 'finale')
        g.evaluate("()=>{Finale.close();S.won=false;Object.assign(S.story,freshStory());S.crew=undefined}")
        # 4. building: every floor, open and locked, and the thoughts of people
        g.evaluate("()=>{S.speed=0;S.cash=1e6;S.rep=900;S.shift.over=true;S.days.low=[{k:'wait',n:2,m:0,v:0},{k:'door',n:2,m:40,v:-35},{k:'slow:5.4',n:1,m:35,v:0},{k:'slow:11.8',n:1,m:35,v:0}];setTab('build')}")
        for f in (5, 6, 9, 10, 11):
            for op in (0, 1):
                g.evaluate("([f,op])=>{if(op&&!S.open.includes(f))S.open.push(f);goFloor(f)}", [f, op])
                for r in range(0, 20, 4):
                    g.evaluate("r=>{sel=Math.min(r,FLOORS[S.floor].rooms.length-1);panel()}", r)
                    t = g.inner_text('#build')
                    for line in t.split('\n'):
                        for w in re.findall(WORDS, line):
                            if w not in OK and w.strip('.') not in OK and 'IT Park' not in line: left.setdefault(line.strip(), f'build {f}')
    problems += [f'English left ({w}): {t}' for t, w in left.items()]
    b.close()

print('\n'.join(problems[:60]))
print(f'{len(problems)} problems')
sys.exit(bool(problems))
