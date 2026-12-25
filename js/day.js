// ---- WORK DAY. Founders come in by lift, wait in the lobby of floor 5 and lose patience. The player chooses who goes first.
// The clock moves only when something is done, so there is always time to read. A visitor is a case from SIT and is played by the story code.
// S.shift: n number of the day, t minutes since 09:00, list of visitors, on (the day is on the screen), over, other (the story that waits meanwhile).
// S.days: n finished days, seen cases, back (founders who left and return tomorrow).
const Day = (() => {
  const CLOSE = 480, // 17:00
    SPOTS = [[8.1, 3.3, 6], [4.05, 5.0, 1], [8.1, 4.4, 6], [4.05, 5.9, 1], [8.1, 5.5, 5], [5.5, 6.85, 2], [6.7, 6.95, 3]],
    on = () => !!S?.shift?.on,
    board = () => on() && /^day/.test(S.story.ph),
    time = (t) => String(9 + Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'),
    full = (v) => v.pat + Grow.help().wait, // the lounge and the kitchen give more patience
    left = (v) => full(v) - (S.shift.t - v.at),
    waiting = () => S.shift.list.filter((v) => v.st === 'wait'),
    mood = (v) => (left(v) > full(v) * 0.55 ? 'calm' : left(v) > full(v) * 0.25 ? 'unsure' : 'cross'),
    walkerOf = (v) => walkers.find((w) => w.q === v.i);
  // ---- the plan of a day
  function plan(n, back, seen) {
    const count = Math.min(10, 3 + n),
      mix = (i) => ((i + 1) * 7919 + n * 104729) % 997,
      fresh = SIT.map((_, i) => i).filter((i) => !seen.includes(i) && !back.includes(i) && (n > 1 || i < 28)).sort((a, b) => mix(a) - mix(b));
    const ids = [...back.slice(0, 2), ...fresh].slice(0, count),
      gap = Math.max(36, 64 - 4 * n);
    return ids.map((i, k) => ({ i, at: k < 2 ? 0 : (k - 1) * gap, pat: Math.max(75, 140 - 11 * n) + (mix(i) % 3) * 15 + (k === 1 ? 30 : 0), st: 'soon' }));
  }
  function swap(to) {
    const other = S.shift.other, now = S.story;
    other.stars = now.stars;
    other.done = now.done;
    S.shift.other = now;
    S.story = other;
    S.shift.on = to;
  }
  function open() {
    setTab('story');
    if (on() && !S.shift.over) { after(); return; }
    release();
    const s = S.shift;
    if (s && !s.over) swap(true);
    else {
      const d = (S.days ??= { n: 0, seen: [], back: [] });
      if (d.seen.length > SIT.length - 9) d.seen = [];
      if (s?.on) swap(false);
      const n = d.n + 1;
      S.shift = { n, t: 0, low: {}, list: plan(n, d.back, d.seen), on: false, over: false, other: { ...freshStory(), ph: 'day' } };
      swap(true);
      if (!S.speed) S.speed = 1;
      goFloor(SF);
      arrivals();
    }
    if (S.floor !== home()) goFloor(home());
    else { makeWalkers(); after(); }
    toTop();
  }
  function pause() {
    if (!on()) return;
    release();
    swap(false);
    if (S.story.ph === 'day') Object.assign(S.story, freshStory(), { stars: S.story.stars, done: S.story.done });
    if (S.floor !== home()) goFloor(home());
    else { makeWalkers(); after(); }
    toTop();
  }
  // ---- the clock
  // minutes for: ask a question, the right door, a wrong door, a wrong quick check, the three steps
  function cost(kind) {
    const h = Grow.help(), c = kind === 'done' && cur();
    return kind === 'done' ? Grow.steps(floorOf(c), roomOf(c)) : { ask: h.ask, right: 15, wrong: h.wrong, miss: 5 }[kind] ?? kind;
  }
  // what costs time or people is remembered; founders tell about it in the evening
  function blame(k, m = 0) {
    const a = ((S.shift.low ??= {})[k] ??= [0, 0]);
    a[0]++;
    a[1] += m;
  }
  function pass(kind) {
    if (!on() || S.shift.over) return 0;
    const m = cost(kind);
    S.shift.t += m;
    if (kind === 'wrong') blame('door', m - 15);
    if (kind === 'done' && m > Grow.MIN[3]) blame('slow:' + floorOf(cur()) + '.' + roomOf(cur()), m - Grow.MIN[3]);
    arrivals();
    for (const v of waiting())
      if (left(v) <= 0) {
        v.st = 'left';
        v.end = S.shift.t;
        S.rep = Math.max(0, S.rep - 2);
        blame('wait');
        toast(tl('{0} left. The wait was too long.', SIT[v.i].n));
        Sound.play('leave');
        goAway(walkerOf(v));
      }
    return m;
  }
  function arrivals() {
    const s = S.shift, fresh = s.list.filter((v) => v.st === 'soon' && v.at <= s.t && v.at < CLOSE);
    if (!fresh.length) return;
    fresh.forEach((v) => {
      v.st = 'wait';
      const busy = s.list.filter((o) => o !== v && o.st === 'wait').map((o) => o.spot);
      v.spot = SPOTS.findIndex((_, k) => !busy.includes(k));
      if (v.spot < 0) v.spot = SPOTS.length - 1;
    });
    if (S.floor !== SF) return;
    if (still.matches) return place();
    const l = freeLift();
    comeBy(l, SF - 2);
    fresh.forEach((v, k) => Object.assign(make(l.n), { q: v.i, k: SIT[v.i].h, mode: 'ride', lift: l, x: l.in, y: l.yc - 0.14 + k * 0.28, ty: l.yc - 0.14 + k * 0.28 }));
  }
  const pathIn = (v) => { const [x, y, n] = SPOTS[v.spot]; return [...[8, ...route(8, n)].map((k) => ND[k]), [x, y]]; };
  function goAway(w) {
    if (!w) return;
    const l = freeLift(), v = S.shift.list.find((o) => o.i === w.q);
    if (still.matches) { walkers = walkers.filter((o) => o !== w); return; }
    w.pts = [...pathIn(v).reverse().slice(w.pts?.length ? 1 : 0), [l.wait, l.yc]];
    w.mode = 'queue';
    w.go = l;
  }
  // people who already wait when the floor is shown again
  function place() {
    if (!on() || S.floor !== SF) return;
    for (const v of waiting()) {
      if (walkerOf(v)) continue;
      const [x, y, n] = SPOTS[v.spot];
      Object.assign(make(n), { q: v.i, k: SIT[v.i].h, mode: 'queue', pts: [], x, y });
    }
  }
  // one step of a waiting person; called from walk()
  function step(w, dt) {
    if (w.pts.length) {
      if (toward(w, w.pts[0][0], w.pts[0][1], dt, 1.7)) w.pts.shift();
      return;
    }
    w.ph = 0;
    w.sx = 0;
    w.sy = 1;
    if (w.go) {
      w.mode = 'wait';
      w.for = w.go;
      w.dir = -1;
      if (w.go.st === 'idle') w.go.t = 0;
    }
  }
  const inLobby = (w) => { const v = S.shift?.list.find((o) => o.i === w.q); w.mode = 'queue'; w.lift = null; w.pts = v ? pathIn(v) : []; };
  // ---- the visitor who is served now
  function call(i) {
    const v = S.shift?.list.find((o) => o.i === i);
    if (!board() || v?.st !== 'wait') return;
    if (S.floor !== SF) goFloor(SF);
    v.st = 'busy';
    const w = walkerOf(v);
    release();
    Object.assign(S.story, { i, ch: chOf(i), ph: 'ask', pick: null, trail: [], asked: [], said: null, miss: [], step: 0, line: 0, at: SF, opened: '' });
    if (w && w.mode === 'queue' && !w.pts.length) {
      const n = SPOTS[v.spot][2];
      delete w.q;
      Object.assign(w, { story: true, mode: 'tale', n: 7, pts: route(n, 7).map((k) => ND[k]) });
      if (n === 7) w.pts = [ND[7]];
      actor = w;
    } else if (w) walkers = walkers.filter((o) => o !== w);
    cam.off = false;
    after();
    toTop();
  }
  function solved(first) {
    if (!on()) return;
    const v = S.shift.list.find((o) => o.st === 'busy');
    if (v) Object.assign(v, { st: 'ok', first, end: S.shift.t });
    S.days.helped = (S.days.helped || 0) + 1;
    if (first) S.rep += Grow.help().hall;
  }
  function lobby() {
    release();
    Object.assign(S.story, { ph: 'day', pick: null, at: SF, opened: '', trail: [], asked: [], said: null, miss: [], step: 0 });
    if (S.shift.t >= CLOSE || S.shift.list.every((v) => /ok|left/.test(v.st))) return end();
    if (S.floor !== SF) goFloor(SF);
    else { after(); place(); }
    toTop();
    // the person with the least patience says something
    const worst = waiting().sort((a, b) => left(a) - left(b))[0];
    if (worst && mood(worst) !== 'calm') Grow.think(walkerOf(worst));
  }
  function wait() {
    const next = S.shift.list.find((v) => v.st === 'soon');
    if (next) pass(Math.max(5, next.at - S.shift.t));
    after();
  }
  function end() {
    const s = S.shift;
    let low;
    s.list.forEach((v) => { if (/soon|wait|busy/.test(v.st)) { if (v.st === 'wait') blame('wait'); v.st = 'shut'; goAway(walkerOf(v)); } });
    const ok = s.list.filter((v) => v.st === 'ok').length, all = s.list.length, d = S.days;
    s.over = true;
    s.stars = ok === all ? 3 : ok >= all * 0.7 ? 2 : ok >= all * 0.4 ? 1 : 0;
    low = Grow.close(s.low || {});
    s.pay = Grow.help().pay * ok;
    s.all = ok === all ? 300 : 0;
    s.low = undefined;
    d.best = Math.max(d.best || 0, s.stars);
    if (s.stars === 3) d.big = Math.max(d.big || 0, all);
    S.cash += s.pay + s.all;
    s.tower = Math.round(Math.max(0, income()) * Grow.WEEK);
    d.n = s.n;
    d.low = low;
    d.seen.push(...s.list.map((v) => v.i));
    d.back = s.list.filter((v) => v.st !== 'ok').map((v) => v.i);
    S.story.ph = 'dayend';
    for (let k = 0; k < Grow.WEEK; k++) newDay(); // the tower worked too
    Sound.play(s.stars ? 'solved' : 'leave');
    if (S.floor !== SF) goFloor(SF);
    else after();
    toTop();
  }
  // ---- panels
  const dots = () => `<div class="dots" aria-hidden="true">${S.shift.list.map((v) => `<i class="${{ ok: 'd', busy: 'n', left: 'x', shut: 'x' }[v.st] || ''}"></i>`).join('')}</div>`;
  const head = () => `<div class="top"><h2>${tl('Work day {0}', S.shift.n)}</h2><b class="clock">${time(S.shift.t)}</b>${dots()}</div>`;
  function panelDay() {
    const s = S.shift, put2 = (h) => put($('story'), h);
    if (s.over) {
      const ok = s.list.filter((v) => v.st === 'ok').length;
      const say = (v) => (v.st === 'ok' ? tl(v.first ? 'Solved at the first door' : 'Solved, after another door') : tl(v.st === 'left' ? 'Left at {0}, comes back tomorrow' : 'No time today, comes back tomorrow', time(v.end || s.t)));
      const star = Grow.nextStar();
      return put2(`<div class="res win"><small>${tl('Work day {0}', s.n)}</small><h3>${tl('{0} of {1} founders helped', ok, s.list.length)}</h3><div class="rate">${starRow(s.stars)}</div><div class="fx">${signed(s.pay ?? s.bonus, tl('credits'))}${s.all ? `<span>${tl('Everybody helped')} +${s.all}</span>` : ''}${s.tower ? `<span>${tl('Income of the tower')} +${fmt(s.tower)}</span>` : ''}</div></div>
        ${Grow.wishList()}
        ${star ? `<div class="star"><small>${tl('Next star, floor {0}', star.f)}</small><b>${Grow.text(star.f, star.k)}</b><span>${fmt(star.n)} / ${fmt(star.need)}</span>${Grow.bar(star.p)}</div>` : ''}
        <details class="fold"><summary>${tl('All founders of this day')}</summary><ul class="score">${s.list.map((v) => `<li class="${v.st}"><span>${SIT[v.i].n}<small>${SIT[v.i].short}</small></span><em>${say(v)}</em></li>`).join('')}</ul></details>
        <button class="txt" data-day="story">${tl('Back to the story')}</button>
        <div class="act"><button class="go" data-day="open">${tl('Start work day {0}', s.n + 1)}</button></div>`);
    }
    const list = waiting().sort((a, b) => left(a) - left(b)), next = s.list.find((v) => v.st === 'soon');
    put2(head() +
      `<div class="lobby"><h2>${tl(list.length ? 'Who goes first?' : 'The lobby is empty')}</h2>${s.t ? '' : `<p>${tl('Founders wait on floor 5. Every door and every step takes time. Help them before they lose patience.')}</p><div class="helps"><b>${tl('Your rooms today')}</b><span>${Grow.today()}</span></div>`}
      ${list.map((v) => { const p = Math.max(4, (left(v) / full(v)) * 100); return `<button class="guest ${mood(v)}" data-call="${v.i}">${Park.portrait(SIT[v.i].h)}<b>${SIT[v.i].n}</b><span>${SIT[v.i].short}</span><i class="pat"><u style="width:${p}%"></u></i><small>${tl('Can wait {0} more minutes', left(v))}</small></button>`; }).join('')}
      <p class="soon">${next ? tl('Next founder at {0}', time(next.at)) : ''} <button class="lnk" data-day="end">${tl('Close the day now')}</button></p></div>
      ${list.length || !next ? '' : `<div class="act"><button class="go" data-day="wait">${tl('Wait until {0}', time(next.at))}</button></div>`}`);
  }
  // name and patience over the heads of the people who wait
  let heads = [];
  function draw() {
    heads = [];
    if (!on() || S.floor !== SF || tab !== 'story') return;
    for (const w of walkers) {
      if (w.q == null || w.go || w.mode !== 'queue') continue;
      const v = S.shift.list.find((o) => o.i === w.q);
      if (v?.st !== 'wait') continue;
      const [x, y] = P(w.x, w.y, 0.97), u = W < 560 ? 34 : 46;
      heads.push({ x, y, h: T * 1.1, i: w.q, w: T * 0.36 });
      if (board()) Overview.label([x, y - 16], SIT[v.i].n);
      g.save();
      g.fillStyle = '#132524';
      g.beginPath(); g.roundRect(x - u / 2, y, u, 7, 3.5); g.fill();
      g.fillStyle = { calm: '#a9d65c', unsure: '#f0b63f', cross: '#ea6a4e' }[mood(v)];
      g.beginPath(); g.roundRect(x - u / 2 + 1.5, y + 1.5, Math.max(4, (u - 3) * left(v) / full(v)), 4, 2); g.fill();
      g.restore();
    }
  }
  // a click on a waiting person in the picture: the first shows the thought, the second calls the person
  function hitAt(x, y) {
    if (!board() || S.floor !== SF) return false;
    const p = heads.find((o) => Math.abs(x - o.x) < Math.max(26, o.w) && y > o.y - 28 && y < o.y + o.h + 8);
    if (p) {
      const w = walkers.find((o) => o.q === p.i);
      if (Grow.thinking() === w) call(p.i);
      else {
        Grow.think(w);
        document.querySelectorAll('.guest').forEach((b) => b.classList.toggle('on', +b.dataset.call === p.i));
        document.querySelector('.guest.on')?.scrollIntoView({ block: 'nearest' });
      }
    }
    return !!p;
  }
  const feeling = (w) => { const v = S.shift?.list.find((o) => o.i === w.q); return w.go ? 'cross' : v ? mood(v) : 'calm'; };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.call) call(+b.dataset.call);
    else if (b.dataset.day === 'open') open();
    else if (b.dataset.day === 'wait') wait();
    else if (b.dataset.day === 'end') {
      if (b.dataset.sure) end();
      else { b.dataset.sure = 1; b.textContent = tl('Click again to close the day'); }
    }
    else if (b.dataset.day === 'story') pause();
  });
  // the picture moves closer to the lobby while the player chooses
  const look = () => (board() && !S.shift.over && S.floor === SF && tab === 'story' && !cam.off && zm === 1 ? { x: 6.1, y: 4.2, z: 0 } : null);
  return { on, board, look, open, pause, pass, place, step, inLobby, solved, lobby, head, panel: panelDay, draw, hitAt, feeling, plan };
})();
