// ---- drawing
const cv = $('cv'),
  g = cv.getContext('2d'),
  still = matchMedia('(prefers-reduced-motion:reduce)'),
  darkQ = matchMedia('(prefers-color-scheme:dark)');
const night = () => {
  const t = document.documentElement.dataset.theme;
  if (Day.on() && S.shift.sp === 'night' && S.shift.t > 480) return true; // hackathon night after 17:00
  return t ? t === 'dark' : darkQ.matches;
};
const P = (x, y, z = 0) => [ox + (x - y) * T, oy + (x + y) * T * 0.5 - z * T * 1.1];
const memo = {};
function shade(c, k) {
  const id = c + k;
  if (memo[id]) return memo[id];
  const n = parseInt(c.slice(1), 16);
  return (memo[id] = `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.min(255, Math.round(v * k))).join()})`);
}
function poly(pts, c) {
  g.fillStyle = c;
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
  g.closePath();
  g.fill();
}
function box(x, y, z, w, d, h, c) {
  poly([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], shade(c, 0.86));
  poly([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)], shade(c, 0.7));
  poly([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], c);
}
function ell(p, rx, ry, c) {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(p[0], p[1], rx, ry, 0, 0, 7);
  g.fill();
}
const SH = ['#7dba28', '#8a8f8a', '#f4f7f7', '#d9475a', '#4a62c4', '#f2c14e'],
  HR = ['#2b1c16', '#4a2f20', '#14181c'],
  SK = ['#f0c6a0', '#d9a47c'];
