function backdrop(N) {
  const s = g.createLinearGradient(0, 0, 0, H);
  s.addColorStop(0, N ? '#1e1e1e' : '#c6e2ed');
  s.addColorStop(1, N ? '#343434' : '#fff4da');
  g.fillStyle = s;
  g.fillRect(0, 0, W, H);
  // Distant ridges and a slender observation tower behind the city
  for(let j=0;j<2;j++){
    const ridge=[[0,H]];
    for(let i=0;i<=60;i++) ridge.push([i*W/60,H*(.32+.095*j+.052*Math.sin(i*.25+j)+.018*Math.cos(i*1.6))]);
    poly([...ridge,[W,H]],N?['#293545','#28303a'][j]:['#b8d2da','#a1bfcb'][j]);
  }
  const x=W*.86;
  g.fillStyle=N?'#536474':'#7698a6';
  g.fillRect(x-1,H*.122,2,H*.32);
  for(const [y,r] of [[.21,4],[.24,10],[.25,8]])ell([x,H*y],r,3,g.fillStyle);
  for(const d of [-1,1])poly([[x-2,H*.26],[x+2,H*.26],[x+d*19,H*.46]],g.fillStyle);
  ell([x,H*.122],2,2,'#ef6e56');
  const row = (base, hh, c, st) => {
    for (let i = 0, x = -10; x < W; i++) {
      const w = 38 + ((i * 37 + st) % 46),
        h = hh * (0.45 + ((i * 53 + st) % 60) / 100);
      g.fillStyle = c;
      g.fillRect(x, H * base - h, w, H);
      if (N) {
        g.fillStyle = '#ffd98a55';
        for (let a = 0; a < 4; a++) if ((a + i) % 3) g.fillRect(x + 8 + (a % 2) * 14, H * base - h + 10 + a * 13, 5, 6);
      }
      x += w + 7;
    }
  };
  row(0.66, H * 0.24, N ? '#2b2b2b' : '#a5bac5', 11);
  row(0.82, H * 0.2, N ? '#383838' : '#88a5b4', 29);
  for (let x = -20, i = 0; x < W + 40; x += 46, i++) ell([x, H * 1.0], 38, 30 + (i % 3) * 9, N ? '#33511a' : '#7dba28');
}
function pill(p, t, bg, fg, fs) {
  g.font = `500 ${fs}px Gilroy,Montserrat,sans-serif`;
  const w = g.measureText(t).width + fs * 1.2,
    h = fs * 1.7;
  g.fillStyle = bg;
  g.beginPath();
  g.roundRect(p[0] - w / 2, p[1] - h / 2, w, h, h / 2);
  g.fill();
  g.fillStyle = fg;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(t, p[0], p[1] + 1);
}
function draw() {
  if (Overview.render()) return;
  const N = night(),
    F = FLOORS[S.floor],
    B = shown(S.floor),
    L = [],
    O = outline(F),
    big = O.map(([x, y]) => [x + (x < GW / 2 ? -0.25 : 0.25), y + (y < GD / 2 ? -0.25 : 0.25)]);
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  backdrop(N);
  // slabs of the storeys below
  for (let k = 14; k > 0; k--)
    prism(big, -0.35 - k * 0.75, 0.5, N ? (k % 2 ? '#2c4a63' : '#1f3445') : k % 2 ? '#4f7da3' : '#9fc0d8');
  prism(big, -0.35, 0.35, '#f7fbfa');
  poly(
    O.map((p) => P(...p)),
    F.floor || '#e6e6e4',
  );
  g.save();
  g.beginPath();
  O.forEach((p, i) => (i ? g.lineTo(...P(...p)) : g.moveTo(...P(...p))));
  g.clip();
  g.strokeStyle = F.floor ? '#c2ad91' : '#d3d3d1';
  g.lineWidth = 1;
  g.beginPath();
  for (let x = 1; x < GW; x++) {
    g.moveTo(...P(x, 0));
    g.lineTo(...P(x, GD));
  }
  for (let y = 1; y < GD; y++) {
    g.moveTo(...P(0, y));
    g.lineTo(...P(GW, y));
  }
  g.stroke();
  g.restore();
  // outer walls with windows
  const HH = 1.75,
    wl = F.wall || '#f4f2ee',
    gl = N ? '#214f7a' : '#8ed8ea',
    gl2 = N ? '#2f6796' : '#c4eef5';
  for (const [ax, at, from, to] of F.back || [
    ['x', 0, 0, GD],
    ['y', 0, 0, GW],
  ]) {
    const X = ax === 'x',
      Q = (t, z) => (X ? P(at, t, z) : P(t, at, z)),
      len = to - from,
      n = Math.max(1, Math.round(len)),
      u = len / n;
    poly(
      [Q(from, 0), Q(to, 0), Q(to, HH), Q(from, HH)],
      X ? wl : shade(!X && S.floor === 6 && at > 0.5 && from > 9 ? '#d8bd9c' : wl, 0.92),
    );
    if (len < 0.8 || (!X && at > 0.5)) continue;
    for (let k = 0; k < n; k++) {
      const t = from + k * u,
        R = (a, b, z, z2, c, sk = 0) =>
          poly([Q(t + a * u, z), Q(t + b * u, z), Q(t + (b + sk) * u, z2), Q(t + (a + sk) * u, z2)], c);
      if (X && inRoom(S.floor, 0.01, t + u / 2) < 0) R(0.12, 0.88, 0, 1.2, k % 2 ? '#7e98a0' : '#95adb4');
      else {
        R(0.12, 0.88, 0.5, 1.5, gl);
        if (F.wall) {
          X ? R(0.5, 0.7, 0.5, 1.5, gl2, -0.25) : R(0.3, 0.5, 0.5, 1.5, gl2, 0.25);
          R(0.12, 0.88, [1.02, 0.86, 1.2][k % 3], 1.5, '#e0d8c9');
          continue;
        }
        X ? R(0.5, 0.7, 0.5, 1.5, gl2, -0.25) : R(0.3, 0.5, 0.5, 1.5, gl2, 0.25);
      }
    }
  }
  openings();
  core(L);
  if (S.floor === 6) extras6(L);
  add(L, 10, 1.2, () => sign());
  // rooms
  F.rooms.forEach((q, i) => {
    const r = B[i],
      R = rects(q),
      e = 0.05;
    let ps;
    // room outline: one rectangle, or an L made of two that share an edge
    const [x, y, w, d] = q;
    if (R[1]) {
      const [a, b, c, h] = R[1],
        lf = Math.abs(a - x) < 0.01;
      ps = lf
        ? [
            [x + e, y + e],
            [x + w - e, y + e],
            [x + w - e, b - e],
            [a + c - e, b - e],
            [a + c - e, b + h - e],
            [x + e, b + h - e],
          ]
        : [
            [x + e, y + e],
            [x + w - e, y + e],
            [x + w - e, b + h - e],
            [a + e, b + h - e],
            [a + e, b - e],
            [x + e, b - e],
          ];
    } else
      ps = [
        [x + e, y + e],
        [x + w - e, y + e],
        [x + w - e, y + d - e],
        [x + e, y + d - e],
      ];
    const pts = ps.map((p) => P(...p));
    poly(pts, r ? CARPET[r.t] || '#c4ae92' : '#dacdb8');
    const lit = inTale()
      ? target() === i ||
        (choosing() && hit >= 0 && floorOf(SIT[S.story.i].a[hit]) === S.floor && roomOf(SIT[S.story.i].a[hit]) === i)
      : tab === 'story' && live()
        ? false
        : i === sel;
    if (!r || lit) {
      g.strokeStyle = lit ? '#7dba28' : '#8ba3a5';
      g.lineWidth = lit ? 5 : 2;
      g.setLineDash(r ? [] : [7, 6]);
      g.beginPath();
      pts.forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p)));
      g.closePath();
      g.stroke();
      g.setLineDash([]);
    }
    if (r) furnish(L, q, r, i);
  });
  for (const v of walls(S.floor))
    add(L, v.x + v.w / 2, v.y + v.d / 2, () => {
      AL = thin(v);
      g.globalAlpha = AL;
      v.c ? solidWall(v) : frost(v.x, v.y, v.w, v.d);
      g.globalAlpha = AL = 1;
    });
  for (const w of walkers)
    if (!(w.lift && (w.lift.side < 0 ? w.x <= 5.45 : w.x >= 6.75)))
      add(L, w.x + (w.f ? 0.15 : 0), w.y + (w.f ? 0.15 : 0), () => {
        g.save();
        g.globalAlpha = w !== actor && crowded(w.x, w.y, 1.1) ? w.al * 0.12 : w.al;
        if (w.f && !w.f.up) clipHole(w.f);
        folk(w, w.x, w.y, w.z);
        g.restore();
      });
  doorway(L);
  L.sort((a, b) => a[0] - b[0]).forEach((o) => {
    o[1]();
    g.globalAlpha = 1;
  });
  board();
  const fs = Math.max(12, Math.min(15, T * 0.42));
  if (T > 20 && T < 45) pill(P(6.1, 5.75, 0.4), 'WC', '#ffffffcc', '#3b5660', fs - 2);
  const tale = inTale(),
    keep =
      tale && choosing()
        ? SIT[S.story.i].a.filter((c, n) => !S.story.trail.includes(n) && floorOf(c) === S.floor).map(roomOf)
        : [];
  F.rooms.forEach(([x, y, w, d], i) => {
    if (tale && !(T >= 26 && keep.includes(i))) return;
    const r = B[i],
      c = tale
        ? P(x + w / 2, y + d / 2, 0.35)
        : y === 0 && x < 3
          ? P(3.9, 0.6, r ? 1.15 : 0.3)
          : r?.t === 'lounge'
            ? P(3.2, 2.95, 0)
            : P(x + w / 2, y + d / 2, r ? 1.15 : 0),
      nm = F.short?.[i] || nameOf(S.floor, i) || (r && TYPES[r.t].n.split(' ')[0]),
      on = i === sel && !tale;
    if (F.names && F.rooms.length > 7 && T < 21 && !on) {
      ell(c, 6, 6, '#fff');
      ell(c, 4, 4, r ? '#4b7a0f' : '#7dba28');
      return;
    }
    const txt = !isOpen(S.floor) ? nm || '?' : r ? nm + ' ' + '●'.repeat(r.l) : nm ? '+ ' + nm : '+';
    pill(
      c,
      txt,
      on ? '#7dba28' : r ? '#1e1e1eee' : '#ffffff',
      on ? '#1e1e1e' : r ? '#fff' : '#4b7a0f',
      F.names ? Math.min(fs, 13) : fs,
    );
  });
  for (const f of floats) {
    const [x, y, w, d] = F.rooms[f.i] || [0, 0, 0, 0],
      p = P(x + w / 2, y + d / 2, 1.7 + f.a * 1.2);
    g.globalAlpha = Math.max(0, 1 - f.a);
    g.font = `700 ${fs + 4}px Gilroy,Montserrat,sans-serif`;
    g.textAlign = 'center';
    g.lineWidth = 4;
    g.strokeStyle = '#fff';
    g.strokeText(f.t, p[0], p[1]);
    g.fillStyle = '#3f6d05';
    g.fillText(f.t, p[0], p[1]);
    g.globalAlpha = 1;
  }
  storyDraw(F, fs);
  curtain();
}
let DPR = 1,
  zm = 1,
  px = 0,
  py = 0;
