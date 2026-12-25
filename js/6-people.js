// ---- people. They follow the corridors, wait for a lift or take the stairs, and leave or arrive that way.
const ND0 = [
  [4.1, 2.35],
  [4.1, 4.6],
  [4.15, 6.55], // beside the top of the stairs
  [6.95, 6.95],
  [8.1, 6.95],
  [8.1, 4.6],
  [8.1, 2.35],
  [7.8, 2.35],
  [6.2, 2.4],
  [6.1, 3.22],
  [6.1, 3.95],
  [7.15, 1],
  [6.95, 10.2],
  [5.5, 10.2],
  [6.1, 4.68],
  [5.95, 4.5],
];
// floor 6: the real corridors run between the glass rooms and the lime block, and beside the open spaces
const ND6 = ND0.map(
  (p, i) => ({ 0: [3.25, 2.58], 1: [2.95, 4.6], 2: [2.95, 6.95], 4: [9.15, 7.05], 5: [9.15, 4.6], 6: [9.05, 2.35], 7: [8.85, 2.35] })[i] || p,
);
let ND = ND0;
const LK = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 8],
    [8, 0],
    [8, 9],
    [9, 10],
    [10, 14],
    [10, 15],
    [7, 11],
    [3, 12],
    [12, 13],
  ],
  DESKS = [0, 1, 2, 4, 5, 6],
  EXITS = [9, 10, 14, 15, 11, 13];
const rnd = (n) => Math.floor(Math.random() * n),
  pick = (a) => a[rnd(a.length)];
let lifts = [],
  nextId = 0,
  spawnT = 0;
