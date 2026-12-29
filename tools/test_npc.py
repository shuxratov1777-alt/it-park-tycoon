"""The employees' working day in the real floors (js/npc.js): arrive by lift, sit and type, coffee in the
kitchen, team meetings, lunch, and leaving by lift; with walls and personal space checked all the time.

    python tools/test_npc.py [--shots]

The NPC clock is set to moments of the day (Cine3D.npcClock) and the floor is watched for up to a minute
each. Every 0.5 s: nobody stands inside a wall, nobody is closer than 0.42 m to another person.
Founder mode (free walk, floor 6) and career mode (an employee of Ijro Intizom, floor 6) are both run.
Pictures go to tools/shots/npc/ with --shots.
"""
import json, sys, pathlib, collections
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / 'index.html').as_uri() + '?play=tower'
OUT = pathlib.Path(__file__).resolve().parent / 'shots' / 'npc'
OUT.mkdir(parents=True, exist_ok=True)
problems, info = [], {}
streak = collections.Counter()


def ok(name, cond, detail=''):
    if not cond:
        problems.append(f'{name} {detail}'.strip())


def watch(g, seconds, until=None, label=''):
    """Run the floor for a while, checking walls and personal space; stop early when until(npc) is true."""
    npc = []
    for _ in range(int(seconds * 2)):
        g.wait_for_timeout(500)
        bad = g.evaluate("()=>Cine3D.npcCheck()")
        now = set()
        for b in bad:
            key = tuple(b[:3]) if b[0] == 'close' else tuple(b[:2])
            now.add(key)
            streak[key] += 1
            if streak[key] == 4:   # two seconds in a row: a real overlap, not a passing touch
                problems.append(f'{label}: {b}')
        for k in list(streak):
            if k not in now:
                del streak[k]
        npc = g.evaluate("()=>Cine3D.npc()")
        if until and until(npc):
            break
    return npc


def shot(g, name):
    if '--shots' in sys.argv:
        g.screenshot(path=str(OUT / f'{name}.png'))