function person(x, y, z, k, bob, eyes) {
  const p = P(x, y, z),
    u = T * 0.2;
  ell(P(x, y, z), u * 1.1, u * 0.55, '#0002');
  const b = p[1] - bob * u * 0.4;
  g.fillStyle = '#22414c';
  g.fillRect(p[0] - u * 0.5, b - u * 1.3, u, u * 1.3);
  g.fillStyle = SH[k % 6];
  g.beginPath();
  g.roundRect(p[0] - u * 0.8, b - u * 3, u * 1.6, u * 2, u * 0.5);
  g.fill();
  ell([p[0], b - u * 3.7], u * 0.8, u * 0.85, SK[k % 2]);
  g.fillStyle = HR[k % 3];
  g.beginPath();
  g.ellipse(p[0], b - u * 4, u * 0.85, u * 0.65, 0, Math.PI, 0);
  g.fill();
  if (T > 50 && eyes === false) ell([p[0], b - u * 3.8], u * 0.85, u * 0.88, HR[k % 3]);
  if (T > 50 && eyes) for (const d of [-0.3, 0.3]) ell([p[0] + d * u, b - u * 3.68], u * 0.1, u * 0.12, '#1e1e1e');
}
function plant(x, y) {
  box(x - 0.13, y - 0.13, 0, 0.26, 0.26, 0.22, '#f4f7f7');
  const p = P(x, y, 0.5),
    u = T * 0.22;
  ell([p[0] - u * 0.6, p[1]], u * 0.8, u, '#2f8f5b');
  ell([p[0] + u * 0.6, p[1] - u * 0.2], u * 0.8, u, '#277a4d');
  ell([p[0], p[1] - u * 0.9], u * 0.8, u, '#46ab6f');
}
function prism(o, z, h, c) {
  o.map((p, i) => [p, o[(i + 1) % o.length]])
    .filter(([p, q]) => (p[0] === q[0] ? q[1] > p[1] : q[0] < p[0]))
    .sort((m, n) => m[0][0] + m[0][1] + m[1][0] + m[1][1] - n[0][0] - n[0][1] - n[1][0] - n[1][1])
    .forEach(([p, q]) => poly([P(...p, z), P(...q, z), P(...q, z + h), P(...p, z + h)], shade(c, p[0] === q[0] ? 0.7 : 0.86)));
  poly(
    o.map((p) => P(...p, z + h)),
    c,
  );
}
function add(L, x, y, f) {
  L.push([x + y, f]);
}
// ---- floor 6, drawn from the video
function chair(L, a, b, c, back, who) {
  add(L, a, b, () => {
    if (crowded(a, b)) return;
    const p = P(a, b);
    ell(p, T * 0.17, T * 0.085, '#0002');
    box(a - 0.03, b - 0.03, 0, 0.06, 0.06, 0.16, '#8d9093');
    const bk = () =>
        back === 'n'
          ? box(a - 0.15, b - 0.17, 0.18, 0.3, 0.05, 0.34, c)
          : back === 's'
            ? box(a - 0.15, b + 0.12, 0.18, 0.3, 0.05, 0.34, c)
            : back === 'w'
              ? box(a - 0.17, b - 0.15, 0.18, 0.05, 0.3, 0.34, c)
              : box(a + 0.12, b - 0.15, 0.18, 0.05, 0.3, 0.34, c),
      f = back === 'n' || back === 'w';
    if (f) bk();
    box(a - 0.15, b - 0.15, 0.16, 0.3, 0.3, 0.07, c);
    if (who != null) person(a, b, 0.1, who, 0, f);
    if (!f) bk();
  });
}
function oak(L, x, y, k, who, top) {
  add(L, x + 0.45, y + 0.22, () => {
    if (ahead(x + 0.45, y + 0.22, 1.05) && (actor.work || actor.out)) g.globalAlpha = 0.16;
    box(x + 0.02, y + 0.04, 0, 0.05, 0.36, 0.34, '#ffffff');
    box(x + 0.62, y + 0.06, 0, 0.24, 0.32, 0.3, '#6b6763');
    box(x + 0.88, y + 0.04, 0, 0.05, 0.36, 0.34, '#ffffff');
    box(x, y, 0.34, 0.95, 0.45, 0.05, '#e2bd8a');
    if (top) top();
    else {
      box(x + 0.42, y + 0.1, 0.39, 0.1, 0.08, 0.05, '#2a2a2a');
      box(x + 0.24, y + 0.1, 0.44, 0.46, 0.05, 0.27, '#262a2d');
      box(x + 0.3, y + 0.28, 0.39, 0.32, 0.08, 0.02, '#3a3a3a');
    }
  });
  chair(L, x + 0.45, y + 0.68, '#74787a', 's', who);
}
const bamboo = (x, y, z) => {
  box(x, y, z, 0.1, 0.1, 0.12, '#a9d5cf');
  const p = P(x + 0.05, y + 0.05, z + 0.3),
    u = T * 0.1;
  ell([p[0] - u * 0.6, p[1]], u * 0.7, u * 1.5, '#5e9e2c');
  ell([p[0] + u * 0.6, p[1] + u * 0.2], u * 0.7, u * 1.3, '#79b83c');
};
function fir(x, y, z, R, gr, balls) {
  const p = P(x, y, z),
    u = T * R;
  ell(P(x, y, 0), z ? 0 : u * 0.9, z ? 0 : u * 0.45, '#0002');
  for (let k = 0; k < 4; k++) {
    const w = u * (1 - k * 0.21),
      b = p[1] - u * (0.12 + k * 0.62);
    g.fillStyle = gr[Math.min(k, gr.length - 1)];
    g.beginPath();
    g.moveTo(p[0] - w, b);
    g.quadraticCurveTo(p[0], b + u * 0.22, p[0] + w, b);
    g.lineTo(p[0], b - u * 1.15);
    g.fill();
  }
  for (let k = 0; k < 14; k++) {
    const t = k / 14,
      w = u * (0.82 - t * 0.72) * Math.sin(k * 2.4);
    ell([p[0] + w, p[1] - u * (0.1 + t * 2.3)], u * 0.09, u * 0.09, balls[k % balls.length]);
  }
}
function xmas(x, y, z) {
  const p = P(x, y, z),
    u = T * 0.34;
  for (let k = 0; k < 3; k++) {
    const w = u * (1 - k * 0.25),
      b = p[1] - u * k * 0.75;
    g.fillStyle = ['#24563a', '#2e6b48', '#3a7f57'][k];
    g.beginPath();
    g.moveTo(p[0] - w, b);
    g.lineTo(p[0] + w, b);
    g.lineTo(p[0], b - u * 1.35);
    g.fill();
  }
  [
    [-0.5, 0.15],
    [0.4, 0.2],
    [-0.1, 0.7],
    [0.25, 1],
    [-0.2, 1.4],
    [0.05, 1.9],
  ].forEach(([a, b], k) => ell([p[0] + a * u, p[1] - b * u], u * 0.1, u * 0.1, k % 2 ? '#f2c14e' : '#d0313a'));
  box(x - 0.32, y + 0.02, z, 0.2, 0.16, 0.14, '#c9252f');
  box(x + 0.12, y + 0.04, z, 0.18, 0.14, 0.12, '#e8e2d4');
}
// rows of oak desks that fill a room of any size; n of them have someone working
function desks(L, q, n, seed) {
  let k = 0;
  for (const [x, y, w, d] of rects(q)) {
    const c = Math.max(1, Math.floor((w - 0.12) / 1.02)),
      m = Math.max(1, Math.floor((d + 0.02) / 1.05)),
      u = w / c,
      v = d / m;
    for (let b = 0; b < m; b++)
      for (let a = 0; a < c; a++) {
        const X = x + a * u + (u - 0.95) / 2,
          Y = y + b * v + Math.min(0.16, (v - 0.92) / 2);
        oak(L, X, Y, k, (k * 5 + seed) % 7 < n ? k + seed : null);
        if ((k + seed) % 4 === 1) add(L, X + 0.85, Y + 0.3, () => bamboo(X + 0.8, Y + 0.08, 0.39));
        k++;
      }
  }
}
function table(L, x, y, w, d, l, tan) {
  const tw = Math.min(tan ? 1.6 : 2, w - 0.7),
    td = Math.min(0.7, d - 0.72),
    a = x + (w - tw) / 2,
    b = y + (d - td) / 2,
    n = Math.max(2, Math.floor(tw / 0.5)),
    c = tan ? '#b5794a' : '#74787a';
  add(L, a + tw / 2, b + td / 2, () => {
    box(a + 0.2, b + td * 0.3, 0, tw - 0.4, td * 0.4, 0.32, tan ? '#3a2a22' : '#ffffff');
    const e = tan ? 0.16 : 0;
    prism(
      [
        [a + e, b],
        [a + tw - e, b],
        [a + tw, b + e],
        [a + tw, b + td - e],
        [a + tw - e, b + td],
        [a + e, b + td],
        [a, b + td - e],
        [a, b + e],
      ],
      0.32,
      0.06,
      tan ? '#6a4f41' : '#e2bd8a',
    );
    for (let k = 0; k < n; k++) {
      const p = a + 0.18 + (k * (tw - 0.2)) / n;
      poly([P(p, b + 0.08, 0.385), P(p + 0.18, b + 0.08, 0.385), P(p + 0.18, b + 0.22, 0.385), P(p, b + 0.22, 0.385)], '#f6f3ec');
    }
  });
  for (let k = 0; k < n; k++) {
    const p = a + ((k + 0.5) * tw) / n;
    chair(L, p, b - 0.17, c, 'n', k < l + 1 ? k + 1 : null);
    chair(L, p, b + td + 0.2, c, 's', k < l ? k + 4 : null);
  }
}
function office(L, x, y, w, d, l, i) {
  const a = x + w / 2 - 0.55,
    b = y + Math.min(0.62, d * 0.42);
  chair(L, a + 0.55, b - 0.2, '#2c2f31', 'n', i + l);
  add(L, a + 0.55, b + 0.24, () => {
    box(a + 0.03, b + 0.05, 0, 0.05, 0.38, 0.34, '#ffffff');
    box(a + 1.02, b + 0.05, 0, 0.05, 0.38, 0.34, '#ffffff');
    box(a, b, 0.34, 1.1, 0.46, 0.05, '#d6ab74');
    box(a + 0.72, b + 0.12, 0.39, 0.3, 0.05, 0.22, '#262a2d');
    box(a + 0.15, b + 0.16, 0.39, 0.24, 0.18, 0.02, '#f6f3ec');
  });
  if (d > 1.4)
    for (let k = 0; k < Math.min(2, l + 1); k++) chair(L, a + 0.3 + k * 0.5, b + 0.78, '#b5794a', 's', k < l - 1 ? k + 3 : null);
  add(L, x + 0.2, y + 0.25, () => box(x + 0.08, y + 0.1, 0, 0.24, 0.3, 0.62, '#fbfaf6'));
  if (w > 2.2) add(L, x + w - 0.25, y + 0.3, () => plant(x + w - 0.25, y + 0.3));
}
function kitchen(L, x, y, w, d, l) {
  const cw = w < 2 ? 0.48 : 1.3;
  add(L, x + 0.25, y + 0.25, () => box(x + 0.08, y + 0.08, 0, 0.32, 0.36, 0.95, '#ffffff'));
  add(L, x + 0.42 + cw / 2, y + 0.24, () => {
    box(x + 0.42, y + 0.08, 0, cw, 0.36, 0.42, '#fbf9f4');
    box(x + 0.42, y + 0.08, 0.42, cw, 0.36, 0.03, '#bfc2c4');
    box(x + 0.46, y + 0.14, 0.45, 0.17, 0.2, 0.16, '#b3272f');
    box(x + 0.68, y + 0.14, 0.45, 0.16, 0.2, 0.25, '#24282b');
  });
  const a = x + w / 2 - 0.5,
    b = y + d / 2;
  add(L, a + 0.5, b + 0.22, () => {
    box(a + 0.05, b + 0.08, 0, 0.05, 0.3, 0.34, '#ffffff');
    box(a + 0.9, b + 0.08, 0, 0.05, 0.3, 0.34, '#ffffff');
    box(a, b, 0.34, 1, 0.44, 0.05, '#e2bd8a');
    box(a + 0.35, b + 0.12, 0.39, 0.2, 0.15, 0.04, '#f6f3ec');
  });
  chair(L, a + 0.75, b - 0.18, '#2c2f31', 'n', l);
  chair(L, a + 0.35, b + 0.64, '#1d8a8f', 's', l > 1 ? 5 : null);
  if (w > 2) add(L, x + w - 0.3, y + 0.4, () => box(x + w - 0.5, y + 0.12, 0, 0.4, 0.4, 0.72, '#26292c'));
}
function lounge(L, x, y, w, d, l) {
  // the corner sofa between the slogan wall and the photo wall
  ['Together,', 'we create', 'the future'].forEach((t, n) =>
    add(L, x + 0.12, y + 0.75 + n * 0.005, () => {
      const p = P(x + 0.065, y + 0.93, 0.87 - n * 0.15);
      skewText(t, p, 0.158, -1, '#5b5c58');
      if (n === 2) {
        const q = (a, z) => P(x + 0.065, y + 0.93 - a, z);
        poly([q(0.33, 0.535), q(0.86, 0.535), q(0.86, 0.505), q(0.33, 0.505)], '#7dba28');
      }
    }),
  );
  for (let k = 0; k < 11; k++) {
    const a = x + 0.5 + ((k / 3) | 0) * 0.36,
      z = 0.6 + (k % 3) * 0.12;
    add(L, a + 0.1, y + 0.12, () => {
      box(a, y + 0.06, z, 0.22, 0.05, 0.07, k % 4 ? '#8d8f86' : '#7dba28');
      box(a + 0.13, y + 0.065, z, 0.09, 0.055, 0.075, '#eef0ec');
    });
  }
  const seat = (a, b, c, e) =>
    add(L, a + c / 2, b + e / 2, () => {
      box(a, b, 0, c, e, 0.09, '#57504b');
      box(a, b, 0.09, c, e, 0.15, '#74b22c');
    });
  for (let k = 0; k < 3; k++) {
    add(L, x + 0.66 + k * 0.42, y + 0.11, () => box(x + 0.45 + k * 0.42, y + 0.07, 0.09, 0.42, 0.1, 0.34, '#5f9a22'));
    seat(x + 0.45 + k * 0.42, y + 0.17, 0.41, 0.3);
  }
  for (let k = 0; k < 2; k++) {
    add(L, x + 0.12, y + 0.27 + k * 0.4, () => box(x + 0.07, y + 0.07 + k * 0.4, 0.09, 0.1, 0.4, 0.34, '#5f9a22'));
    seat(x + 0.17, y + 0.07 + k * 0.4, 0.3, 0.39);
  }
  for (let k = 0; k < Math.min(3, l + 1); k++)
    add(L, x + 1.45 - k * 0.44, y + 0.42, () => person(x + 1.45 - k * 0.44, y + 0.33, 0.16, k * 2 + 1, 0));
}
function extras6(L) {
  // Open ceiling rails, LED strips and a suspended ring over the corridor
  for(const [x,y,len] of [[2.9,3.1,3.25],[9.14,3.2,2.95],[5.1,1.15,1.6]]){
    add(L,x,y+len/2,()=>{
      box(x,y,1.39,.085,len,.064,'#20282e');
      box(x+.045,y+.06,1.37,.048,len-.12,.037,'#fffbea');
      for(const a of [.14,len-.14])box(x,y+a,1.45,.022,.022,.2,'#233039');
    });
  }
  add(L,6.7,2.42,()=>{
    const p=P(6.7,2.42,1.44);
    for(const [offset,c] of [[0,'#282c30'],[2,'#fffbea']]){
      g.beginPath();g.ellipse(p[0],p[1]+offset,T*.54,T*.27,0,0,Math.PI*2);
      g.strokeStyle=c;g.lineWidth=Math.max(1,T*.05);g.stroke();
    }
  });
  // coat rack beside the conference room door
  add(L, 9.46, 2.5, () => {
    const x = 9.36,
      y = 2.28;
    box(x, y, 0, 0.2, 0.48, 0.05, '#efe6d6');
    for (const a of [0, 0.44]) box(x + 0.08, y + a, 0.05, 0.04, 0.04, 0.78, '#1e1e1e');
    [0.08, 0.2, 0.3].forEach((a, k) => box(x + 0.05, y + a, 0.34, 0.1, 0.09, 0.42, ['#d8c3a5', '#c9a05f', '#d8c3a5'][k]));
    box(x, y, 0.83, 0.2, 0.48, 0.04, '#efe6d6');
  });
  // phone booth beside the wooden exit door
  add(L, 8.3, 6.8, () => {
    box(8.08, 6.63, 0, 0.45, 0.36, 0.98, '#f7f7f5');
    const q = (a, b, z, h, c) =>
      poly([P(8.08 + a, 6.99, z), P(8.08 + b, 6.99, z), P(8.08 + b, 6.99, h), P(8.08 + a, 6.99, h)], c);
    q(0.02, 0.43, 0.02, 0.96, '#1e1e1e');
    q(0.07, 0.38, 0.07, 0.9, '#7f9197');
  });
  add(L, 7.5, 6.9, () => {
    box(7.46, 6.66, 0, 0.05, 0.6, 1, '#b98d5f');
    poly([P(7.511, 6.98, 0.2), P(7.511, 6.9, 0.2), P(7.511, 6.9, 0.88), P(7.511, 6.98, 0.88)], '#f3ead2');
  });
  // pull-up frame in the restroom corridor
  add(L, 5.2, 7.36, () => {
    for (const a of [0, 0.46]) {
      box(4.98 + a, 7.3, 0, 0.04, 0.04, 1.05, '#26292b');
      box(4.98 + a, 7.16, 0, 0.04, 0.32, 0.04, '#26292b');
    }
    for (let k = 0; k < 5; k++) box(5.0, 7.31, 0.3 + k * 0.18, 0.46, 0.02, 0.025, '#26292b');
  });
  // water cooler and fire extinguisher on the short wall, printer cabinet, planter by the glass
  add(L, 9.66, 5.02, () => {
    box(9.56, 4.9, 0, 0.22, 0.22, 0.5, '#1e1e1e');
    box(9.58, 5.115, 0.12, 0.18, 0.012, 0.05, '#5aa7e0');
    box(9.6, 4.93, 0.5, 0.15, 0.15, 0.2, '#3f73c4');
  });
  add(L, 10.5, 5.05, () => box(10.82, 5.12, 0.22, 0.08, 0.06, 0.2, '#d0262c'));
  add(L, 9.68, 3.68, () => {
    box(9.56, 3.52, 0, 0.28, 0.24, 0.4, '#4a4a4a');
    box(9.58, 3.54, 0.4, 0.24, 0.2, 0.16, '#fbfbfb');
  });
  add(L, 8.9, 6.45, () => {
    box(8.82, 6.36, 0, 0.16, 0.16, 0.3, '#ffffff');
    const p = P(8.9, 6.44, 0.5),
      u = T * 0.16;
    ell([p[0] - u * 0.5, p[1]], u * 0.7, u, '#4f8a35');
    ell([p[0] + u * 0.5, p[1] - u * 0.3], u * 0.7, u, '#6aa745');
  });
  // glass lettering and the wreath on the Ijro Intizom doors
  add(L, 2.7, 4.6, () => skewText('MEETING ROOM', P(2.605, 4.95, 0.4), 0.1, -1, '#6d7672'));
  add(L, 2.75, 6.9, () => {
    const p = P(2.61, 6.75, 0.5);
    g.lineWidth = T * 0.05;
    for (const [c, o] of [
      ['#5b3a30', 0],
      ['#b5382f', 0.02],
    ]) {
      g.strokeStyle = c;
      g.setLineDash(o ? [T * 0.05, T * 0.09] : []);
      g.beginPath();
      g.ellipse(p[0], p[1], T * 0.075, T * 0.1, 0, 0, 7);
      g.stroke();
    }
    g.setLineDash([]);
  });
  // ring light over the entrance to the right wing
  add(L, 30, 30, () => {
    const p = P(8.75, 2.3, 1.6);
    g.lineWidth = T * 0.09;
    g.strokeStyle = '#1e1e1e';
    g.beginPath();
    g.ellipse(p[0], p[1] - T * 0.04, T * 0.44, T * 0.22, 0, 0, 7);
    g.stroke();
    g.lineWidth = T * 0.045;
    g.strokeStyle = '#ffffff';
    g.beginPath();
    g.ellipse(p[0], p[1], T * 0.44, T * 0.22, 0, 0, 7);
    g.stroke();
  });
}
const drawers = (a, b) => {
  box(a, b, 0, 0.42, 0.5, 0.42, '#fbfbf8');
  for (let j = 0; j < 3; j++) for (const k of [0.04, 0.28]) box(a + 0.42, b + k, 0.1 + j * 0.12, 0.012, 0.16, 0.025, '#55595c');
};
function furnish(L, q, r, i) {
  const [x, y, w, d] = q,
    l = r.l,
    t = r.t,
    look = FLOORS[S.floor].look[i];
  if (t === 'meet') return look === 'conf' ? conf(L, x, y, w, d, l) : table(L, x, y, w, d, l, false);
  if (t === 'office') return office(L, x, y, w, d, l, i);
  if (t === 'cafe') return kitchen(L, x, y, w, d, l);
  if (t === 'lounge') return lounge(L, x, y, w, d, l);
  if (look === 'xmas') {
    desks(L, [x + 1.2, y, w - 1.2, d], l * 3, i);
    add(L, x + 0.6, y + 0.55, () => {
      box(x + 0.2, y + 0.3, 0, 0.05, 0.45, 0.36, '#ffffff');
      box(x + 1.02, y + 0.3, 0, 0.05, 0.45, 0.36, '#ffffff');
      box(x + 0.15, y + 0.28, 0.36, 0.95, 0.5, 0.05, '#e2bd8a');
      fir(x + 0.62, y + 0.45, 0.41, 0.36, ['#2f4d3c', '#3c6350', '#557a66'], ['#c9252f', '#f2c14e', '#e8ecee']);
      box(x + 0.24, y + 0.5, 0.41, 0.2, 0.16, 0.13, '#c9252f');
      box(x + 0.78, y + 0.52, 0.41, 0.2, 0.16, 0.13, '#c9252f');
    });
    return add(L, x + 0.45, y + 1.35, () => {
      drawers(x + 0.25, y + 1.1);
      box(x + 0.29, y + 1.17, 0.42, 0.32, 0.34, 0.2, '#ffffff');
      box(x + 0.33, y + 1.21, 0.62, 0.22, 0.26, 0.04, '#55595c');
    });
  }
  if (look === 'blue') {
    desks(L, [x + 0.55, y, w - 0.55, d], l * 2 + 1, i);
    add(L, x + 0.3, y + 0.55, () => {
      drawers(x + 0.1, y + 0.3);
      fir(x + 0.31, y + 0.55, 0.42, 0.34, ['#33503f', '#45695a', '#5f8576'], ['#2746a8', '#c9cdd0', '#1b2350']);
    });
    return add(L, x + w - 0.15, y + d - 0.2, () => plant(x + w - 0.18, y + d - 0.2));
  }
  if (look === 'books') {
    desks(L, [x + 1.05, y, w - 1.05, d], l * 2, i);
    return oak(L, x + 0.12, y + 0.05, i, null, () => {
      for (let k = 0; k < 6; k++) {
        box(
          x + 0.22 + (k % 3) * 0.22,
          y + 0.12,
          0.39 + ((k / 3) | 0) * 0.06,
          0.19,
          0.26,
          0.055,
          ['#f6f3ec', '#e9dfc9', '#f6f3ec', '#4a62c4', '#f6f3ec', '#efe6d6'][k],
        );
      }
    });
  }
  if (t === 'lab') {
    add(L, x + 0.3, y + 0.12, () => box(x + w * 0.2, y + 0.08, 0.4, w * 0.6, 0.05, 0.6, '#ffffff'));
    return desks(L, q, l * 2 + 1, i);
  }
  if (t === 'hall') {
    add(L, x + w / 2, y + 0.4, () => {
      box(x + 0.2, y + 0.12, 0, w - 0.4, 0.55, 0.16, '#1e1e1e');
      box(x + w * 0.25, y + 0.14, 0.4, w * 0.5, 0.05, 0.6, '#ffffff');
    });
    add(L, x + w / 2 + 0.2, y + 0.6, () => person(x + w / 2, y + 0.52, 0.16, 0, 0));
    for (const [a, b, c, e] of rects(q))
      for (let m = b === y ? 0.98 : 0.25, k = 0; m + 0.2 < e; m += 0.5)
        for (let n = 0.25; n + 0.15 < c; n += 0.42, k++) chair(L, a + n, b + m, '#7dba28', 's', (k * 3) % 8 < l * 2 ? k : null);
    return;
  }
  desks(L, q, t === 'rent' ? 3 + l : 1 + l * 2, i);
  if (t === 'rent' && w > 2.2) add(L, x + w - 0.2, y + d - 0.2, () => plant(x + w - 0.22, y + d - 0.22));
}
function conf(L, x, y, w, d, l) {
  add(L, x + 0.4, y + 0.13, () => {
    box(x + 0.1, y + 0.04, 0, 0.28, 0.16, 1.05, '#e7dcc8');
    box(x + 0.38, y + 0.04, 0, 0.3, 0.16, 1.05, '#c9a67c');
    for (let k = 0; k < 3; k++) box(x + 0.42, y + 0.19, 0.28 + k * 0.24, 0.22, 0.03, 0.14, ['#2f3f5a', '#7dba28', '#f3f0ea'][k]);
  });
  add(L, x + 0.2, y + 1.5, () => {
    box(x + 0.08, y + 1.2, 0, 0.18, 0.7, 0.26, '#c9a67c');
    box(x + 0.07, y + 1.25, 0.5, 0.03, 0.6, 0.36, '#1e1e1e');
  });
  table(L, x + 0.3, y - 0.02, w - 0.3, d - 0.25, l, true);
  for (let k = 0; k < 4; k++) chair(L, x + 0.5 + k * 0.5, y + d - 0.22, '#c48a5a', 's', null);
}
const rects = (q) => [q.slice(0, 4), ...(q[4] || [])];
const inRoom = (f, x, y) =>
  FLOORS[f].rooms.findIndex((q) => rects(q).some(([a, b, w, d]) => x >= a && x < a + w && y >= b && y < b + d));
