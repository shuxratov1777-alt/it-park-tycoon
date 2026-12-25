// ---- TEAM. Colleagues with one skill each, and special days with one new rule each.
// S.crew: own (hired), today (who works on this day). S.shift.used: skills that were used today. S.shift.sp: the special day.
// The people are invented. Do not use names of real employees.
const Team = (() => {
  // id gives the look of the 3D person; add is a skill that always works, once is a button for one use a day
  const MATES = [
    { n: 'Feruza', id: 140, w: true, c: 250, add: ['wait', 25], role: () => tl('Host'), skill: () => tl('Founders wait {0} minutes longer.', 25), say: () => tl('I know a joke for every founder.') },
    { n: 'Jahongir', id: 141, w: false, c: 300, add: ['wrong', 15], role: () => tl('Guide'), skill: () => tl('A wrong door costs {0} minutes less.', 15), say: () => tl('I can find every door with closed eyes.') },
    { n: 'Zuhra', id: 142, w: true, c: 400, add: ['steps', 6], role: () => tl('Document expert'), skill: () => tl('The steps take {0} minutes less in every division.', 6), say: () => tl('A clean form saves an hour.') },
    { n: 'Murod', id: 143, w: false, c: 350, add: ['pay', 40], role: () => tl('Partner manager'), skill: () => tl('+{0} credits for each founder you help.', 40), say: () => tl('Every good answer is good business.') },
    { n: 'Kamila', id: 144, w: true, c: 500, once: 'door', role: () => tl('Adviser'), skill: () => tl('Once a day she shows the right door.'), say: () => tl('I have read every regulation twice.') },
    { n: 'Ravshan', id: 145, w: false, c: 300, once: 'tea', role: () => tl('Tea master'), skill: () => tl('Once a day he brings tea: everybody waits {0} minutes longer.', 40), say: () => tl('First tea, then questions.') },
  ];
  const crew = () => (S.crew ??= { own: [], today: [] }),
    size = () => (S.open.includes(9) ? 3 : 2),
    running = () => !!S.shift && !S.shift.over,
    here = () => (running() && S.shift.n > 1 ? crew().today : []),
    add = (kind) => here().reduce((s, k) => s + (MATES[k].add?.[0] === kind ? MATES[k].add[1] : 0), 0),
    can = (kind) => here().find((k) => MATES[k].once === kind && !S.shift.used?.includes(k)) ?? -1;
  const face3 = (m) => Crew.shot(m.id, m.w, 'desk') || face(m.id, 'talk');
  function use(kind) {
    const k = can(kind);
    if (k < 0) return false;
    (S.shift.used ??= []).push(k);
    return true;
  }
  function hire(k) {
    const c = crew();
    if (S.cash < MATES[k].c || c.own.includes(k)) return;
    S.cash -= MATES[k].c;
    c.own.push(k);
    if (c.today.length < size()) c.today.push(k);
    toast(tl('{0} works with you now', who(MATES[k].n)));
    after();
  }
  function choose(k) {
    const c = crew();
    if (c.today.includes(k)) c.today = c.today.filter((x) => x !== k);
    else {
      if (c.today.length >= size()) c.today.shift();
      c.today.push(k);
    }
    after();
  }
  // ---- special days: 3, 5, 7, 9 and so on
  const SPECIAL = {
    lift: { t: () => tl('Lift repair'), d: () => tl('Every trip to another floor takes 10 minutes more.') },
    tour: { t: () => tl('Foreign delegation'), d: () => tl('Guests arrive at 11:00 and leave at 13:00. Show them the tower in time: {0} minutes, +{1} credits and +{2} reputation.', 30, 300, 6) },
    demo: { t: () => tl('Demo day'), d: () => tl('Investors watch. The right first door pays double, a wrong first door pays nothing.') },
    night: { t: () => tl('Hackathon night'), d: () => tl('The tower is open until 20:00 and three more founders come.') },
  };
  const KEYS = Object.keys(SPECIAL),
    special = (n) => (n >= 3 && n % 2 ? KEYS[((n - 3) / 2) % 4] : ''),
    is = (k) => running() && S.shift.sp === k,
    prize = (n) => 100 + 50 * n,
    tourOpen = () => is('tour') && !S.shift.tour && S.shift.t >= 120 && S.shift.t < 240,
    name = (k) => SPECIAL[k].t(),
    card = (k, n) => (k ? `<div class="special"><small>${tl('Special day')}</small><b>${name(k)}</b><p>${SPECIAL[k].d()}</p><p>${tl('Two stars or more today: +{0} credits.', prize(n))}</p></div>` : '');
  // the morning: what is special today, and who works with you
  function morning() {
    const c = crew(), s = S.shift, rest = MATES.map((_, k) => k).filter((k) => !c.own.includes(k));
    c.today = c.today.slice(-size());
    const row = (k) => { const m = MATES[k], on = c.today.includes(k); return `<button class="mate" data-mate="${k}" aria-pressed="${on}">${face3(m)}<b>${who(m.n)} · ${m.role()}</b><span>${m.skill()}</span><em>${on ? ic('ok') : ''}</em></button>`; };
    const offer = (k) => { const m = MATES[k]; return `<button class="mate" data-hire="${k}" data-cost="${m.c}"${S.cash < m.c ? ' disabled' : ''}>${face3(m)}<b>${who(m.n)} · ${m.role()}</b><span>${m.skill()}</span><q>${m.say()}</q><em>${fmt(m.c)}</em></button>`; };
    const offers = rest.map(offer).join('');
    return `${card(s.sp, s.n)}
      ${c.own.length ? `<div class="mates"><h2>${tl('Who works with you today?')} ${c.today.length}/${Math.min(size(), c.own.length)}</h2>${c.own.map(row).join('')}</div>` : ''}
      ${!rest.length ? '' : c.own.length >= 2 ? `<details class="fold"><summary>${tl('Hire a colleague')}</summary><div class="mates">${offers}</div></details>` : `<div class="mates"><h2>${tl('Hire a colleague')}</h2><p>${tl('Each colleague has one skill. {0} of them can work with you on one day.', size())}</p>${offers}</div>`}
      <div class="act"><button class="go" data-day="doors">${tl('Open the doors')}</button></div>`;
  }
  // ---- colleagues and the delegation stand on floor 5
  const STAND = [[7.35, 7.0], [8.55, 6.4], [7.7, 2.5]], GUESTS = [[6.2, 4.85], [6.55, 5.05]];
  function place() {
    if (S.floor !== SF || !Day.on() || S.shift.over) return;
    walkers = walkers.filter((w) => w.mate == null);
    here().forEach((k, i) => { const m = MATES[k]; Object.assign(make(3), { mate: k, look: { id: m.id, w: m.w, kind: 'desk' }, mode: 'mate', x: STAND[i][0], y: STAND[i][1], sx: i === 1 ? 0.5 : -0.5, sy: 0.86 }); });
    if (tourOpen()) GUESTS.forEach(([x, y], i) => Object.assign(make(10), { mate: 'g', look: { id: 150 + i, w: !i, kind: 'desk' }, mode: 'mate', x, y, sx: i ? -0.6 : 0.6, sy: 0.8 }));
  }
  const label = (w) => (w.mate === 'g' ? '' : who(MATES[w.mate].n));
  const thought = (w) => (w.mate === 'g' ? tl('We would like to see the tower.') : MATES[w.mate].say());
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b?.dataset.mate) choose(+b.dataset.mate);
    else if (b?.dataset.hire) hire(+b.dataset.hire);
  });
  return { MATES, crew, add, can, use, hire, choose, special, is, prize, name, card, morning, place, tourOpen, label, thought, here };
})();