function route(a, b) {
  const from = { [a]: a },
    q = [a];
  while (q.length) {
    const n = q.shift();
    if (n === b) break;
    for (const l of LK)
      if (l.includes(n)) {
        const m = l[0] === n ? l[1] : l[0];
        if (!(m in from)) {
          from[m] = n;
          q.push(m);
        }
      }
  }
  const o = [];
  for (let n = b; n !== a; n = from[n]) o.unshift(n);
  return o;
}
const crowd = () => Math.min(14, 7 + Object.keys(shown(S.floor)).length);
function make(n) {
  const [x, y] = ND[n],
    w = { x, y, z: 0, n, k: nextId++, ph: 0, mode: 'walk', path: [], t: 0, al: 1 };
  walkers.push(w);
  return w;
}
function send(w, to) {
  w.goal = to;
  w.path = route(w.n, to);
  w.mode = 'walk';
  w.jx = (Math.random() - 0.5) * (S.floor === 6 ? 0.2 : 0.4);
  w.jy = (Math.random() - 0.5) * (S.floor === 6 ? 0.2 : 0.4);
}
function makeWalkers() {
  walkers = [];
  actor = null;
  spawnT = 1;
  ND = S.floor === 6 ? ND6 : ND0;
  lifts = [
    [3.95, -1, 15],
    [2.87, 1, 9],
    [3.6, 1, 10],
    [4.33, 1, 14],
  ].map(([y, side, n], i) => ({
    y,
    side,
    n,
    yc: y + (side < 0 ? 0.55 : 0.35),
    in: side < 0 ? 5.15 : 7.08,
    wait: side < 0 ? 5.95 : 6.35,
    lv: i ? [0, 17, 3, 12][i] : S.floor,
    tg: S.floor,
    st: i ? 'idle' : 'open',
    door: i ? 0 : 1,
    t: i * 0.8,
    due: 0,
  }));
  for (let k = 0; k < 7; k++) {
    const w = make(DESKS[k % 6]);
    w.x += ((k % 3) - 1) * (S.floor === 6 ? 0.1 : 0.2);
    w.y += (k % 2) * (S.floor === 6 ? 0.1 : 0.5);
    w.mode = 'stay';
    w.t = k * 0.9;
  }
  [8, 9].forEach((n, i) => {
    const w = make(n);
    send(w, i ? 10 : 15);
  });
  Homes.place();
  Day.place();
}
function toward(w, x, y, dt, v = 1.1) {
  const dx = x - w.x,
    dy = y - w.y,
    m = Math.hypot(dx, dy),
    s = v * dt;
  if (m > s) {
    w.mv = 1;
    w.sx = (dx - dy) / m / 1.42;
    w.sy = (dx + dy) / m / 1.42;
  }
  w.ph += dt * 9;
  if (m <= s) {
    w.x = x;
    w.y = y;
    return true;
  }
  w.x += (dx / m) * s;
  w.y += (dy / m) * s;
  return false;
}
function walk(dt) {
  for (const w of walkers) {
    w.mv = 0;
    if (w.mode === 'stay') {
      w.ph = 0;
      if ((w.t -= dt) < 0) send(w, w.home == null && Math.random() < 0.62 ? pick(EXITS) : pick(DESKS.filter((n) => n !== w.n)));
    } else if (w.mode === 'walk') {
      if (!w.path.length) {
        arrive(w);
        continue;
      }
      const n = w.path[0],
        e = n > 8 ? 0.3 : 1;
      if (toward(w, ND[n][0] + w.jx * e, ND[n][1] + w.jy * e, dt)) {
        w.n = n;
        w.path.shift();
      }
    } else if (w.mode === 'wait') {
      const l = w.for,
        q = walkers.filter((o) => o.mode === 'wait' && o.for === l).indexOf(w);
      if (toward(w, l.wait - l.side * (q % 2) * 0.3, l.yc + (q > 1 ? 0.25 : 0) - (q % 2) * 0.12, dt)) w.ph = 0;
    } else if (w.mode === 'enter') {
      const l = w.for,
        end = toward(w, l.in, w.ty, dt);
      if (l.side < 0 ? w.x <= 5.6 : w.x >= 6.6) w.lift = l;
      if (end) {
        w.mode = 'ride';
        w.ph = 0;
      }
    } else if (w.mode === 'exit') {
      if (toward(w, w.lift.wait, w.ty, dt)) {
        w.n = w.lift.n;
        w.lift = null;
        if (w.story) {
          w.mode = 'tale';
          w.pts = [ND[8], ND[7]];
          w.n = 7;
        } else if (w.q != null) Day.inLobby(w);
        else send(w, pick(DESKS));
      }
    } else if (w.mode === 'queue') {
      Day.step(w, dt);
    } else if (w.mode === 'tale') {
      if (w.pts.length) {
        if (toward(w, w.pts[0][0], w.pts[0][1], dt, w.story ? 2 : 1.7)) w.pts.shift();
      } else {
        w.ph = 0;
        if (!w.story) send(w, pick(EXITS));
      }
    } else if (w.mode === 'climb') {
      w.ph += dt * 9;
      w.s += (w.out ? 1 : -1) * dt * 0.42;
      const t = Math.max(0, Math.min(1, w.s));
      [w.x, w.y, w.z] = onStair(w.f, t);
      w.al = Math.min(1, (1 - t) * 6);
      if (w.s >= 1) w.gone = true;
      else if (w.s <= 0) {
        w.z = 0;
        w.al = 1;
        w.f = null;
        send(w, pick(DESKS));
      }
    }
  }
  walkers = walkers.filter((w) => !w.gone);
  // someone comes up from below or down from above
  if ((spawnT -= dt) < 0) {
    spawnT = 2 + Math.random() * 3;
    if (walkers.length < crowd()) {
      if (Math.random() < 0.5) {
        const i = rnd(4),
          w = make(i < 2 ? 11 : 13);
        w.f = FL[i];
        w.mode = 'climb';
        w.out = false;
        w.s = 1;
        w.al = 0;
      } else {
        const l = pick(lifts);
        if (l.st === 'idle' && !l.due) l.due = 1 + rnd(2);
      }
    }
  }
  for (const l of lifts) {
    const F = S.floor,
      waiting = walkers.filter((w) => w.mode === 'wait' && w.for === l),
      inside = walkers.filter((w) => w.lift === l);
    if (l.st === 'idle') {
      if ((l.t -= dt) < 0) {
        l.st = 'go';
        if (waiting.length || l.due) {
          l.tg = F;
          if (Math.abs(l.lv - F) < 0.01) {
            l.st = 'open';
            l.t = 0;
          } else
            for (let k = 0; k < l.due; k++) {
              const w = make(l.n);
              w.mode = 'ride';
              w.lift = l;
              w.x = l.in;
              w.ty = w.y = l.yc - 0.14 + k * 0.28;
            }
          l.due = 0;
        } else
          do l.tg = 1 + rnd(20);
          while (l.tg === F);
      }
    } else if (l.st === 'go') {
      const d = l.tg - l.lv,
        v = Math.min(4.5, 0.35 + Math.abs(d) * 2);
      if (Math.abs(d) <= v * dt + 0.004) {
        l.lv = l.tg;
        if (l.tg === F) {
          l.st = 'open';
          l.t = 0;
          if (inside.some((w) => w.story || w.q != null)) Sound.play('bell');
          inside.forEach((w) => (w.mode = 'leave'));
        } else {
          l.st = 'idle';
          l.t = 0.8 + Math.random() * 1.5;
          inside.forEach((w) => (w.gone = !w.story));
        }
      } else l.lv += Math.sign(d) * v * dt;
    } else if (l.st === 'open') {
      l.door = Math.min(1, l.door + dt * 2);
      l.t += dt;
      if (l.door === 1) {
        inside.filter((w) => w.mode === 'leave').forEach((w) => (w.mode = 'exit'));
        if (!walkers.some((w) => w.lift === l && w.mode === 'exit')) {
          if (l.dir == null && waiting[0]) l.dir = waiting[0].dir;
          let c = walkers.filter((w) => (w.lift === l || w.for === l) && (w.mode === 'ride' || w.mode === 'enter')).length;
          waiting
            .filter((w) => w.dir === l.dir && Math.hypot(w.x - l.wait, w.y - l.yc) < 0.6)
            .forEach((w) => {
              if (c < 3) {
                w.mode = 'enter';
                w.ty = l.yc - 0.2 + c * 0.2;
                c++;
              }
            });
        }
        if (l.t > 2.4 && !walkers.some((w) => (w.mode === 'exit' && w.lift === l) || (w.mode === 'enter' && w.for === l)))
          l.st = 'close';
      }
    } else if (l.st === 'close') {
      l.door = Math.max(0, l.door - dt * 2);
      if (!l.door) {
        if (inside.length) {
          l.tg = l.dir > 0 ? F + 1 + rnd(20 - F) : 1 + rnd(F - 1);
          l.st = 'go';
        } else {
          l.st = 'idle';
          l.t = 1 + Math.random() * 2;
        }
        l.dir = null;
      }
    }
  }
  walkers = walkers.filter((w) => !w.gone);
}
function arrive(w) {
  const l = lifts.find((l) => l.n === w.goal);
  if (l) {
    w.mode = 'wait';
    w.for = l;
    w.dir = Math.random() < 0.5 ? 1 : -1;
  } else if (w.goal > 10) {
    w.f = FL[(w.goal === 11 ? 0 : 2) + rnd(2)];
    w.mode = 'climb';
    w.out = true;
    w.s = 0;
  } else {
    w.mode = 'stay';
    w.t = 2 + Math.random() * 4;
  }
}