const outline = (F) =>
  F.out || [
    [0, 0],
    [GW, 0],
    [GW, GD],
    [0, GD],
  ];
function inside(o, x, y) {
  let c = false;
  o.forEach((p, i) => {
    const q = o[(i + 1) % o.length];
    if (p[1] > y !== q[1] > y && x < ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]) + p[0]) c = !c;
  });
  return c;
}
// Stairs: each flight starts at a0 on this floor and runs toward the back. up:true climbs to the next floor, up:false goes down into an opening.
const FL = [
    { ax: 'x', a0: 6.9, c0: 0.25, up: true },
    { ax: 'x', a0: 6.9, c0: 1.05, up: false },
    { ax: 'y', a0: 9.85, c0: 4.85, up: true },
    { ax: 'y', a0: 9.85, c0: 5.5, up: false },
  ],
  RUN = 2.1,
  WD = 0.58,
  N8 = 9,
  RISE = 1.35;
const onStair = (f, t) => {
  const a = f.a0 - RUN * t,
    c = f.c0 + WD / 2;
  return [f.ax === 'x' ? a : c, f.ax === 'x' ? c : a, (f.up ? 1 : -1) * RISE * t];
};
const stepAt = (f, k) => {
  const u = RUN / N8,
    a = f.a0 - (k + 1) * u;
  return f.ax === 'x' ? [a, f.c0, u, WD] : [f.c0, a, WD, u];
};
const hole = (f) => (f.ax === 'x' ? [f.a0 - RUN, f.c0, RUN, WD] : [f.c0, f.a0 - RUN, WD, RUN]);
function clipHole(f) {
  const [x, y, w, d] = hole(f);
  g.beginPath();
  [P(x, y + d), P(x + w, y + d), P(x + w, y), P(x + w, y, 2), P(x, y, 2), P(x, y + d, 2)].forEach((p, i) =>
    i ? g.lineTo(...p) : g.moveTo(...p),
  );
  g.clip();
}
function openings() {
  for (const f of FL)
    if (!f.up) {
      const [x, y, w, d] = hole(f);
      g.save();
      g.beginPath();
      [P(x, y), P(x + w, y), P(x + w, y + d), P(x, y + d)].forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
      g.clip();
      g.fillStyle = '#16323b';
      g.fill();
      for (let k = N8 - 1; k >= 0; k--) {
        const [a, b, c, e] = stepAt(f, k),
          z = (-(k + 1) * RISE) / N8;
        box(a, b, z - 1, c, e, 1, shade6('#c9d8d8', 1 - k * 0.075));
      }
      g.restore();
    }
  const tl = FLOORS[S.floor].tile;
  if (tl) {
    poly([P(4.65, 1.9), P(7.5, 1.9), P(7.5, 7.35), P(4.65, 7.35)], tl);
    g.strokeStyle = '#a3a6ad';
    g.lineWidth = 1;
    g.beginPath();
    for (let x = 4.65; x < 7.6; x += 0.57) {
      g.moveTo(...P(x, 1.9));
      g.lineTo(...P(x, 7.35));
    }
    for (let y = 1.9; y < 7.4; y += 1.09) {
      g.moveTo(...P(4.65, y));
      g.lineTo(...P(7.5, y));
    }
    g.stroke();
  } else poly([P(5.45, 2.85), P(6.75, 2.85), P(6.75, 5.05), P(5.45, 5.05)], '#f4f4f2');
}
const shade6 = (c, k) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(c.slice(i, i + 2), 16) * k)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
// printed circuit-board tracks on the lower half of the glass
const TRK = [
  [
    [0.12, 0.02],
    [0.12, 0.12],
    [0.24, 0.2],
    [0.24, 0.27],
  ],
  [
    [0.3, 0.02],
    [0.3, 0.08],
    [0.42, 0.15],
    [0.42, 0.24],
  ],
  [
    [0.55, 0.02],
    [0.55, 0.14],
    [0.66, 0.21],
  ],
  [
    [0.72, 0.02],
    [0.72, 0.07],
    [0.86, 0.15],
    [0.86, 0.26],
  ],
];
function circuit(X, Y, a, b) {
  const v = a < b,
    Q = v ? (u, z) => P(X + a, Y + b * (1 - u), z) : (u, z) => P(X + a * u, Y + b, z);
  g.strokeStyle = g.fillStyle = '#7f9186';
  g.lineWidth = T * 0.018;
  for (const t of TRK) {
    g.beginPath();
    t.forEach((p, i) => (i ? g.lineTo(...Q(...p)) : g.moveTo(...Q(...p))));
    g.stroke();
    const e = Q(...t[t.length - 1]);
    g.beginPath();
    g.arc(e[0], e[1], T * 0.03, 0, 7);
    g.fill();
  }
}
// frosted glass with two clear stripes and black frames, as on floor 6
function frost(X, Y, a, b) {
  for (const [z, h, c, o] of [
    [0, 0.32, '#d5ddd6', 0.8],
    [0.32, 0.06, '#9fb4b4', 0.4],
    [0.38, 0.06, '#d5ddd6', 0.8],
    [0.44, 0.06, '#9fb4b4', 0.4],
    [0.5, 0.2, '#d5ddd6', 0.8],
  ]) {
    g.globalAlpha = o * AL;
    box(X, Y, z, a, b, h, c);
  }
  g.globalAlpha = AL;
  if (T > 24 && AL > 0.95) circuit(X, Y, a, b);
  box(X, Y, 0.7, a, b, 0.05, S.floor===6?'#30373b':'#bfa588');
  if (a < b) box(X, Y, 0, a, 0.03, 0.7, '#2a2d2e');
  else box(X, Y, 0, 0.03, b, 0.7, '#2a2d2e');
}
// the logo stays flat, on white and inside its clear space, as the logobook requires
function sign() {
  const im = $('logo'),
    w = T * 2.5,
    h = (w * 145) / 400,
    p = P(10.9, 0.6, 1.75),
    y = p[1] - h - T * 0.35;
  g.fillStyle = '#575757';
  g.fillRect(p[0] - w * 0.3, y + h - 2, 2.5, T * 0.35);
  g.fillRect(p[0] + w * 0.3, y + h - 2, 2.5, T * 0.35);
  g.fillStyle = '#fff';
  g.beginPath();
  g.roundRect(p[0] - w / 2, y, w, h, T * 0.1);
  g.fill();
  if (im.complete && im.naturalWidth) g.drawImage(im, p[0] - w / 2, y, w, h);
}
function solidWall(v) {
  box(v.x, v.y, 0, v.w, v.d, v.h, v.c);
  if (v.lime) poly([P(v.x + v.w, v.y), P(v.x + v.w, v.y + v.d), P(v.x + v.w, v.y + v.d, v.h), P(v.x + v.w, v.y, v.h)], v.c);
  else if (v.c === '#b9cf1c')
    poly([P(v.x, v.y + v.d), P(v.x + v.w, v.y + v.d), P(v.x + v.w, v.y + v.d, v.h), P(v.x, v.y + v.d, v.h)], v.c);
}
const WALLS = {},
  DOORS = {};