def start(p, career):
    b = p.chromium.launch(args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
    g = b.new_page(viewport={'width': 1280, 'height': 720})
    g.on('pageerror', lambda e: problems.append('page error: ' + str(e)[:200]))
    g.on('console', lambda m: m.type == 'error' and problems.append('console: ' + m.text[:200]))
    g.goto(URL)
    g.wait_for_timeout(800)
    if career:
        g.evaluate("()=>{S.career=Work.fresh({first:'Test',last:'Player',dept:'u6',pos:'p1'});save()}")
    g.evaluate("()=>{Guide.finish(true);S.walkPoint={px:0,pz:2.65,yaw:0,pitch:0,level:6,plan:2};$('walkStart').click()}")
    g.wait_for_function("()=>Cine3D.npc().length>10&&Cine3D.people().every(p=>p.anim)", timeout=90000)
    g.add_style_tag(content='#walkTop,#walkHelp,#use3,#reticle,#pad3{visibility:hidden!important}')
    return b, g


def rebuild(g, minute):
    """The floor built at this time of day: everyone where the schedule puts them."""
    g.evaluate(f"()=>{{Cine3D.npcClock({minute});Cine3D.light('midday')}}")
    g.wait_for_function("()=>Cine3D.npc().length>10&&Cine3D.people().every(p=>p.anim)", timeout=60000)
    g.wait_for_timeout(600)
    return g.evaluate("()=>Cine3D.npc()")


def founder(p):
    b, g = start(p, False)
    npc = g.evaluate("()=>Cine3D.npc()")
    info['founder_npcs'] = len(npc)
    for x in npc:
        ok('profile complete', x['name'] and x['post'] and x['unitName'] and x['task'] and x['day'], x['name'])
    info['with_nizom_unit'] = sum(1 for x in npc if x['unit'])
    info['with_duty'] = sum(1 for x in npc if x['duty'])
    ok('most employees belong to a nizom unit', info['with_nizom_unit'] >= len(npc) * .5, str(info['with_nizom_unit']))

    # 9:40: everyone with a chair sits and types
    npc = rebuild(g, 580)
    seated = [x for x in npc if x['seat']]
    typing = [x for x in seated if x['seated'] and x['anim'] == 'type']
    info['work_0940'] = f'{len(typing)}/{len(seated)} typing at their desks'
    ok('desk staff sit and type at 9:40', len(typing) >= len(seated) * .9, info['work_0940'])
    shot(g, 'work-0940')

    # arrival: built at 8:30 nobody is in; at 9:20 they come out of the lifts and walk to their desks
    npc = rebuild(g, 510)
    away = [x for x in npc if x['hidden']]
    info['away_0830'] = f'{len(away)}/{len(npc)}'
    ok('nobody in before 8:35', len(away) == len(npc), info['away_0830'])
    g.evaluate("()=>Cine3D.npcClock(560)")
    firsts, seen = {}, set()
    for _ in range(140):
        g.wait_for_timeout(500)
        for x in g.evaluate("()=>Cine3D.npc()"):
            if not x['hidden'] and x['name'] not in seen:
                seen.add(x['name'])
                firsts[x['name']] = (x['x'], x['z'])
        if g.evaluate("()=>Cine3D.npc().filter(x=>x.seat).every(x=>x.seated)"):
            break
    from_lift = [n for n, (x, z) in firsts.items() if abs(x) < 3.5 and -0.2 < z < 7.6]
    info['arrived'] = f'{len(seen)}/{len(npc)} appeared, {len(from_lift)} of them in the lift lobby'
    ok('everyone arrives', len(seen) == len(npc), info['arrived'])
    ok('arrivals come out of the lifts', len(from_lift) == len(firsts), str([(n, firsts[n]) for n in firsts if n not in from_lift][:3]))
    npc = watch(g, 90, lambda n: all(x['seated'] for x in n if x['seat']), 'arrival')
    sat = [x for x in npc if x['seat'] and x['seated']]
    info['seated_after_arrival'] = f"{len(sat)}/{sum(1 for x in npc if x['seat'])}"
    ok('arrivals reach their desks and sit', len(sat) >= sum(1 for x in npc if x['seat']) * .9, info['seated_after_arrival'])

    # coffee: at someone's coffee time they go to the kitchen, queue at the machine and drink
    npc = g.evaluate("()=>Cine3D.npc()")
    c = sorted(x['sched']['coffee'][0] for x in npc)
    t = c[len(c) // 2] + 3
    g.evaluate(f"()=>Cine3D.npcClock({t})")
    want = [x['name'] for x in npc if x['sched']['coffee'][0] <= t < x['sched']['coffee'][1] and not (x['sched']['lunch'][0] <= t < x['sched']['lunch'][1])]
    kitchen = lambda x: x['room'] == 'cafe' or x['step'] == 'queue'        # the queue for the machine may reach the corridor
    npc = watch(g, 90, lambda n: all(kitchen(x) for x in n if x['name'] in want), 'coffee')
    there = [x for x in npc if x['name'] in want and kitchen(x)]
    info['coffee'] = f'{len(there)}/{len(want)} in the kitchen at {t // 60:.0f}:{t % 60:02.0f}; acts ' + str(sorted({x["anim"] for x in there}))
    ok('coffee break in the kitchen', want and len(there) >= len(want) * .75, info['coffee'])
    if there:
        k = there[0]
        g.evaluate(f"()=>Cine3D.set({{px:{k['x'] + 1.6},pz:{k['z'] + 1.6},yaw:{-2.36},pitch:-.1,y:1.55}})")
        g.wait_for_timeout(500)
        shot(g, 'coffee')

    # a team meeting: the unit goes to the meeting room and sits; the first of the unit leads standing
    meet = g.evaluate("()=>Cine3D.npcMeetings()")
    info['meetings'] = meet
    if meet:
        m = meet[0]
        g.evaluate(f"()=>Cine3D.npcClock({m['from'] + 1})")
        npc = watch(g, 70, lambda n: sum(1 for x in n if x['roomI'] == m['room'] and x['goal'] == 'meeting') >= m['who'], 'meeting')
        inroom = [x for x in npc if x['roomI'] == m['room'] and x['goal'] == 'meeting']
        info['meeting'] = f"{len(inroom)}/{m['who']} of {m['unit']} in room {m['room']}; " + str(sorted({str(x['anim']) for x in inroom}))
        ok('team meeting attended', len(inroom) >= m['who'] - 0, info['meeting'])
        if inroom:
            k = inroom[0]
            g.evaluate(f"()=>Cine3D.set({{px:{k['x'] + 1.3},pz:{k['z'] + 1.3},yaw:{-2.36},pitch:-.15,y:1.6}})")
            g.wait_for_timeout(500)
            shot(g, 'meeting')
    b.close()


def career(p):
    b, g = start(p, True)
    npc = g.evaluate("()=>Cine3D.npc()")
    mates = [x for x in npc if x['unit'] == 'u6']
    info['career_unit_mates'] = [(x['name'], x['post'], x['task']) for x in mates]
    firms = g.evaluate("()=>Object.keys(S.career.firms).length")
    ok('colleagues of the player unit work on their own duty, or on the companies of the game', mates and all(x['task'] for x in mates) and (not firms or any('file of' in x['task'] for x in mates)), str(info['career_unit_mates']))
    ok('the stand-up of the career calendar is a meeting', any(m['from'] == 570 for m in g.evaluate("()=>Cine3D.npcMeetings()")))
    # lunch: some go to the kitchen, others take the lift out
    npc = rebuild(g, 600)
    t = sorted(x['sched']['lunch'][0] for x in npc)[len(npc) // 2] + 2
    g.evaluate(f"()=>Cine3D.npcClock({t})")
    lunch = [x for x in npc if x['sched']['lunch'][0] <= t < x['sched']['lunch'][1]]
    out = [x['name'] for x in lunch if x['sched']['lunch'][2]]
    inn = [x['name'] for x in lunch if not x['sched']['lunch'][2]]
    npc = watch(g, 100, lambda n: all(x['hidden'] for x in n if x['name'] in out) and all(x['room'] == 'cafe' or x['step'] == 'queue' for x in n if x['name'] in inn), 'lunch')
    info['lunch'] = f"out by lift {sum(1 for x in npc if x['name'] in out and x['hidden'])}/{len(out)}, kitchen {sum(1 for x in npc if x['name'] in inn and (x['room'] == 'cafe' or x['step'] == 'queue'))}/{len(inn)}"
    ok('lunch: out by lift', all(x['hidden'] for x in npc if x['name'] in out), info['lunch'])
    ok('lunch: kitchen', sum(1 for x in npc if x['name'] in inn and (x['room'] == 'cafe' or x['step'] == 'queue')) >= len(inn) * .75, info['lunch'])
    info['still_out_at_lunch'] = [(x['name'], x['step'], x['x'], x['z']) for x in npc if x['name'] in out and not x['hidden']]
    shot(g, 'lunch')
    # the end of the day: everyone takes a lift home
    g.evaluate("()=>Cine3D.npcClock(1110)")
    npc = watch(g, 120, lambda n: all(x['hidden'] for x in n), 'leaving')
    gone = sum(1 for x in npc if x['hidden'])
    info['left_1830'] = f'{gone}/{len(npc)}'
    info['not_gone'] = [(x['name'], x['step'], x['x'], x['z'], x['speed']) for x in npc if not x['hidden']]
    ok('everyone leaves by lift at the end of the day', gone == len(npc), info['left_1830'])
    b.close()


def perf(p):
    b, g = start(p, False)
    g.wait_for_timeout(4000)
    ms = g.evaluate("""()=>new Promise(r=>{const t=[];let l=performance.now();function f(n){t.push(n-l);l=n;if(t.length<240)requestAnimationFrame(f);else{t.sort((a,b)=>a-b);r([t[120],t[228]])}}requestAnimationFrame(f)})""")
    info['frame_ms_median_p95'] = [round(ms[0], 1), round(ms[1], 1)]
    b.close()


with sync_playwright() as p:
    founder(p)
    career(p)
    perf(p)
print(json.dumps({'info': info, 'problems': problems}, indent=1, ensure_ascii=False))
sys.exit(1 if problems else 0)
