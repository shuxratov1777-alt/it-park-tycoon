"""Clicks through the first steps of a new player, then checks colleagues, special days, visits of founders and the ending."""
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parent.parent / 'index.html').as_uri() + '?play=tower'
bad = []
def ok(name, value, want=True):
    if value != want: bad.append(f'{name}: {value}, not {want}')

with sync_playwright() as p:
    b = p.chromium.launch() if Path(p.chromium.executable_path).exists() else p.chromium.launch(channel='chrome')
    for size in ({'width': 1280, 'height': 800}, {'width': 390, 'height': 800}):
        g = b.new_page(viewport=size, reduced_motion='reduce')
        g.set_default_timeout(15000)
        g.on('pageerror', lambda e: bad.append(f'page error: {e}'))
        g.goto(URL); g.wait_for_timeout(700)
        see = lambda q: g.locator(q).first.is_visible()
        # step 1: only the first founder
        for q in ('#tabs', '#learn', '#speed', '#tower', '#walkStart', '#explore'): ok(f'step 1 hides {q}', see(q), False)
        g.click('[data-clue="0"]'); g.click('#ans1')
        for _ in range(12):
            ph = g.evaluate('S.story.ph')
            if ph == 'result': break
            if ph == 'check': g.click('[data-chk="1"]')
            elif see('[data-story=skip]'): g.click('[data-story=skip]')
            g.wait_for_timeout(250)
        ok('step 2', g.evaluate('S.intro'), 2); ok('step 2 shows Build', see('#tbuild')); ok('step 2 hides Day', see('#tday'), False)
        g.reload(); g.wait_for_timeout(700); ok('kept after reload', g.evaluate('S.intro'), 2)
        g.click('#firstSteps .go'); g.click('#room .go')
        ok('step 3', g.evaluate('S.intro'), 3); ok('step 3 shows Day', see('#tday'))
        g.click('#firstSteps .go'); ok('first day', g.evaluate('S.story.ph'), 'day')
        g.click('[data-day=end]'); g.click('[data-day=end]')
        ok('all open', g.evaluate('S.intro'), None); ok('everything shown', see('#learn') and see('#parkBtn') and not see('#firstSteps'))
        ok('sideways scroll', g.evaluate('document.documentElement.scrollWidth>innerWidth'), False)
        # the founder of step 1 has a desk and comes back on day 2
        ok('company', g.evaluate('Homes.all().length'), 1)
        g.click('[data-day=open]'); ok('morning', g.evaluate('S.story.ph'), 'daystart')
        g.evaluate('()=>{S.cash=3000;after()}')
        before = g.evaluate('[Grow.help().wait,S.cash]'); g.click('[data-hire="0"]')
        ok('host', g.evaluate('[Grow.help().wait,S.cash]'), [before[0] + 25, before[1] - 250])
        g.click('[data-hire="4"]'); g.click('[data-day=doors]')
        ok('visitor', g.evaluate('S.shift.list.filter(v=>v.home).map(v=>v.i)'), [0])
        g.locator('.guest').first.click(); g.click('[data-day=door]'); ok('right door shown', see('.tip'))
        g.evaluate('()=>{answer(bestOf());skip();toCheck();check(1);nextStory();Day.pass(30);after()}')
        g.click('.guest.firm'); g.locator('[data-visit]:not([disabled])').last.click()
        ok('grows', g.evaluate('S.park.people[0].step'), 1); g.click('[data-day=lobby]'); ok('back in the lobby', g.evaluate('S.story.ph'), 'day')
        # special days
        day = lambda n: g.evaluate("n=>{delete S.shift;S.days={n:n-1,seen:[],back:[]};Object.assign(S.story,freshStory());Day.open();Day.doors()}", n)
        ok('order', g.evaluate('[1,2,3,4,5,7,9,11].map(Team.special)'), ['', '', 'lift', '', 'tour', 'demo', 'night', 'lift'])
        day(5); g.evaluate('()=>{Day.pass(120);after()}'); was = g.evaluate('S.cash'); g.click('[data-day=tour]'); ok('tour', g.evaluate('S.cash') - was, 300)
        day(5); rep = g.evaluate('S.rep'); g.evaluate('()=>{Day.pass(241)}'); ok('late tour', g.evaluate('S.shift.tour'), 'late')
        day(9); ok('night has 13 visitors or more', g.evaluate('S.shift.list.length') >= 13)
        # picture and ending
        g.evaluate('()=>{Day.pause();S.won=true;Finale.open()}'); g.wait_for_timeout(1200)
        ok('picture', g.evaluate('Finale.file().then(f=>f.size>30000)')); ok('ending', see('#finTitle'))
        g.click('[data-finale=close]'); ok('closed', see('#finale'), False)
        g.close()
    # an old save has no first steps
    g = b.new_page(); g.goto(URL)
    g.evaluate("()=>{delete S.intro;S.cash=1234;S.days={n:4,seen:[1,2],back:[]};save()}"); g.reload(); g.wait_for_timeout(600)
    ok('old save', g.evaluate("[S.cash>=1234,document.querySelector('#firstSteps').hidden,S.days.n]"), [True, True, 4])
    b.close()
print('\n'.join(bad)); print(len(bad), 'problems')
raise SystemExit(bool(bad))
