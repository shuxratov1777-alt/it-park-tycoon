"""Plays the first vertical slice of the career: menu, registration, ID card, Workplace OS, a nizom task with a request
to another unit, the manager's review, a revision, coffee, the company task, end of day, save and reload, 3D desk and kitchen,
languages and phone width. Run: python tools/test_career.py   ('problems' must be empty)"""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
URL = (ROOT / 'index.html').as_uri()
OUT = ROOT / 'tools' / 'shots'
bad = []
def ok(name, value, want=True):
    if value != want: bad.append(f'{name}: {value!r}, not {want!r}')

with sync_playwright() as p:
    b = p.chromium.launch() if Path(p.chromium.executable_path).exists() else p.chromium.launch(channel='chrome')
    for size in ({'width': 1280, 'height': 800}, {'width': 390, 'height': 800}):
        wide = size['width'] > 800
        g = b.new_page(viewport=size, reduced_motion='reduce')
        g.set_default_timeout(15000)
        g.on('pageerror', lambda e: bad.append(f'page error: {e}'))
        g.goto(URL); g.evaluate('localStorage.clear()'); g.reload(); g.wait_for_timeout(900)
        see = lambda q: g.locator(q).first.is_visible()
        # 1. a new player sees the main menu, not a founder
        ok('menu on first visit', see('#career .cvmenu'))
        if wide: OUT.mkdir(exist_ok=True); g.screenshot(path=str(OUT / 'career-menu.png'))
        # 2. registration
        g.click('[data-cv=new]')
        g.click('[data-cv=next]'); ok('name is required', g.locator('#cvErr').inner_text() != '')
        g.fill('[data-f=first]', 'Aziza'); g.fill('[data-f=last]', 'Testova'); g.click('[data-cv=next]')
        ok('appearance step', see('#cvFace'))
        g.click('.pick label:has(input[name=female][value="1"])'); g.wait_for_timeout(200)
        g.click('.pick label:has(input[name=hair][value=b])'); g.click('.pick label:has(input[name=skin][value="3"])')
        g.click('[data-l=glasses]')
        ok('portrait drawn', g.evaluate("!!document.querySelector('#cvFace img')"))
        if wide: g.screenshot(path=str(OUT / 'career-avatar.png'))
        g.click('[data-cv=next]')
        g.select_option('[data-f=dept]', 'u0')
        ok('duty of the unit shown', g.evaluate("document.querySelector('.dutycard').textContent.includes('arizalari muddatini nazorat')"))
        real = g.evaluate("typeof NIZOM!=='undefined'")
        if real:
            ok('real posts of the unit', g.evaluate("[...document.querySelectorAll('input[name=pos]')].map(i=>i.value)"), ['p0', 'p1'])
            ok('the usual post is chosen', g.evaluate("document.querySelector('input[name=pos]:checked').value"), 'p1')
        g.click('[data-cv=next]')
        ok('ID card', see('.idcard')); ok('ID card name', 'Aziza' in g.locator('.idcard').inner_text())
        if real: ok('ID card shows the real post', 'Chief manager' in g.locator('.idcard').inner_text())
        if wide: g.screenshot(path=str(OUT / 'career-idcard.png'))
        g.click('[data-cv=os]')
        ok('career saved', g.evaluate('S.career.first'), 'Aziza')
        ok('look saved', g.evaluate('[S.career.look.female,S.career.look.hair,S.career.look.glasses]'), [True, 'b', True])
        ok('OS open', see('#workos .os'))
        ok('sideways scroll in OS', g.evaluate('document.querySelector("#workos").scrollWidth>document.querySelector("#workos").clientWidth+2'), False)
        # 3. the task: open, ask Control and Execution, decide, write to companies, note, send
        g.click('[data-app=tasks]'); g.locator('[data-task]').first.click(); g.click('[data-do=open]')
        ok('task active', g.evaluate("S.career.tasks[0].status"), 'active')
        if real:
            ok('brief marks the clauses', g.locator('#workos .nz mark').count() >= 5)
            ok('brief has the deadline clause', g.evaluate("document.querySelector('#workos .nz').textContent.includes('arizalari muddatini nazorat')"))
            ok('steps list shown', g.locator('#workos .steps li').count(), 4)
            g.click('[data-do=submit]'); ok('cannot send undecided files', g.evaluate("S.career.tasks[0].tries.length"), 0)
            ok('says what is missing', 'Decide every application' in g.locator('.ostoast').inner_text())
        g.click('[data-do=request][data-to=u6]')
        ok('waiting', g.evaluate("S.career.tasks[0].data.asked.u6"), 'sent')
        g.click('[data-do=wait]'); g.click('[data-do=wait]')
        ok('colleague answered', g.evaluate("S.career.tasks[0].data.asked.u6"), 'answered')
        ok('answer in mail', g.evaluate("S.career.mail.some(m=>m.kind==='date')"))
        # first try on purpose with mistakes: everything 'send' and nothing late
        n = g.evaluate('S.career.tasks[0].data.apps.length')
        for i in range(n): g.select_option(f'[data-mark="{i}"]', 'send')
        g.fill('[data-note]', 'All files are complete and can go to the council.')
        g.click('[data-do=submit]')
        ok('revision asked', g.evaluate("S.career.tasks[0].status"), 'revise')
        ok('notes shown', see('.review.bad'))
        if wide: g.screenshot(path=str(OUT / 'career-revision.png'))
        # the right way
        truth = g.evaluate("S.career.tasks[0].data.apps.map(a=>Work.truth(a))")
        late = g.evaluate("S.career.tasks[0].data.apps.map(a=>Work.isLate(a,S.career.clock.day))")
        for i, t in enumerate(truth):
            g.select_option(f'[data-mark="{i}"]', t)
            if late[i]: g.check(f'[data-late="{i}"]')
            if t != 'send': g.click(f'[data-do=request][data-to=firm][data-i="{i}"]')
        g.fill('[data-note]', 'Two complete files go to the Expert Council. One needs a business plan, one has a wrong TIN. Late files are marked.')
        g.click('[data-do=submit]')
        ok('approved', g.evaluate("S.career.tasks[0].status"), 'done')
        ok('second try averaged', g.evaluate("S.career.perf[0].tries"), 2)
        ok('companies updated', g.evaluate("Object.values(S.career.firms).filter(f=>f.status==='council').length") >= 1)
        # 4. coffee break: the second cup gives less
        e0 = g.evaluate('S.career.needs.energy'); g.click('[data-os=break]'); e1 = g.evaluate('S.career.needs.energy')
        g.click('[data-os=break]'); e2 = g.evaluate('S.career.needs.energy')
        ok('coffee helps', e1 > e0); ok('no endless coffee', round(e2 - e1, 1) < 4)
        # 5. the company task
        g.click('[data-app=tasks]'); g.locator('[data-task]').first.click(); g.click('[data-do=open]')
        wants = g.evaluate("S.career.tasks[1].data.apps.map(a=>a.want)")
        for i, w in enumerate(wants): g.select_option(f'[data-notice="{i}"]', w)
        g.click('[data-do=submit]'); ok('notices sent', g.evaluate("S.career.tasks[1].status"), 'done')
        ok('trust grew', g.evaluate("Object.values(S.career.firms).every(f=>f.trust===60)"))
        # 5b. the Expert Council answered: register the new residents (point 19) or refuse (point 14)
        ok('council mail', g.evaluate("S.career.mail.some(m=>m.kind==='conclusion')"))
        g.click('[data-app=tasks]'); g.locator('[data-task]').first.click(); g.click('[data-do=open]')
        apps = g.evaluate("S.career.tasks.find(t=>t.kind==='enrol').data.apps.map(a=>[a.ok,a.ground])")
        for i, (good, ground) in enumerate(apps):
            g.select_option(f'[data-mark="{i}"]', 'grant' if good else 'refuse')
            if good:
                for k in ('register', 'certificate', 'tax', 'customs', 'bank'): g.check(f'[data-step="{k}"][data-i="{i}"]')
            else: g.select_option(f'[data-ground="{i}"]', ground)
        g.fill('[data-note]', 'Registered under point 19, refused under point 14.')
        g.click('[data-do=submit]'); ok('residents registered', g.evaluate("S.career.tasks.find(t=>t.kind==='enrol').status"), 'done')
        ok('a resident in the registry', g.evaluate("Object.values(S.career.firms).some(f=>f.status==='resident')"))
        # 6. rejected actions
        ok('cannot review own work', g.evaluate("Work.act(S.career,{type:'review',task:'t2',verdict:'approve'}).err"), 'rank')
        ok('cannot mark a closed task', g.evaluate("Work.act(S.career,{type:'mark',task:S.career.tasks[0].id,i:0,value:'send'}).err"), 'closed')
        # 7. other apps
        for a in ('mail', 'firms', 'cal', 'lib', 'me'):
            g.click(f'[data-app={a}]'); ok(f'app {a}', see('.osmain h2'))
        if wide: g.screenshot(path=str(OUT / 'career-profile.png'))
        g.click('[data-app=lib]'); g.fill('[data-q]', 'Export'); ok('library search', g.locator('.dutycard').count() >= 2)
        # 8. end of the day, save, reload, continue
        g.click('[data-app=cal]'); g.click('[data-do=endday]')
        ok('next day', g.evaluate('S.career.clock.day'), 2); ok('paid', g.evaluate('S.career.earned') > 0)
        ok('a new task', g.evaluate("S.career.tasks.filter(t=>t.status==='new').length"), 1)
        g.click('[data-os=close]')
        before = g.evaluate('JSON.stringify(S.career)')
        g.reload(); g.wait_for_timeout(800)
        ok('no menu for a saved player', see('#career'), False)
        ok('same career after reload', g.evaluate('JSON.stringify(S.career)'), before)
        g.click('#careerBtn'); ok('continue opens the OS', see('#workos .os')); g.click('[data-os=close]')
        # 9. languages: the OS has no English words left in Uzbek and Russian
        for lang in (() if g.evaluate('ENGLISH_ONLY') else ('1', '2', '3')):  # English only for now
            g.select_option('#gameLanguage', lang); g.wait_for_timeout(150)
            g.click('#careerBtn')
            for a in ('tasks', 'mail', 'cal', 'me'):
                g.click(f'[data-app={a}]')
                txt = g.locator('.osmain').inner_text()
                for w in ('Tasks', 'Deadline', 'Profile', 'Skills', 'Day ', 'Finish the working day', 'Approved'):
                    if w in txt: bad.append(f'lang {lang} app {a}: English "{w}"')
            g.click('[data-os=close]')
        if not g.evaluate('ENGLISH_ONLY'): g.select_option('#gameLanguage', '0')
        # 10. 3D: the desk on floor 5 and the kitchen on floor 6
        if wide:
            g.evaluate("()=>{S.walkPoint={px:-16.2,pz:-3.4,yaw:0,pitch:0,level:5,plan:2};save()}")
            g.click('#walkStart'); g.wait_for_timeout(1500)
            ok('desk prompt', g.locator('#use3').inner_text(), 'E · Use computer')
            g.screenshot(path=str(OUT / 'career-desk-3d.png'))
            g.keyboard.press('e'); g.wait_for_timeout(300); ok('desk opens OS', see('#workos .os'))
            g.click('[data-os=close]'); g.click('[data-walk=exit]'); g.wait_for_timeout(300)
            g.evaluate("()=>{S.walkPoint={px:6.2,pz:9.35,yaw:-Math.PI/2,pitch:0,level:6,plan:2};save()}")
            g.click('#walkStart'); g.wait_for_timeout(1500)
            txt = g.locator('#use3').inner_text()
            ok('coffee prompt', txt, 'E · Make coffee')
            if txt == 'E · Make coffee':
                e0 = g.evaluate('S.career.needs.energy')
                g.keyboard.press('e'); g.locator('[data-walk=brew]').first.click(); g.wait_for_timeout(2700)
                g.click('[data-walk=cup]'); g.click('[data-walk=drink]')
                ok('coffee in 3D', g.evaluate('S.career.needs.energy') > e0)
                g.screenshot(path=str(OUT / 'career-coffee-3d.png'))
                g.click('[data-walk=tray]')
            g.click('[data-walk=exit]')
        ok('sideways scroll', g.evaluate('document.documentElement.scrollWidth>innerWidth'), False)
        g.close()
    # the other professional tasks: Resident Monitoring and Compliance, played through the screen
    for dept, kind, to, field in (('u1', 'monit', 'u24', 'rows'), ('u4', 'coi', 'u7', 'list')):
        g = b.new_page(viewport={'width': 1280, 'height': 860}); g.on('pageerror', lambda e: bad.append(f'page error: {e}'))
        g.goto(URL + '?play=tower'); g.wait_for_timeout(600)
        g.evaluate(f"()=>{{Guide.finish(true);S.career=Work.fresh({{first:'T',dept:'{dept}',seed:11}});save();WorkOS.open()}}")
        ok(f'{kind} opens on its task', g.evaluate("S.career.tasks[0].kind"), kind)
        g.click('[data-do=open]'); g.click(f'[data-do=request][data-to={to}]'); g.click('[data-do=wait]'); g.click('[data-do=wait]')
        want = g.evaluate(f"S.career.tasks[0].data.{field}.map(x=>S.career.tasks[0].kind==='monit'?Work.monitTruth(x):x.want)")
        for i, w in enumerate(want): g.select_option(f'[data-mark="{i}"]', w)
        g.fill('[data-note]', 'Every item is decided following the duties of the unit regulation.')
        if kind == 'monit': g.screenshot(path=str(OUT / 'task-monit.png'))
        else: g.screenshot(path=str(OUT / 'task-coi.png'))
        g.click('[data-do=submit]'); ok(f'{kind} approved', g.evaluate("S.career.tasks[0].status"), 'done')
        g.close()
    # HR: résumés only in the HR workspace; recruitment played through the screen
    g = b.new_page(viewport={'width': 1280, 'height': 860}); g.on('pageerror', lambda e: bad.append(f'page error: {e}'))
    g.goto(URL + '?play=tower'); g.wait_for_timeout(600)
    g.evaluate("()=>{Guide.finish(true);S.career=Work.fresh({first:'R',dept:'u0',seed:4});save();WorkOS.open()}")
    ok('no Résumés app outside HR', g.locator('[data-app=cv]').count(), 0); g.click('[data-os=close]')
    g.evaluate("()=>{S.career=Work.fresh({first:'H',dept:'u7',seed:4});save();WorkOS.open()}")
    ok('Résumés app in HR', g.locator('[data-app=cv]').count(), 1)
    g.click('[data-do=open]')
    cvs = g.evaluate("S.career.tasks[0].data.cvs.map(c=>Work.qualifies(c))")
    for i, q in enumerate(cvs): g.select_option(f'[data-mark="{i}"]', 'short' if q else 'reject')
    g.click('[data-do=request][data-to=test]'); g.click('[data-do=wait]'); g.click('[data-do=wait]')
    g.click('[data-do=request][data-to=head]'); g.click('[data-do=wait]'); g.click('[data-do=wait]')
    best = g.evaluate("Work.bestCv(S.career.tasks[0].data).id"); g.click(f'[data-choose="{best}"]')
    g.fill('[data-note]', 'Three candidates meet section 4.2; proposing the strongest after the assessment.')
    g.screenshot(path=str(OUT / 'task-recruit.png'))
    g.click('[data-do=submit]'); ok('recruitment approved', g.evaluate("S.career.tasks[0].status"), 'done')
    g.click('[data-app=cv]'); ok('Résumés app opens', g.locator('.osmain h2').inner_text(), 'Résumés')
    g.click('[data-os=close]')
    # 3D in career mode: no founders or Campus team to hire, a work directory
    g.evaluate("()=>{S.walkPoint={px:0,pz:2.65,yaw:0,pitch:0,level:6,plan:2};save()}"); g.click('#walkStart'); g.wait_for_timeout(1500)
    g.keyboard.press('m'); g.wait_for_timeout(300)
    txt = g.locator('#walkPanel').inner_text()
    ok('3D directory for work', 'Kitchen' in txt and 'Next day' not in txt and 'Saida' not in txt and 'Otabek' not in txt, True)
    g.close()
    # an old save keeps playing the tower and sees no menu
    g = b.new_page(); g.goto(URL + '?play=tower'); g.wait_for_timeout(500)
    g.evaluate("()=>{delete S.intro;delete S.career;save()}"); g.goto(URL); g.wait_for_timeout(700)
    ok('old save: no menu', g.locator('#career').first.is_visible(), False)
    # a broken career is put aside, not lost
    g.evaluate("()=>{S.career={v:1,dept:'nope'};save()}"); g.reload(); g.wait_for_timeout(700)
    ok('broken career kept aside', g.evaluate('[!!S.careerOld,!S.career]'), [True, True])
    b.close()
print(len(bad), 'problems'); [print(' -', x) for x in bad]
