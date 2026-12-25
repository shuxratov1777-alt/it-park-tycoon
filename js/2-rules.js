const TYPES = {
  biz: { n: 'Business department', c: 300, inc: 26, rep: 0, only: 1, d: '+26 a day, works on projects' },
  dept: { n: 'Department', c: 240, inc: 0, rep: 0.25, only: 1, d: 'Floor earns 5% more, reputation every day' },
  office: { n: "Director's office", c: 200, inc: 0, rep: 0.1, only: 1, d: 'Projects go 10% faster, some reputation' },
  meet: { n: 'Meeting room', c: 220, inc: 0, rep: 0.15, only: 1, d: 'Floor earns 10% more, some reputation' },
  lounge: { n: 'Green lounge', c: 240, inc: 0, rep: 0.45, only: 1, d: 'People rest and talk, reputation every day' },
  dev: { n: 'Startup team', c: 300, inc: 26, rep: 0, d: '+26 a day, works on projects' },
  cafe: { n: 'Kitchen', c: 260, inc: 14, rep: 0, d: '+14 a day, floor earns 6% more' },
  lab: { n: 'Training lab', c: 350, inc: 0, rep: 0.3, d: 'Projects go 20% faster, reputation' },
  rent: { n: 'Resident office', c: 500, inc: 44, rep: 0, need: 10, d: '+44 a day in rent, needs 10 reputation' },
  hall: { n: 'Event hall', c: 700, inc: -12, rep: 0.9, d: 'Costs 12 a day, big reputation' },
};
const JOBS = [
  'Win a new resident',
  'Startup demo day',
  'Export mission',
  'Hackathon',
  'Investor meeting',
  'Open a regional IT centre',
  'IT course launch',
  'Bring in a foreign company',
  'IT job fair',
];
const KEY = 'itpark-tycoon-1',
  ORDER = Object.keys(FLOORS).map(Number);
const START = { 0: { t: 'biz', l: 1 }, 9: { t: 'meet', l: 1 } };
const fresh = () => ({
  cash: 700,
  rep: 4,
  day: 1,
  speed: 1,
  floor: 5,
  open: [5],
  built: { 5: { ...START } },
  job: null,
  off: null,
  won: false,
  v7: 1,
  intro: 1, // a new player starts with one thing at a time, see js/start.js
});
let S,
  sel = 1,
  acc = 0,
  T = 20,
  ox = 0,
  oy = 0,
  W = 0,
  H = 0,
  floats = [],
  walkers = [],
  toastT;
const rooms = (f) => S.built[f] || (S.built[f] = {});
const all = () => S.open.flatMap((f) => Object.values(rooms(f)));
const sum = (a, t) => a.reduce((s, r) => s + (r.t === t ? r.l : 0), 0);
const boost = (f) => {
  const a = Object.values(rooms(f));
  return 1 + 0.1 * sum(a, 'meet') + 0.06 * sum(a, 'cafe') + 0.05 * sum(a, 'dept');
};
const earn = (f, r) => {
  const i = TYPES[r.t].inc * r.l;
  return i > 0 ? i * boost(f) : i;
};
const income = () => Park.bonus() + S.open.reduce((s, f) => s + Object.values(rooms(f)).reduce((q, r) => q + earn(f, r), 0), 0);
const power = () => {
  const a = all();
  return (sum(a, 'dev') + sum(a, 'biz')) * (1 + 0.2 * sum(a, 'lab') + 0.1 * sum(a, 'office'));
};
const upCost = (r) => Math.round((TYPES[r.t].c * 1.7 ** r.l) / 10) * 10;
const isOpen = (f) => S.open.includes(f),
  nameOf = (f, i) => FLOORS[f].names?.[i];
