// ---- HOMES. A founder with a company (cases 0 to 27) takes a desk in the tower after the first solved case.
// Later the founder comes back on a work day with a bigger question. The stories and results are those of the campus (Park):
// S.park.people[i].step is 0 (a desk), 1 and 2 (the company grows), 3 (a strong company that pays rent).
const Homes = (() => {
  const all = () => Object.values(S.park?.people || {}),
    ready = (x) => x.step < 3 && x.due <= S.day,
    stage = (x) => tl(['Has a desk', 'First team', 'Growing company', 'Strong company'][x.step]);
  // every company keeps its floor
  function floorOfHome(x) {
    if (!S.open.includes(x.home)) {
      const n = (f) => all().filter((o) => o.home === f).length;
      x.home = S.open.slice().sort((a, b) => n(a) - n(b))[0];
    }
    return x.home;
  }
  // who comes back on this work day
  function guests(n) {
    if (n < 2) return [];
    return all().filter(ready).sort((a, b) => a.due - b.due || a.i - b.i).slice(0, n < 4 ? 1 : 2).map((x, k) => ({ i: x.i, at: 45 + k * 150, pat: 200, st: 'soon', home: true }));
  }
  // ---- the founders on the floors
  function place() {
    if (Day.on() && !S.shift.over && S.floor === SF) return; // the lobby is for the visitors of the day
    all().filter((x) => floorOfHome(x) === S.floor).sort((a, b) => b.step - a.step || b.due - a.due).slice(0, 4)
      .forEach((x, k) => Object.assign(make(DESKS[(k * 2 + 1) % 6]), { home: x.i, look: { id: SIT[x.i].h, w: lookOf(SIT[x.i].h).long, kind: 'case' }, mode: 'stay', t: 1 + k * 2 }));
  }
  function thought(i) {
    const x = S.park.people[i];
    return x.step > 2 ? tl('We are a strong company now. Thank you!') : ready(x) ? tl('I have a bigger question. See you on the next work day!') : x.step ? tl('We are growing. We need more desks soon!') : tl('I work here now. It started with your answer.');
  }
  // names over the heads while the player builds
  function draw() {
    if (tab !== 'build') return;
    for (const w of walkers) if (w.home != null && !Overview.hidden(w)) { const [x, y] = P(w.x, w.y, 1.02); Overview.label([x, y - 8], SIT[w.home].n, true); }
  }
  // ---- the visit on a work day
  const TIME = 20; // minutes
  function panel(v) {
    const x = S.park.people[v.i], q = SIT[v.i], told = S.story.told;
    const o = told ? null : Park.offer(x);
    return `<div class="visitor"><span class="mug talk">${Park.portrait(q.h)}</span><div><b>${q.n}</b><span>${q.b} · ${stage(x)}</span></div>${dots(x)}</div>
      ${told ? `<div class="res good" role="status"><h3>${tl('{0} goes on', q.n)}</h3><p>${inWords(told)}</p></div>` : `<p class="big">“${inWords(o.ask)}”</p><div class="mates"><h2>${tl('What do you advise?')}</h2>${o.options.map((p, k) => `<button class="mate plainly" data-visit="${k}"${p.blocked || p.cost > S.cash ? ' disabled' : ''}><b>${inWords(p.label)}</b><span>${inWords(p.sub)}</span><em>${p.cost ? '−' + fmt(p.cost) : ''}</em></button>`).join('')}</div>`}
      <div class="act">${told ? `<button class="go" data-day="lobby">${tl('Back to the lobby')}</button>` : `<button class="txt" data-day="later">${tl('Ask {0} to wait', q.n)}</button>`}</div>`;
  }
  const dots = (x) => `<i class="grow" role="img" aria-label="${stage(x)}">${[0, 1, 2, 3].map((k) => `<u class="${k <= x.step ? 'y' : ''}"></u>`).join('')}</i>`;
  function decide(k) {
    const v = S.shift?.list.find((o) => o.st === 'busy' && o.home);
    if (!v || S.story.ph !== 'dayvisit' || S.story.told) return;
    const msg = Park.decide(v.i, k);
    if (!msg) return;
    S.story.told = msg;
    Day.pass(TIME);
    Day.solved(true);
    Sound.play('solved');
    after();
    toTop();
  }
  // ---- the list on the Build page
  function list() {
    const a = all().sort((x, y) => y.step - x.step || x.due - y.due);
    if (!a.length) return '';
    const next = (x) => (x.step > 2 ? tl('Pays {0} credits a day', x.rent) : ready(x) ? tl('Comes on the next work day') : tl('Comes back later with a bigger question'));
    return `<details class="fold"${a.length < 4 ? ' open' : ''}><summary>${tl('Companies in the tower')}: ${a.length}</summary><ul class="firms">${a.map((x) => `<li>${Park.portrait(SIT[x.i].h)}<b>${SIT[x.i].b}</b>${dots(x)}<span>${SIT[x.i].n} · ${tl('Floor {0}', floorOfHome(x))} · ${stage(x)}</span><small>${next(x)}</small></li>`).join('')}</ul></details>`;
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-visit]');
    if (b && !b.disabled) decide(+b.dataset.visit);
  });
  return { all, guests, place, thought, draw, panel, decide, list, stage, TIME };
})();