function size() {
  W = cv.clientWidth;
  H = cv.clientHeight;
  DPR = Math.min(2, devicePixelRatio || 1);
  cv.width = W * DPR;
  cv.height = H * DPR;
  const pad = $('tower').offsetWidth + 10;
  T = Math.min((W - pad) / (GW + GD + 1.2), H / ((GW + GD) / 2 + 5));
  ox = pad + (W - pad) / 2 - ((GW - GD) / 2) * T;
  oy = (H - T * ((GW + GD) / 2 + 0.6)) / 2 + T * 0.2;
  const compact=W<560, top=compact?37:61, bottom=compact?9:38;
  T=Math.max(5,Math.min((W-pad*1.13)/22.3,(H-top-bottom)/13.05));
  ox=(W+pad*.99)/2-.75*T;
  oy=top+Math.min(34,(H-top-bottom-13.05*T)*.35)+1.94*T;
  if (zm > 1) {
    T *= zm;
    ox = pad + (W - pad) / 2 - 1.9 * T + px;
    oy = H / 2 - 5 * T + py;
  }
}
let drag = null,
  moved = false;
function zoom(z) {
  if (cam.k) cam.off = true;
  zm = z < 1.02 ? 1 : Math.min(4, z);
  if (zm === 1) px = py = 0;
  size();
  $('zo').disabled = zm === 1;
  $('zi').disabled = zm === 4;
}
new ResizeObserver(size).observe(cv);
cv.addEventListener('pointerdown', (e) => {
  drag = [e.clientX, e.clientY, px, py];
  moved = false;
});
addEventListener('pointerup', () => (drag = null));
cv.addEventListener('pointermove', (e) => {
  if (!drag || zm === 1) return;
  const a = e.clientX - drag[0],
    b = e.clientY - drag[1];
  if (Math.hypot(a, b) > 6) moved = true;
  if (moved) {
    px = Math.max(-8 * T, Math.min(8 * T, drag[2] + a));
    py = Math.max(-6 * T, Math.min(6 * T, drag[3] + b));
    size();
  }
});
cv.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    zoom(zm * (e.deltaY < 0 ? 1.12 : 0.89));
  },
  { passive: false },
);
cv.addEventListener('click', (e) => {
  if (moved) return;
  const pin=Overview.pinAt(e);
  if(pin&&inTale()&&choosing()){
    hit='ABC'.indexOf(pin.t);
    $('ans'+hit)?.focus();
    return;
  }
  const box = cv.getBoundingClientRect();
  const mx = e.clientX - box.left, my = e.clientY - box.top;
  if (Day.hitAt(mx, my)) return;
  const someone = Overview.personAt(mx, my);
  if (someone) return Grow.think(someone);
  if (Day.board()) return;
  const b = cv.getBoundingClientRect(),
    a = (e.clientX - b.left - ox) / T,
    c = ((e.clientY - b.top - oy) / T) * 2,
    i = Overview.roomAt(e.clientX-b.left,e.clientY-b.top) ?? inRoom(S.floor, (a + c) / 2, (c - a) / 2);
  if (i < 0) return;
  if (inTale() && choosing()) {
    const k = SIT[S.story.i].a.findIndex((c, n) => !S.story.trail.includes(n) && floorOf(c) === S.floor && roomOf(c) === i);
    if (k >= 0) {
      hit = k;
      document.querySelectorAll('.ans').forEach((b, n) => b.classList.toggle('hit', n === k));
      $('ans' + k)?.focus();
    }
    return;
  }
  if (inTale()) return;
  setTab('build');
  sel = i;
  panel();
  hud();
});
for (const [t, v] of [
  ['pointerover', 1],
  ['focusin', 1],
  ['pointerout', 0],
  ['focusout', 0],
])
  $('story').addEventListener(t, (e) => {
    const b = e.target.closest('.ans');
    if (b) hit = v ? +b.dataset.ans : -1;
  });