function walls(f) {
  if (WALLS[f]) return WALLS[f];
  const F = FLOORS[f],
    O = F.out,
    out = [],
    doors = [],
    E = [];
  F.rooms.forEach((q, i) => {
    const e = [];
    for (const [a, b, c, h] of rects(q)) {
      const nx = Math.max(1, Math.round(c)),
        ny = Math.max(1, Math.round(h)),
        ux = c / nx,
        uy = h / ny;
      for (let k = 0; k < nx; k++)
        e.push(
          { s: 't', x: a + k * ux, y: b, w: ux, d: 0.06, mx: a + (k + 0.5) * ux, my: b - 0.1 },
          { s: 'b', x: a + k * ux, y: b + h - 0.06, w: ux, d: 0.06, mx: a + (k + 0.5) * ux, my: b + h + 0.1 },
        );
      for (let k = 0; k < ny; k++)
        e.push(
          { s: 'l', x: a, y: b + k * uy, w: 0.06, d: uy, mx: a - 0.1, my: b + (k + 0.5) * uy },
          { s: 'r', x: a + c - 0.06, y: b + k * uy, w: 0.06, d: uy, mx: a + c + 0.1, my: b + (k + 0.5) * uy },
        );
    }
    const mine = e.filter(
      (v) =>
        inside(O, v.mx, v.my) && (v.nb = inRoom(f, v.mx, v.my)) !== i && !(v.nb < 0 && v.mx > 4.65 && v.mx < 7.5 && v.w < v.d),
    );
    mine.forEach((v) => (v.i = i));
    const hall = mine.filter((v) => v.nb < 0 && !(v.mx > 4.65 && v.mx < 7.5)),
      dr = hall[1] || hall[0] || mine.find((v) => v.nb >= 0);
    if (dr && !F.open?.[i]) doors.push(dr);
    if (dr) (DOORS[f] ??= {})[i] = dr;
    E.push(
      ...mine,
      ...e
        .filter((v) => inside(O, v.mx, v.my) && inRoom(f, v.mx, v.my) < 0 && !mine.includes(v))
        .map((v) => ({ ...v, i, nb: -1 })),
    );
  });
  for (const v of E) {
    if (v.nb >= 0 && v.nb < v.i && F.rooms[v.nb])
      if (E.some((o) => o.i === v.nb && o.nb === v.i && Math.abs(o.mx - v.mx) < 0.8 && Math.abs(o.my - v.my) < 0.8)) continue;
    if (v.nb < 0 && F.open?.[v.i]?.includes(v.s)) continue;
    const cut = F.partial?.[v.i + '-' + v.nb];
    if (cut && v.mx < cut) continue;
    if (
      doors.some(
        (o) =>
          o === v || (o.w > o.d === v.w > v.d && Math.hypot(o.x + o.w / 2 - v.x - v.w / 2, o.y + o.d / 2 - v.y - v.d / 2) < 0.45),
      )
    )
      continue;
    const own = F.solid?.[v.i]?.[v.s],
      op = F.solid?.[v.nb]?.[{ b: 't', r: 'l' }[v.s]],
      c = own || op;
    if (!c) {
      out.push(v);
      continue;
    }
    const lime = v.s === 'l' || v.s === 'r';
    for (let k = 0; k < 4; k++)
      out.push({
        x: lime ? v.x : v.x + (k * v.w) / 4,
        y: lime ? v.y + (k * v.d) / 4 : v.y,
        w: lime ? v.w : v.w / 4,
        d: lime ? v.d / 4 : v.d,
        c: c[0],
        h: c[1] || 1.02,
        lime,
      });
  }
  return (WALLS[f] = out);
}
const bit = (a, b) => (a * 7 + b * 13 + a * b * 5) % 11;
function matrix(x, y, n, m, s, c, flip) {
  for (let a = 0; a < n; a++)
    for (let b = 0; b < m; b++) {
      if (a + b * 1.3 > n * 0.95 - bit(a, b) * 0.12) continue;
      const X = flip ? x - a * s - s : x + a * s,
        Y = y + b * s,
        k = bit(a, b);
      if (k === 3) continue;
      g.globalAlpha = k % 4 === 1 ? 0.3 : 0.16;
      if (k % 4 === 1) {
        g.strokeStyle = c;
        g.lineWidth = s * 0.12;
        g.strokeRect(X + s * 0.14, Y + s * 0.14, s * 0.66, s * 0.66);
      } else {
        g.fillStyle = c;
        g.fillRect(X + s * 0.06, Y + s * 0.06, s * 0.86, s * 0.86);
      }
    }
  g.globalAlpha = 1;
}
function rail(L, x, y, w, d) {
  const n = Math.ceil(Math.max(w, d));
  for (let k = 0; k < n; k++) {
    const a = x + (w > d ? (k * w) / n : 0),
      b = y + (d > w ? (k * d) / n : 0),
      c = w > d ? w / n : w,
      e = d > w ? d / n : d;
    add(L, a + c / 2, b + e / 2, () => {
      g.globalAlpha = 0.5;
      box(a, b, 0, c, e, 0.36, '#bfe6ea');
      g.globalAlpha = 1;
      box(a, b, 0.36, c, e, 0.05, '#7dba28');
    });
  }
}
function core(L) {
  const blk = (x, y, w, d, h, c) => {
    const n = Math.ceil(w),
      m = Math.ceil(d);
    for (let a = 0; a < n; a++)
      for (let b = 0; b < m; b++)
        add(L, x + ((a + 0.5) * w) / n, y + ((b + 0.5) * d) / m, () =>
          box(x + (a * w) / n, y + (b * d) / m, 0, w / n, d / m, h, c),
        );
  };
  for (const f of FL)
    if (f.up)
      for (let k = 0; k < N8; k++) {
        const [a, b, c, e] = stepAt(f, k),
          z = ((k + 1) * RISE) / N8;
        add(L, a + c / 2, b + e / 2, () => {
          if (ahead(a, b)) g.globalAlpha = 0.16;
          box(a, b, 0, c, e, z - 0.03, k % 2 ? '#b4c6c7' : '#bccdcd');
          box(a, b, z - 0.03, c, e, 0.03, '#f3f8f7');
          g.globalAlpha = 1;
        });
      }
  rail(L, 4.8, 1.66, 2.1, 0.05);
  rail(L, 6.1, 7.75, 0.05, 2.1);
  blk(6.2, 7.75, 0.3, 2.1, 0.3, '#dfe9e8');
  restrooms(L);
  lobbyWall(L);
  add(L, 5.07, 3.4, lobbyPanel);
  lifts.forEach((l) => (l.side < 0 ? add(L, 5.07, l.y + 0.55, () => drawLift(l)) : add(L, 7.08, l.y + 0.35, () => drawLiftR(l))));
}
// outline of Uzbekistan in steel, and the steel plaque, as in the lobby
const UZ = [
  [56, 45],
  [58.5, 45.5],
  [61, 44.3],
  [62, 43.5],
  [64.5, 43.6],
  [66, 42.9],
  [66, 41.9],
  [67.9, 41.2],
  [69.1, 41.4],
  [70.9, 42.2],
  [71.3, 41.2],
  [73.1, 40.8],
  [71.7, 40.1],
  [70.4, 40.3],
  [69.3, 40.7],
  [68.6, 40.1],
  [67.6, 39.5],
  [68.2, 38.8],
  [67.8, 37.2],
  [66.6, 37.4],
  [66.5, 38],
  [64.2, 38.9],
  [62.4, 40],
  [61.9, 41.1],
  [60.1, 41.4],
  [60, 42.2],
  [58.5, 42.6],
  [57, 41.3],
  [56, 41.3],
];
function lobbyPanel() {
  box(4.7, 2.85, 0, 0.75, 1.1, 1.5, '#bcb7a9');
  const q = (y, z) => P(5.45, y, z);
  poly(
    UZ.map(([a, b]) => q(3.9 - ((a - 56) / 17.2) * 0.62, 0.6 + ((b - 37.2) / 8.4) * 0.42)),
    '#6f7376',
  );
  poly([q(3.2, 0.72), q(2.93, 0.72), q(2.93, 1.16), q(3.2, 1.16)], '#83878a');
  poly([q(3.12, 0.72), q(3.05, 0.72), q(3.0, 1.16), q(3.07, 1.16)], '#c9cdd0');
}
// floor number and department plates on the ribbed wall opposite the lifts
function skewText(t, p, size, dir, c) {
  g.save();
  g.translate(p[0], p[1]);
  g.transform(1, dir * 0.5, 0, 1.05, 0, 0);
  g.font = `700 ${size * T}px Gilroy,Montserrat,sans-serif`;
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  g.fillStyle = c;
  g.fillText(t, 0, 0);
  g.restore();
}
function lobbyWall(L) {
  add(L, 5.4, 1.86, () => {
    const y = 1.82;
    box(4.72, y, 0, 1.3, 0.06, 1.12, '#d3d5d6');
    const q = (a, b, z, h, c) => poly([P(a, y + 0.06, z), P(b, y + 0.06, z), P(b, y + 0.06, h), P(a, y + 0.06, h)], c);
    for (let k = 0; k < 17; k++) if (k < 16) q(4.75 + k * 0.08, 4.77 + k * 0.08, 0, 1.12, '#aeb2b4');
    for (let k = 0; k < 6; k++) q(5.72, 5.96, 0.5 + k * 0.095, 0.58 + k * 0.095, '#55595c');
    skewText(String(S.floor), P(S.floor > 9 ? 5.22 : 5.36, y + 0.07, 0.6), S.floor > 9 ? 0.4 : 0.5, 1, '#1e1e1e');
  });
  if (S.floor === 6) {
    add(L, 5.0, 2.12, () => fir(4.98, 2.12, 0, 0.34, ['#5c7768', '#7b9486', '#a3b7ab'], ['#e8ecee', '#9aa3a8', '#7dba28']));
    add(L, 5.45, 2.2, () => {
      const p = P(5.42, 2.14),
        u = T * 0.13;
      ell(p, u * 1.1, u * 0.5, '#0002');
      g.fillStyle = '#8fa7ad';
      g.beginPath();
      g.moveTo(p[0] - u, p[1]);
      g.lineTo(p[0] + u, p[1]);
      g.lineTo(p[0], p[1] - u * 2.6);
      g.fill();
      ell([p[0], p[1] - u * 1.9], u * 0.55, u * 0.6, '#f3f0ea');
      g.fillStyle = '#cbb79c';
      g.beginPath();
      g.moveTo(p[0] - u * 0.6, p[1] - u * 2.2);
      g.lineTo(p[0] + u * 0.6, p[1] - u * 2.2);
      g.lineTo(p[0] + u * 0.3, p[1] - u * 3.5);
      g.fill();
    });
  }
}
// restrooms: men on the left, women on the right, cut low; wood doors, white counters and mirrors
function restrooms(L) {
  const f = () => {};
  for (const [x, sg] of [
    [4.75, 0],
    [6.09, 1],
  ]) {
    add(L, x + 0.65, 5.17, () => {
      box(x, 5.15, 0, 1.31, 0.05, 0.5, '#aab0b2');
      box(x + 0.12, 5.2, 0.36, 0.6, 0.02, 0.13, '#cfe3e8');
    });
    add(L, x + 0.42, 5.36, () => {
      box(x + 0.12, 5.22, 0.12, 0.62, 0.26, 0.1, '#b98d5f');
      box(x + 0.12, 5.22, 0.22, 0.62, 0.26, 0.04, '#ffffff');
      for (const k of [0.2, 0.5]) box(x + k, 5.28, 0.255, 0.16, 0.13, 0.008, '#cfd6d8');
    });
    for (let k = 0; k < 2; k++)
      add(L, x + 1.1, 5.4 + k * 0.42, () => {
        box(x + 0.9, 5.22 + k * 0.42, 0, 0.36, 0.03, 0.4, '#b98d5f');
        box(x + 1, 5.3 + k * 0.42, 0, 0.2, 0.22, 0.16, '#ffffff');
      });
    add(L, x + 0.02, 5.8, () => box(x, 5.2, 0, 0.04, 1.28, 0.42, '#aab0b2'));
    add(L, x + 0.65, 6.49, () => {
      box(x, 6.46, 0, 1.31, 0.05, 0.42, '#a3a9ac');
      box(x + 0.28, 6.47, 0, 0.38, 0.06, 0.72, '#c1925f');
      const q = (a, b, z, h, c) => poly([P(x + a, 6.531, z), P(x + b, 6.531, z), P(x + b, 6.531, h), P(x + a, 6.531, h)], c);
      q(0.38, 0.56, 0.05, 0.1, '#5a4a3a');
      q(0.42, 0.52, 0.46, 0.6, '#eceff0');
      const p = P(x + 0.47, 6.531, 0.56),
        u = T * 0.025;
      ell(p, u, u, '#1e1e1e');
      q(sg ? 0.445 : 0.455, sg ? 0.495 : 0.485, 0.48, 0.545, '#1e1e1e');
    });
  }
  add(L, 7.4, 5.8, () => box(7.38, 5.2, 0, 0.04, 1.3, 0.42, '#aab0b2'));
}
// lifts on the near side of the lobby: glass shafts, so the cab and the people in it can be seen
function drawLiftR(l) {
  const x = 6.75,
    X = 7.4,
    y = l.y,
    Y = l.y + 0.7,
    h = 1.2,
    z = (l.lv - S.floor) * 1.6;
  poly([P(x + 0.04, y + 0.04), P(X - 0.04, y + 0.04), P(X - 0.04, Y - 0.04), P(x + 0.04, Y - 0.04)], '#16323b');
  g.save();
  g.beginPath();
  [P(x, Y), P(X, Y), P(X, y), P(X, y, h), P(x, y, h), P(x, Y, h)].forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
  g.clip();
  const m = y + 0.35,
    s = 0.33 * l.door,
    D = (a, b) => poly([P(x + 0.02, a, 0), P(x + 0.02, b, 0), P(x + 0.02, b, h), P(x + 0.02, a, h)], '#8fa3a8');
  g.globalAlpha = 0.55;
  D(y + 0.02 - s, m - s);
  D(m + s, Y - 0.02 + s);
  g.globalAlpha = 1;
  if (Math.abs(z) < 1.35) {
    poly([P(x + 0.05, y + 0.05, z), P(X - 0.05, y + 0.05, z), P(X - 0.05, Y - 0.05, z), P(x + 0.05, Y - 0.05, z)], '#ffe3a6');
    walkers
      .filter((w) => w.lift === l && w.x >= x)
      .sort((a, b) => a.x + a.y - b.x - b.y)
      .forEach((w) => folk(w, w.x, w.y, z + 0.02));
    g.strokeStyle = '#b98a4e';
    g.lineWidth = T * 0.03;
    g.beginPath();
    [P(x + 0.05, Y - 0.05, z + 0.45), P(X - 0.05, Y - 0.05, z + 0.45), P(X - 0.05, y + 0.05, z + 0.45)].forEach((p, i) =>
      i ? g.lineTo(...p) : g.moveTo(...p),
    );
    g.stroke();
  }
  g.restore();
  g.globalAlpha = 0.2;
  poly([P(x, Y), P(X, Y), P(X, Y, h), P(x, Y, h)], '#6fb3bf');
  poly([P(X, y), P(X, Y), P(X, Y, h), P(X, y, h)], '#4f95a3');
  g.globalAlpha = 1;
  g.strokeStyle = '#6b7274';
  g.lineWidth = Math.max(1, T * 0.035);
  g.beginPath();
  for (const [a, b] of [
    [x, Y],
    [X, Y],
    [X, y],
  ]) {
    g.moveTo(...P(a, b));
    g.lineTo(...P(a, b, h));
  }
  g.moveTo(...P(x, Y));
  g.lineTo(...P(X, Y));
  g.lineTo(...P(X, y));
  g.stroke();
  box(x, y, h, X - x, 0.7, 0.24, '#bcb7a9');
  poly([P(X, y + 0.1, h + 0.03), P(X, Y - 0.1, h + 0.03), P(X, Y - 0.1, h + 0.21), P(X, y + 0.1, h + 0.21)], '#1e1e1e');
  plate(l, P(X, m, h + 0.12), T * 0.2);
}
function plate(l, p, fs) {
  const d = l.st === 'go' ? Math.sign(l.tg - l.lv) : 0;
  g.font = `700 ${fs}px Gilroy,Montserrat,sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = d ? '#a8dc5c' : '#ffffff';
  g.fillText((d > 0 ? '▲' : d < 0 ? '▼' : '') + Math.round(l.lv), p[0], p[1]);
}
function drawLift(l) {
  const X = 5.45,
    a = l.y + 0.14,
    b = l.y + 0.96,
    h = 1.12,
    q = (y0, y1, z0, z1, c) => poly([P(X, y0, z0), P(X, y1, z0), P(X, y1, z1), P(X, y0, z1)], c),
    z = (l.lv - S.floor) * 1.7;
  box(4.7, l.y, 0, 0.75, 1.1, 1.5, '#bcb7a9');
  for (let a = 0; a < 5; a++)
    for (let b = 0; b < 7; b++) {
      const k = bit(a, b + 2),
        x = 4.73 + a * 0.14,
        z = 0.46 + b * 0.14;
      if (k > 7) continue;
      poly(
        [P(x, 5.05, z), P(x + 0.12, 5.05, z), P(x + 0.12, 5.05, z + 0.12), P(x, 5.05, z + 0.12)],
        k % 3 ? '#7dba28' : '#d9d9d9',
      );
    }
  q(a - 0.05, b + 0.05, 0, h + 0.05, '#f3f8f7');
  g.save();
  g.beginPath();
  [P(X, a, 0), P(X, b, 0), P(X, b, h), P(X, a, h)].forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
  g.clip();
  q(a, b, 0, h, '#16323b');
  q(l.y + 0.53, l.y + 0.57, 0, h, '#2c505b');
  if (Math.abs(z) < 1.4) {
    q(a, b, z, z + h, '#ffe3a6');
    q(a, b, z + h - 0.12, z + h, '#fff6dc');
    q(a, b, z, z + 0.1, '#b98a4e');
    q(a, b, z + 0.45, z + 0.49, '#c9a05f');
    walkers.filter((w) => w.lift === l && w.x <= X).forEach((w) => folk(w, X - 0.02, w.y, z + 0.06));
  }
  const m = (a + b) / 2,
    s = (m - a) * l.door;
  g.globalAlpha = 0.6;
  q(a - s, m - s, 0, h, '#8fc3cd');
  q(m + s, b + s, 0, h, '#8fc3cd');
  g.globalAlpha = 1;
  q(m - s - 0.025, m - s, 0, h, '#45636c');
  q(m + s, m + s + 0.025, 0, h, '#45636c');
  g.restore();
  q(a + 0.1, b - 0.1, 1.2, 1.46, '#1e1e1e');
  plate(l, P(X, m, 1.33), T * 0.27);
}