const plan = (f) => Object.fromEntries(FLOORS[f].fix.map((t, i) => [i, { t, l: 1 }]).filter((e) => e[1].t));
const shown = (f) => (tab === 'story' && (live() || Day.board()) ? { ...plan(f), ...rooms(f) } : isOpen(f) ? rooms(f) : plan(f)); // in the story every division is at work
const nextFloor = () => ORDER.find((f) => !S.open.includes(f));
function offers() {
  const p = Math.max(1, power()),
    i = Math.floor(Math.random() * JOBS.length);
  S.off = [0, 1, 2].map((k) => {
    const w = Math.round(p * (8 + 7 * k));
    return {
      n: JOBS[(i + k * 2) % JOBS.length],
      work: w,
      pay: Math.round((w * (36 + 4 * k)) / 10) * 10,
      rep: 2 + 2 * k + Math.floor(p / 3),
    };
  });
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch {}
}
function toast(t) {
  const e = $('toast');
  e.textContent = t;
  e.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => e.classList.remove('on'), 2600);
}
// ---- rules
function build(t) {
  if (!isOpen(S.floor)) return;
  const c = TYPES[t].c;
  if (S.cash < c || S.rep < (TYPES[t].need || 0)) return;
  S.cash -= c;
  rooms(S.floor)[sel] = { t, l: 1 };
  toast(tl('{0} is open', nameOf(S.floor, sel) || TYPES[t].n));
  if (/dev|biz|lab|office/.test(t)) offers();
  Guide.did('room');
  after();
}
function upgrade() {
  const r = rooms(S.floor)[sel],
    c = upCost(r);
  if (S.cash < c || r.l > 2) return;
  S.cash -= c;
  r.l++;
  if (/dev|biz|lab|office/.test(r.t)) offers();
  toast(tl('{0} is now level {1}', nameOf(S.floor, sel) || TYPES[r.t].n, r.l));
  Guide.did('room');
  after();
}
function clearRoom() {
  const r = rooms(S.floor)[sel];
  S.cash += TYPES[r.t].c / 2;
  delete rooms(S.floor)[sel];
  after();
}
function unlock() {
  const f = nextFloor(),
    q = FLOORS[f];
  if (!f || !Grow.canOpen(f)) return;
  S.cash -= q.cost;
  S.open.push(f);
  toast(tl('Floor {0} is yours', f));
  goFloor(f);
}
function goFloor(f) {
  S.floor = f;
  size();
  sel = Math.max(
    0,
    FLOORS[f].rooms.findIndex((_, i) => !rooms(f)[i]),
  );
  makeWalkers();
  after();
}
function after() {
  if (!S.won && ORDER.every((f) => S.open.includes(f) && FLOORS[f].rooms.every((_, i) => rooms(f)[i]))) {
    S.won = true;
    toast(tl('Every room is running. You built the whole park!'));
    Finale.soon();
  }
  Grow.check();
  Guide.check();
  panel();
  hud();
  save();
}
// quiet: a day skipped by hand in Campus or the 3D walk moves the calendar only. It pays no income,
// reputation or project work, otherwise "Next day" could be clicked for free money (BUGS.md B1).
function newDay(quiet) {
  S.day++;
  Park.tick();
  if (quiet) {
    hud();
    save();
    return;
  }
  S.cash = Math.max(0, S.cash + income());
  S.rep += all().reduce((s, r) => s + TYPES[r.t].rep * r.l, 0);
  for (const [i, r] of Object.entries(rooms(S.floor))) {
    const e = earn(S.floor, r);
    if (e > 0 && !still.matches) floats.push({ i: +i, t: '+' + Math.round(e), a: 0 });
  }
  if (S.job) {
    S.job.done += power();
    if (S.job.done >= S.job.work) {
      S.cash += S.job.pay;
      S.rep += S.job.rep;
      toast(tl('{0} done: +{1} credits', inWords(S.job.n), fmt(S.job.pay)));
      S.job = null;
      S.jobs = (S.jobs || 0) + 1;
      offers();
      jobPanel();
    }
  }
  hud();
  save();
}
// ---- panels
function hud() {
  Guide.paint();
  $('cash').textContent = fmt(S.cash);
  $('inc').textContent = (income() < 0 ? '−' : '+') + fmt(Math.abs(income()));
  $('rep').textContent = fmt(S.rep);
  $('day').textContent = S.day;
  document
    .querySelectorAll('[data-cost]')
    .forEach((b) => (b.disabled = S.cash < +b.dataset.cost || S.rep < +(b.dataset.rep || 0) || b.dataset.off === '1'));
  const jb = $('jbar');
  if (jb && S.job) jb.style.width = Math.min(100, (S.job.done / S.job.work) * 100) + '%';
  const f = nextFloor();
  if (f && $('gc')) {
    $('gn').textContent = fmt(Math.min(S.cash, FLOORS[f].cost));
    $('gc').style.width = Math.min(100, (S.cash / FLOORS[f].cost) * 100) + '%';
  }
  document.querySelectorAll('#speed button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.s === S.speed));
}
function panel() {
  tower();
  storyPanel();
  const F = FLOORS[S.floor],
    r = rooms(S.floor)[sel],
    t = r && TYPES[r.t];
  const op = isOpen(S.floor),
    want = Grow.asked(S.floor, sel),
    got = F.rooms.filter((_, i) => rooms(S.floor)[i]).length,
    wasOpen = $('list').querySelector('details')?.open ?? true;
  put(
    $('list'),
    `<details class="fold"${wasOpen ? ' open' : ''}><summary>Rooms on floor ${S.floor}: ${got} of ${F.rooms.length} open</summary><div class="chips">${F.rooms.map((_, i) => `<button data-room="${i}" class="${rooms(S.floor)[i] ? 'on' : ''}" aria-pressed="${i === sel}">${nameOf(S.floor, i) || (rooms(S.floor)[i] ? TYPES[rooms(S.floor)[i].t].n : op ? 'Free room' : 'Not labelled')}</button>`).join('')}</div></details>`,
  );
  $('room').innerHTML =
    '<div class="card">' +
    (!op
      ? `<small>Preview</small><h2>Floor ${S.floor} is locked</h2><p>${tl('It needs {0} credits and {1} stars.', fmt(F.cost), F.stars)}</p><button class="txt" data-floor="${S.open[S.open.length - 1]}">Go to floor ${S.open[S.open.length - 1]} and build</button>`
      : r
        ? `<small>Floor ${S.floor}, level ${r.l} of 3 <span class="lv" aria-hidden="true">${'●'.repeat(r.l)}${'○'.repeat(3 - r.l)}</span></small><h2>${nameOf(S.floor, sel) || t.n}</h2><p>${t.d}${r.l > 1 ? ', times ' + r.l : ''}.</p>${Grow.card(S.floor, sel, r.t, r.l)}${r.l < 3 ? `<button class="go" data-act="up" data-cost="${upCost(r)}">Upgrade for ${fmt(upCost(r))} credits</button>` : ''}<button class="txt" data-act="clear" style="margin-top:8px">Close it, get ${t.c / 2} back</button>`
        : `<small>Floor ${S.floor}, empty room</small><h2>${nameOf(S.floor, sel) || 'Free room'}</h2>` +
          (F.fix?.[sel]
            ? ((o) =>
                `<p>${o.d}.</p>${Grow.card(S.floor, sel, F.fix[sel], 1)}<button class="go" data-build="${F.fix[sel]}" data-cost="${o.c}" data-rep="${o.need || 0}">Open for ${o.c} credits</button>`)(
                TYPES[F.fix[sel]],
              )
            : '<p>What will you open here?</p>' +
              Object.entries(TYPES)
                .filter(([k, o]) => !o.only)
                .sort(([a], [b]) => (b === want) - (a === want))
                .map(
                  ([k, o]) =>
                    `<button class="opt${k === want ? ' want' : ''}" data-build="${k}" data-cost="${o.c}" data-rep="${o.need || 0}"><b>${o.n}${k === want ? `<mark>${tl('Founders ask for this')}</mark>` : ''}</b><span>${o.d}${Grow.about(S.floor, sel, k, 1).map((x) => `<br>${x}`).join('')}</span><em>${o.c}</em></button>`,
                )
                .join(''))) +
    '</div>';
  jobPanel();
  put($('homes'), Homes.list());
  put($('goal'), Grow.goalPanel(S.floor) + (S.days?.n ? `<button class="txt" data-finale="1">${tl('Picture of my tower')}</button>` : ''));
  const running = S.shift && !S.shift.over;
  put($('asks'), (running ? '' : Grow.wishList()) + `<button class="go" data-day="open">${tl(running ? 'Back to work day {0}' : 'Start work day {0}', running ? S.shift.n : (S.days?.n || 0) + 1)}</button>` + (running ? '' : ((k) => (k ? `<p class="note">${tl('Special day')}: ${Team.name(k)}</p>` : ''))(Team.special((S.days?.n || 0) + 1))));
}
function jobPanel() {
  const p = power();
  if (!S.off) offers();
  $('job').innerHTML =
    '<h2>Projects</h2>' +
    (S.job
      ? `<p>${S.job.n}: pays ${fmt(S.job.pay)}</p><div class="bar"><div id="jbar"></div></div>`
      : p
        ? S.off
            .map(
              (o, i) =>
                `<button class="opt" data-job="${i}"><b>${o.n}</b><span>Takes ${((n) => n + (n > 1 ? ' days' : ' day'))(Math.max(1, Math.ceil(o.work / p)))}, +${o.rep} reputation</span><em>${fmt(o.pay)}</em></button>`,
            )
            .join('')
        : '<p>Open a business department to take projects.</p>');
}
function tower() {
  let h = '';
  for (let f = 20; f > 0; f--)
    h += FLOORS[f]
      ? `<button data-floor="${f}" class="${S.open.includes(f) ? '' : 'lock'}" aria-pressed="${f === S.floor}" aria-label="Floor ${f}${S.open.includes(f) ? '' : ', locked'}">${f}${S.open.includes(f) || (tab === 'story' && (live() || Day.on())) ? '' : '<small>locked</small>'}${S.open.includes(f) ? `<span class="fst" aria-hidden="true">${[0, 1, 2].map((k) => `<b${k < Grow.stars(f) ? ' class="y"' : ''}></b>`).join('')}</span>` : ''}${tab === 'story' && choosing() ? SIT[S.story.i].a.map((c, i) => (!S.story.trail.includes(i) && roomOf(c) >= 0 && floorOf(c) === f && f !== SF ? `<em>${'ABC'[i]}</em>` : '')).join('') : ''}</button>`
      : '<i></i>';
  $('tower').innerHTML = h;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || !S) return;
  const d = b.dataset;
  if (d.s != null) {
    S.speed = +d.s;
    hud();
    save();
  } else if (d.room) {
    sel = +d.room;
    panel();
    hud();
    $('list').querySelector(`[data-room="${sel}"]`)?.focus();
  } else if (d.build) build(d.build);
  else if (d.job) {
    S.job = { ...S.off[d.job], done: 0 };
    jobPanel();
    hud();
    save();
  } else if (d.floor) {
    const f = +d.floor;
    goFloor(f);
  } else if (d.act === 'up') upgrade();
  else if (d.act === 'clear') clearRoom();
  else if (d.act === 'unlock') unlock();
  else if (d.ans) answer(+d.ans);
  else if (d.story === 'next') nextStory();
  else if (d.story === 'skip') skip();
  else if (d.story === 'refer') refer();
  else if (d.ch) goChapter(+d.ch);
  else if (d.clue) ask(+d.clue);
  else if (d.chk) check(+d.chk);
  else if (d.story === 'menu') {
    release();
    S.story.ch = chOf(S.story.i);
    S.story.ph = 'menu';
    if (S.floor !== SF) goFloor(SF);
    else after();
    toTop();
  } else if (d.story === 'back') {
    const s = S.story;
    Object.assign(s, { ph: 'ask', pick: null, trail: [], asked: [], said: null, miss: [], step: 0, at: SF });
    after();
    toTop();
  } else if (d.tab) {
    if (d.tab === 'story') Day.pause();
    setTab(d.tab);
    if (d.tab === 'story' && live() && S.floor !== home()) goFloor(home());
    after();
  } else if (b.id === 'zi') zoom(zm * 1.6);
  else if (b.id === 'zo') zoom(zm / 1.6);
  else if (b.id === 'reset') {
    if (b.dataset.sure) {
      S = fresh();
      S.v8 = 1;
      S.story = freshStory();
      actor = null;
      delete S.shift;
      delete S.days;
      delete S.goals;
      delete S.jobs;
      setTab('story');
      sel = 1;
      delete b.dataset.sure;
      b.textContent = tl('Start again');
      makeWalkers();
      after();
    } else {
      b.dataset.sure = 1;
      b.textContent = tl('Tap again to erase progress');
    }
  }
});