let last = 0;
function loop(t) {
  if ($('academy')?.open || $('walk3d')?.open || $('finale')?.open || $('campus').open || document.getElementById('tour')?.open) { last=t; requestAnimationFrame(loop); return; }
  const dt = Math.min(0.1, (t - last) / 1000);
  last = t;
  storyTick(dt * Math.max(1, S.speed), dt);
  const hold = tab === 'story' && (Day.board() || (live() && S.story.ph !== 'go'));
  if (S.speed) {
    if (!hold) acc += (dt * S.speed) / 8; // a day in the tower is 8 seconds; a work day pays Grow.WEEK of them
    while (acc >= 1) {
      acc--;
      newDay();
    }
    if (!still.matches) walk(dt * Math.min(2, S.speed));
  }
  floats = floats.filter((f) => (f.a += dt * 0.9) < 1);
  if (W) {
    const undo = camera(dt);
    try { draw(); } finally { undo(); }
  }
  requestAnimationFrame(loop);
}
function start(d) {
  let s = d?.S;
  if (!s)
    try {
      s = JSON.parse(localStorage.getItem(KEY));
    } catch {}
  S = s?.open ? s : fresh();
  if (!S.v7) {
    const old = { dev: 300, cafe: 260, meet: 220, lab: 350, rent: 500, lounge: 240, dept: 320, hall: 700 };
    for (const f of Object.values(S.built))
      for (const r of Object.values(f)) for (let k = 0; k < r.l; k++) S.cash += Math.round((old[r.t] || 0) * (k ? 1.7 ** k : 1));
    S.built = { 5: { ...START } };
    S.off = null;
    S.won = false;
    S.v7 = 1;
    S.floor = 5;
    if (d) d.sel = undefined;
  }
  if (!S.v8) {
    S.v8 = 1;
    S.floor = 6;
    if (d) d.sel = undefined;
  }
  if (S.story?.v !== 4) {
    const o = S.story;
    S.story = freshStory();
    if (o?.v > 1) {
      S.story.i = o.i;
      S.story.stars = o.stars || [];
      if (/mid|done/.test(o.ph)) {
        S.story.ph = 'end';
        S.story.ch = o.ph === 'mid' ? 0 : 1;
        S.story.done = o.ph === 'mid' ? [1] : [1, 1];
      } else if (o.i > 6) S.story.done = [1];
    }
    if (live()) {
      S.floor = SF;
      if (d) d.tab = 'story';
      if (d) d.sel = undefined;
    }
  }
  Park.init();
  if (!S.goals) Grow.check(true); // an old save gets the stars it has already earned
  setTab(d?.tab || (live() || Day.on() ? 'story' : 'build'));
  sel =
    d?.sel ??
    Math.max(
      0,
      FLOORS[S.floor].rooms.findIndex((_, i) => !rooms(S.floor)[i]),
    );
  size();
  makeWalkers();
  panel();
  hud();
  requestAnimationFrame(loop);
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ S, sel, tab }));
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
