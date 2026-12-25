// ---- GROWTH. Joins Build, Day and Story:
// 1. help(): what the rooms of the tower do for a work day. The numbers are in MIN and FX.
// 2. wishes(): what founders complained about on the last work day, and the room that repairs it.
// 3. GOALS: three stars for each floor. Stars and credits open the next floor (NEED in 1-floors.js).
// 4. think(): a click on a person shows a thought. It always tells something true about the tower.
// S.goals: stars of each floor, S.jobs: finished projects, S.days.low: complaints of the last day, S.days.helped / best / big: counters.
const Grow = (() => {
  const MIN = [50, 35, 24, 15], // minutes for the three steps: division not open, level 1, 2, 3
    WEEK = 3, // days the tower earns during one work day
    // [effect of one level, limit]
    FX = { lounge: [20, 60], cafe: [8, 40], meet: [1, 5], office: [2, 20], lab: [2, 10], dev: [10, 200], rent: [10, 200], hall: [1, 6] },
    SAY = {
      lounge: 'Founders wait {0} minutes longer.',
      cafe: 'Founders wait {0} minutes longer.',
      meet: 'Each question takes {0} min less.',
      office: 'A wrong door costs {0} minutes less.',
      lab: 'The steps take {0} minutes less in every division.',
      dev: '+{0} credits for each founder you help.',
      rent: '+{0} credits for each founder you help.',
      hall: '+{0} reputation when the first door is right.',
    },
    bestOne = (q) => q.a.find((a) => a.st === 3),
    CASES = {};
  SIT.forEach((q) => {
    const a = bestOne(q), k = (a.f || 5) + '.' + a.to;
    CASES[k] = (CASES[k] || 0) + 1;
  });
  const level = (f, i) => (isOpen(f) && S.built[f]?.[i]?.l) || 0,
    fx = (t) => Math.min(FX[t][1], FX[t][0] * sum(all(), t));
  // ---- 1. rooms help the work day; help() adds the colleagues of this day (js/team.js)
  function help() {
    const h = byRooms();
    return { ...h, wait: h.wait + Team.add('wait'), wrong: Math.max(5, h.wrong - Team.add('wrong')), pay: h.pay + Team.add('pay') };
  }
  function byRooms() {
    return {
      wait: Math.min(80, fx('lounge') + fx('cafe')),
      ask: Math.max(0, 5 - fx('meet')),
      wrong: 35 - fx('office'),
      pay: 100 + Math.min(300, Math.floor(S.rep)) + fx('dev') + fx('rent'),
      hall: fx('hall'),
    };
  }
  const stepsAt = (l) => Math.max(5, MIN[l] - fx('lab')),
    steps = (f, i) => Math.max(5, stepsAt(level(f, i)) - Team.add('steps'));
  // the lines on the card of a room; l is the level it has or would have
  function about(f, i, t, l) {
    const n = CASES[f + '.' + i], now = level(f, i), out = [];
    if (n) out.push(tl('{0} of {1} cases are solved here.', n, SIT.length) + ' ' + tl('The steps take {0} minutes.', stepsAt(now)) + (now < 3 ? ' ' + tl('Level {0}: {1} minutes.', now + 1, stepsAt(now + 1)) : ''));
    if (SAY[t]) out.push(tl(SAY[t], FX[t][0] * l) + (now && now < 3 ? ' ' + tl('Level {0}: {1}.', now + 1, FX[t][0] * (now + 1)) : ''));
    return out;
  }
  const card = (f, i, t, l) => { const a = about(f, i, t, l); return a.length ? `<div class="helps"><b>${tl('On a work day')}</b>${a.map((x) => `<span>${x}</span>`).join('')}</div>` : ''; };
  // ---- 2. complaints of the last work day
  // k is 'wait', 'door' or 'slow:floor.room'; n how many founders, m minutes lost, v the value then
  const valueOf = (k) => (k === 'wait' ? byRooms().wait : k === 'door' ? -byRooms().wrong : level(...k.slice(5).split('.').map(Number)));
  const weight = (w) => w.n * (w.k === 'wait' ? 120 : 30) + w.m; // a founder who left matters most
  function close(low) {
    const team = {};
    for (const [k, [n, m]] of Object.entries(low)) {
      if (k === 'door' && !m) continue; // offices already make a wrong door cheap
      // rooms with the same name on one floor are one division; the slowest room is the one to improve
      const [f, i] = k.slice(5).split('.').map(Number), id = k[0] === 's' ? f + nameOf(f, i) : k, w = (team[id] ??= { k, n: 0, m: 0, top: -1 });
      w.n += n;
      w.m += m;
      if (m > w.top) Object.assign(w, { k, top: m });
    }
    return Object.values(team).map(({ k, n, m }) => ({ k, n, m, v: valueOf(k) })).sort((a, b) => weight(b) - weight(a)).slice(0, 3);
  }
  function place(t, only) {
    // a room of this type that can be opened or improved: named rooms first, then a free room
    let up = null;
    for (const f of S.open)
      for (let i = 0; i < FLOORS[f].rooms.length; i++) {
        const r = S.built[f]?.[i];
        if (!r && FLOORS[f].fix[i] === t) return { f, i, t, l: 0 };
        if (r?.t === t && r.l < 3 && (!up || r.l < up.l)) up = { f, i, t, l: r.l };
      }
    if (!only)
      for (const f of S.open) for (let i = 0; i < FLOORS[f].rooms.length; i++) if (!S.built[f]?.[i] && !FLOORS[f].fix[i]) return { f, i, t, l: 0 };
    return up;
  }
  function repair(k) {
    if (k === 'door') return place('office', true);
    if (k === 'wait') return place('lounge', true) || place('cafe');
    const [f, i] = k.slice(5).split('.').map(Number);
    if (!isOpen(f)) return { f, i, locked: true };
    const l = level(f, i);
    return l < 3 ? { f, i, t: FLOORS[f].fix[i], l } : null;
  }
  const priceOf = (x) => (x.l ? upCost({ t: x.t, l: x.l }) : TYPES[x.t].c),
    roomName = (x) => (x.locked ? '' : nameOf(x.f, x.i) || TYPES[x.t].n);
  const wishes = () => (S.days?.low || []).filter((w) => valueOf(w.k) <= w.v).map((w) => ({ ...w, fix: repair(w.k) }));
  function wishList() {
    const a = wishes();
    if (!a.length) return '';
    const text = (k) => (k === 'wait' ? tl('We waited too long.') : k === 'door' ? tl('We went to the wrong door first.') : tl('{0} works too slowly.', nameOf(...k.slice(5).split('.').map(Number))));
    return `<div class="asks"><h2>${tl('What founders said')}</h2>${a.map(({ k, n, m, fix: x }) => `<div class="ask"><q>${text(k)}</q><small>${tl('Founders: {0}', n)}${m ? ' · ' + tl('{0} minutes lost', m) : ''}</small>${x ? `<button data-fix="${x.f}.${x.i}">${x.locked ? tl('Open floor {0} first', x.f) : tl(x.l ? 'Improve {0}' : 'Open {0}', roomName(x))}${x.locked ? '' : `<em>${fmt(priceOf(x))}</em>`}</button>` : ''}</div>`).join('')}</div>`;
  }
  // the kind of room that founders asked for in this place
  const asked = (f, i) => wishes().find((w) => w.fix && !w.fix.locked && w.fix.f === f && w.fix.i === i)?.fix.t;
  const today = () => { const h = help(); return [h.wait ? tl('Patience +{0} min', h.wait) : '', tl('Question {0} min', h.ask), tl('Wrong door {0} min', h.wrong), tl('{0} credits for each founder', h.pay)].filter(Boolean).join(' · '); };
  function go(f, i) {
    if (Day.on() && !S.shift.over) return;
    setTab('build');
    const open = isOpen(f);
    goFloor(open ? f : S.open[S.open.length - 1]);
    if (open) sel = i;
    panel();
    hud();
    if (open) toTop();
    else $('goal').scrollIntoView({ block: 'start' });
  }
  // ---- 3. stars of the floors
  const roomsOn = (f) => FLOORS[f].rooms.filter((_, i) => level(f, i)).length,
    casesOn = (f) => SIT.filter((q, i) => S.story.stars[i] && (bestOne(q).f || 5) === f).length,
    upOn = (f) => FLOORS[f].rooms.filter((_, i) => level(f, i) > 1).length,
    day = () => S.days || {};
  const GOALS = {
    5: [['Open {0} rooms on floor {1}', 6, () => roomsOn(5)], ['Help {0} founders on work days', 10, () => day().helped || 0], ['Help everybody on one work day', 1, () => (day().best === 3 ? 1 : 0)]],
    6: [['Open {0} rooms on floor {1}', 8, () => roomsOn(6)], ['Bring {0} rooms on floor {1} to level 2', 4, () => upOn(6)], ['Solve {0} different cases on floor {1}', 8, () => casesOn(6)]],
    9: [['Open {0} rooms on floor {1}', 7, () => roomsOn(9)], ['Finish {0} projects', 4, () => S.jobs || 0], ['Earn {0} credits a day', 1500, () => Math.floor(income())]],
    10: [['Open {0} rooms on floor {1}', 7, () => roomsOn(10)], ['Hold {0} events on the campus', 3, () => (S.park?.events || []).reduce((a, b) => a + b, 0)], ['Solve {0} different cases on floor {1}', 4, () => casesOn(10)]],
    11: [['Open {0} rooms on floor {1}', 8, () => roomsOn(11)], ['Solve {0} different cases on floor {1}', 7, () => casesOn(11)], ['Help everybody on a day with {0} founders', 10, () => day().big || 0]],
  };
  const PRIZE = { 5: 300, 6: 600, 9: 1000, 10: 1500, 11: 2500 },
    flags = (f) => ((S.goals ??= {})[f] ??= [0, 0, 0]),
    stars = (f) => (S.goals?.[f] || []).filter(Boolean).length,
    total = () => S.open.reduce((n, f) => n + stars(f), 0),
    text = (f, k) => tl(GOALS[f][k][0], fmt(GOALS[f][k][1]), f);
  function check(quiet) {
    for (const f of S.open)
      GOALS[f].forEach(([, need, get], k) => {
        if (flags(f)[k] || get() < need) return;
        flags(f)[k] = 1;
        if (quiet) return;
        S.cash += PRIZE[f];
        toast(tl('New star for floor {0}: +{1} credits', f, fmt(PRIZE[f])));
        Sound.play('solved');
      });
  }
  const canOpen = (f) => S.cash >= FLOORS[f].cost && total() >= FLOORS[f].stars;
  // the nearest star that is still missing, for the summary of the day
  function nextStar() {
    let b = null;
    for (const f of S.open)
      GOALS[f].forEach(([, need, get], k) => {
        const p = Math.min(1, get() / need);
        if (!flags(f)[k] && (!b || p > b.p)) b = { f, k, p, n: Math.min(need, get()), need };
      });
    return b;
  }
  const bar = (p) => `<i class="pat"><u style="width:${Math.round(Math.min(1, p) * 100)}%"></u></i>`;
  function goalPanel(f) {
    const own = isOpen(f), n = nextFloor(), q = FLOORS[n];
    return (
      (own
        ? `<h2>${tl('Stars of floor {0}', f)} ${starRow(stars(f))}</h2><ul class="goals">${GOALS[f].map(([, need, get], k) => { const d = flags(f)[k], v = Math.min(need, get()); return `<li class="${d ? 'done' : ''}"><i>${d ? ic('ok') : '★'}</i><span>${text(f, k)}</span>${d ? '' : `<small>${fmt(v)} / ${fmt(need)}</small>${bar(v / need)}`}</li>`; }).join('')}</ul>`
        : '') +
      (n
        ? `<h2>${tl('Next: floor {0}', n)}</h2><div class="need"><span>${tl('Stars')}</span><b>${Math.min(total(), q.stars)} / ${q.stars}</b></div>${bar(total() / q.stars)}<div class="need"><span>${tl('Credits')}</span><b><span id="gn"></span> / ${fmt(q.cost)}</b></div><div class="bar"><div id="gc"></div></div><button class="go" data-act="unlock" data-cost="${q.cost}" data-off="${total() < q.stars ? 1 : 0}">${tl('Open floor {0}', n)}</button>`
        : `<h2>${tl(S.won ? 'The whole park is running' : 'All floors are open')}</h2><p>${tl(S.won ? 'You filled every room.' : 'Fill every room to finish.')}</p>`)
    );
  }
  // ---- 4. thoughts
  let mind = null, turn = 0;
  function guestThought(m, id) {
    const c = sum(all(), 'cafe'), h = sum(all(), 'lounge') + c,
      pool = {
        calm: ['I can wait a little.', h ? 'The green chairs are comfortable.' : 'What a tall tower!', c ? 'The tea here is good.' : 'I hope they can help me.'],
        unsure: ['How much longer will it take?', h ? 'I have another meeting soon.' : 'There is nowhere to sit.', c ? 'Is it my turn now?' : 'A cup of tea would help.'],
        cross: ['I have waited too long!', 'I am leaving soon!'],
      }[m];
    return tl(pool[id % pool.length]);
  }
  function staffThought() {
    const a = all(), f = S.floor, s = nextStar(),
      weak = isOpen(f) && FLOORS[f].rooms.findIndex((_, i) => CASES[f + '.' + i] && !level(f, i)),
      out = [];
    if (!sum(a, 'cafe')) out.push(tl('We need a kitchen in the tower.'));
    if (weak !== false && weak >= 0) out.push(tl('{0} needs a bigger team.', nameOf(f, weak)));
    if (!sum(a, 'lounge')) out.push(tl('I would like a place to rest.'));
    if (s) out.push(tl('For the next star: {0}', text(s.f, s.k)));
    if (!sum(a, 'lab')) out.push(tl('A training lab would make us faster.'));
    out.push(S.job ? tl('Our project is going well: {0}', inWords(S.job.n)) : tl('We have time for a new project.'));
    if (S.rep > 100) out.push(tl('Everybody talks about IT-Park.'));
    return out[turn++ % out.length];
  }
  function think(w) {
    if (!w || w === actor || w.guide) return;
    mind = { w, until: performance.now() + 4500, text: w.mate != null ? Team.thought(w) : w.home != null ? Homes.thought(w.home) : w.q != null ? guestThought(Day.feeling(w), w.q + S.shift.t) : staffThought() };
  }
  function draw() {
    if (!mind) return;
    const { w, text: t } = mind;
    if (performance.now() > mind.until || w === actor || !walkers.includes(w) || Overview.hidden(w)) { mind = null; return; }
    const z = W < 560 ? 12.5 : 14, max = Math.min(W < 560 ? 170 : 230, W - 80), [x0, y0] = P(w.x, w.y, 1.02);
    g.save();
    g.font = `600 ${z}px "Segoe UI",Arial,sans-serif`;
    const lines = [''];
    for (const word of t.split(' ')) {
      const l = lines.length - 1, long = lines[l] ? lines[l] + ' ' + word : word;
      if (lines[l] && g.measureText(long).width > max) lines.push(word);
      else lines[l] = long;
    }
    const bw = Math.max(...lines.map((l) => g.measureText(l).width)) + z * 1.8, bh = lines.length * z * 1.35 + z * 1.1,
      base = y0 - (w.q != null ? 36 : 10), left = $('tower').offsetWidth + 14,
      x = Math.max(left + bw / 2, Math.min(W - bw / 2 - 8, x0)), y = Math.max(W < 560 ? 44 : 64, base - bh - z);
    g.fillStyle = '#fff';
    g.shadowColor = '#07191766';
    g.shadowBlur = 10;
    g.shadowOffsetY = 2;
    g.beginPath(); g.roundRect(x - bw / 2, y, bw, bh, z); g.fill();
    g.beginPath(); g.arc(x0, y + bh + z * 0.35, z * 0.32, 0, 7); g.fill();
    g.beginPath(); g.arc(x0, y + bh + z * 0.95, z * 0.2, 0, 7); g.fill();
    g.shadowColor = 'transparent';
    g.fillStyle = '#17302b';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    lines.forEach((l, i) => g.fillText(l, x, y + z * 0.55 + z * 1.35 * (i + 0.5)));
    g.restore();
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-fix]');
    if (b) go(...b.dataset.fix.split('.').map(Number));
  });
  return { MIN, WEEK, CASES, GOALS, help, steps, stepsAt, level, about, card, close, wishes, wishList, asked, today, check, stars, total, canOpen, nextStar, goalPanel, text, think, draw, bar, thinking: () => mind?.w };
})();
