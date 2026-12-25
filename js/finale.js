// ---- FINALE. The tower at night with the founders of this game in front of it, and a picture to share.
// Opens when every room is running, and with the button "Picture of my tower" after the first work day.
// Everything is drawn here, without picture files: a browser does not let a page save a picture made from local files.
const Finale = (() => {
  const dlg = document.createElement('dialog');
  dlg.id = 'finale';
  dlg.setAttribute('aria-labelledby', 'finTitle');
  document.body.append(dlg);
  const PW = 1200, PH = 675;
  let world = null, raf = 0;
  const lit = (f) => S.open.includes(f),
    solved = () => S.story.stars.filter(Boolean).length,
    rank = () => { const n = Grow.total(); return n > 14 ? tl('Legendary park') : n > 9 ? tl('Leading park') : n > 4 ? tl('Growing park') : tl('Good start'); };
  const facts = () => [
    [solved() + '/' + SIT.length, tl('different cases solved')],
    [Homes.all().length, tl('companies in the tower')],
    [Grow.total() + '/15', tl('floor stars')],
    [S.days?.n || 0, tl('work days')],
    [fmt(S.rep), tl('reputation')],
  ];
  const title = () => (S.won ? tl('The whole park is running') : tl('My tower in IT-Park Tycoon'));
  // the people in front: strong companies first, then new ones
  const cast = () => Homes.all().sort((a, b) => b.step - a.step || b.due - a.due).slice(0, 9).map((x) => x.i);

  // ---- the 3D picture
  function build() {
    const Q = THREE, engine = new Q.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }), scene = new Q.Scene(), cam = new Q.PerspectiveCamera(34, PW / PH, 0.1, 400);
    engine.setSize(PW, PH, false);
    engine.setPixelRatio(1);
    const arch = new Q.Group(); // the towers and the podium stand far behind the square
    let into = arch;
    const own = [], keep = (o) => (own.push(o), o);
    const mat = (c, more = {}) => keep(new Q.MeshStandardMaterial({ color: c, roughness: 0.8, ...more })),
      box = (w, h, d, x, y, z, m) => { const o = new Q.Mesh(keep(new Q.BoxGeometry(w, h, d)), m); o.position.set(x, y, z); into.add(o); return o; },
      paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = keep(new Q.CanvasTexture(c)); if ('colorSpace' in t) t.colorSpace = Q.SRGBColorSpace; t.anisotropy = 8; return t; };
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    // sky, stars, mountains and the city far away
    scene.background = paint(1024, 576, (c, w, h) => {
      const g1 = c.createLinearGradient(0, 0, 0, h);
      [[0, '#07131f'], [0.34, '#12324a'], [0.52, '#3a5c6e'], [0.63, '#c98a5b'], [0.68, '#e9b77c'], [1, '#e9b77c']].forEach(([a, k]) => g1.addColorStop(a, k));
      c.fillStyle = g1; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 220; i++) { c.fillStyle = `rgba(255,250,235,${0.15 + rnd() * 0.7})`; const s = rnd() < 0.08 ? 2 : 1; c.fillRect(rnd() * w, rnd() * h * 0.6, s, s); }
      for (let j = 0; j < 2; j++) {
        c.fillStyle = ['#27404f', '#152a35'][j]; c.beginPath(); c.moveTo(0, h);
        for (let i = 0; i <= 64; i++) c.lineTo((i * w) / 64, h * (0.635 + j * 0.03 - 0.045 * Math.abs(Math.sin(i * 0.21 + j * 2)) - 0.018 * Math.sin(i * 1.3 + j)));
        c.lineTo(w, h); c.fill();
      }
      for (let x = 0; x < w; ) { const bw = 10 + rnd() * 26, bh = 5 + rnd() * 26; c.fillStyle = '#0d1d26'; c.fillRect(x, h * 0.67 - bh, bw, bh + 200); c.fillStyle = '#ffd59188'; for (let k = 0; k < bw * bh * 0.012; k++) c.fillRect(x + 2 + rnd() * (bw - 4), h * 0.67 - bh + 2 + rnd() * bh, 1.6, 2.2); x += bw + 2; }
    });
    // one side of a tower: 20 storeys of windows. The floors of the player shine green.
    const side = (cols, mine) => paint(cols * 26, 20 * 26, (c, w, h) => {
      c.fillStyle = '#0d2230'; c.fillRect(0, 0, w, h);
      for (let f = 0; f < 20; f++) for (let i = 0; i < cols; i++) {
        const y = h - (f + 1) * 26, x = i * 26, on = mine && lit(f + 1), r = rnd();
        c.fillStyle = on ? (r < 0.86 ? ['#a4dd3f', '#b6e857', '#97d02f'][i % 3] : '#6fa02a') : r < 0.3 ? ['#ffd79a', '#ffe8bf', '#f6bf77'][Math.floor(rnd() * 3)] : r < 0.6 ? '#1d4256' : '#173546';
        c.fillRect(x + 3, y + 4, 20, 17);
        c.fillStyle = on ? '#dcf7a0' : '#ffffff12'; c.fillRect(x + 3, y + 4, 20, on ? 3 : 7);
      }
    });
    const tower = (x, z, mine) => {
      const front = side(16, mine), flank = side(11, mine), H = 26,
        glow = (t) => keep(new Q.MeshStandardMaterial({ color: 0x33383a, map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: mine ? 0.92 : 0.6, roughness: 1 })), a = glow(front), b = glow(flank), roof = mat('#2c3b42');
      const o = new Q.Mesh(keep(new Q.BoxGeometry(12, H, 8)), [b, b, roof, roof, a, a]);
      o.position.set(x, H / 2 + 3, z); into.add(o);
      const white = mat('#e8ecea', { emissive: '#5b6a6a', emissiveIntensity: 0.35 });
      box(13, 1.5, 9, x, H + 3.75, z, white);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { box(0.9, H + 6, 0.9, x + sx * 6.25, (H + 6) / 2 + 1, z + sz * 4.25, white); }
      for (const dx of [-0.8, 0.8]) box(0.38, H + 4.6, 0.5, x + dx, (H + 4.6) / 2 + 1, z + 4.25, white);
      return H + 3.75;
    };
    tower(11.5, -13, false);
    const top = tower(-4, -4, true);
    // the sign
    const sign = paint(1024, 128, (c, w, h) => { c.fillStyle = '#e8ecea'; c.fillRect(0, 0, w, h); c.fillStyle = '#6fae1f'; c.beginPath(); c.arc(300, 64, 42, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(300, 48, 11, 0, 7); c.fill(); c.lineWidth = 11; c.lineCap = 'round'; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(274, 52); c.quadraticCurveTo(300, 84, 326, 52); c.moveTo(300, 72); c.lineTo(300, 96); c.stroke(); c.fillStyle = '#16282a'; c.font = '700 92px "Segoe UI",Arial,sans-serif'; c.textBaseline = 'middle'; c.fillText('IT-PARK', 366, 69); });
    const plate = new Q.Mesh(keep(new Q.PlaneGeometry(12.6, 1.5)), keep(new Q.MeshBasicMaterial({ map: sign }))); plate.position.set(-4, top, 0.56); into.add(plate);
    // the podium with its columns, the steps and the square
    box(34, 3.6, 13, 2, 1.8, -5, mat('#33454c')); box(35, 0.5, 14, 2, 3.8, -5, mat('#dfe5e2', { emissive: '#55625f', emissiveIntensity: 0.4 }));
    const warm = keep(new Q.MeshBasicMaterial({ color: '#ffd793' }));
    for (let i = 0; i < 12; i++) { box(2.1, 2.7, 0.1, -13.2 + i * 2.75, 1.75, 1.56, warm); box(0.34, 3.6, 0.5, -14.6 + i * 2.75, 1.8, 1.8, mat('#e6eae7')); }
    for (let i = 0; i < 4; i++) box(15 - i, 0.16, 0.7, -4, 0.08 + i * 0.16, 4.4 - i * 0.7, mat('#a9b2af'));
    arch.position.set(-10.5, 0, -80);
    scene.add(arch);
    // the wet square shows the tower upside down
    const mirror = arch.clone(); mirror.scale.y = -1; scene.add(mirror);
    const ground = new Q.Mesh(keep(new Q.PlaneGeometry(320, 200)), mat('#ffffff', { roughness: 0.9, transparent: true, opacity: 0.84, map: (() => { const t = paint(512, 512, (c, w, h) => { c.fillStyle = '#47565c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 64; i++) { c.fillStyle = i % 3 ? '#50606688' : '#3b494f88'; c.fillRect((i % 8) * 64, Math.floor(i / 8) * 64, 62, 62); } }); t.wrapS = t.wrapT = Q.RepeatWrapping; t.repeat.set(40, 25); return t; })() }));
    ground.rotation.x = -Math.PI / 2; ground.position.z = -80; scene.add(ground);
    // trees in beds, lamps along the way to the tower
    into = scene;
    const leaf = [mat('#35603a'), mat('#2b5232'), mat('#477a3f')], bark = mat('#5a4332'), ball = keep(new Q.IcosahedronGeometry(1, 2)), bulb = keep(new Q.SphereGeometry(0.05, 6, 5)), globe = keep(new Q.SphereGeometry(0.2, 14, 10)), bed = mat('#3f6b2f'), rim = mat('#b9c2bd'), post = mat('#2a363a');
    for (const [x, z] of [[-9.6, -7], [6.8, -6], [-12, -17], [9, -16], [-15, -29], [11.5, -28], [-19, -43], [15, -42], [-24, -58], [19, -58], [16, -12], [22, -24]]) {
      box(2.5, 0.4, 2.1, x, 0.2, z, rim); box(2.3, 0.46, 1.9, x, 0.22, z, bed);
      box(0.2, 1.9, 0.2, x, 1.2, z, bark);
      for (let k = 0; k < 7; k++) { const o = new Q.Mesh(ball, leaf[k % 3]); o.position.set(x + (rnd() - 0.5) * 1.7, 2.5 + rnd() * 1.7, z + (rnd() - 0.5) * 1.3); o.scale.setScalar(0.62 + rnd() * 0.42); scene.add(o); }
      for (let k = 0; k < 16; k++) { const o = new Q.Mesh(bulb, warm), a = rnd() * 6.3; o.position.set(x + Math.cos(a) * 1.4, 1.9 + rnd() * 2.3, z + Math.abs(Math.sin(a)) * 1.4); scene.add(o); }
    }
    for (let k = 0; k < 7; k++) for (const sx of [-1, 1]) { const z = -10 - k * 9, x = -2 + sx * 5.2; box(0.09, 3, 0.09, x, 1.5, z, post); const o = new Q.Mesh(globe, warm); o.position.set(x, 3.1, z); scene.add(o); const h = o.clone(); h.position.y = -3.1; scene.add(h); }
    scene.add(new Q.HemisphereLight(0x9dbdd6, 0x6b604c, 1.0));
    const moon = new Q.DirectionalLight(0xbcd6ee, 0.9); moon.position.set(-10, 20, 14); scene.add(moon);
    const lamp = new Q.DirectionalLight(0xffdca8, 1.9); lamp.position.set(5, 5, 9); scene.add(lamp);
    // the founders
    const people = cast().map((i, k, a) => {
      const o = Crew.people().human(SIT[i].h, lookOf(SIT[i].h).long, 'case'), row = a.length > 5 ? k % 2 : 0;
      o.root.position.set(-1.55 + (k - (a.length - 1) / 2) * (a.length > 5 ? 0.5 : 0.8), 0, -row * 0.85); o.root.rotation.y = -(k - (a.length - 1) / 2) * 0.06; o.feel('happy'); scene.add(o.root);
      const s = new Q.Mesh(keep(new Q.CircleGeometry(0.34, 20)), keep(new Q.MeshBasicMaterial({ color: 0x0a1216, transparent: true, opacity: 0.45 }))); s.rotation.x = -Math.PI / 2; s.position.copy(o.root.position); s.position.y = 0.012; s.scale.set(1.2, 0.7, 1); scene.add(s);
      return o;
    });
    // fireworks for the real ending
    const sparks = [];
    if (S.won)
      for (let k = 0; k < 6; k++) {
        const n = 90, p = new Float32Array(n * 3), v = [];
        for (let i = 0; i < n; i++) { const a = rnd() * 6.283, b = Math.acos(2 * rnd() - 1), r = 0.75 + rnd() * 0.35; v.push(Math.sin(b) * Math.cos(a) * r, Math.cos(b) * r, Math.sin(b) * Math.sin(a) * r); }
        const g2 = keep(new Q.BufferGeometry()); g2.setAttribute('position', new Q.BufferAttribute(p, 3));
        const m = keep(new Q.PointsMaterial({ color: ['#c8f07a', '#ffd98a', '#ffffff'][k % 3], size: 0.5, transparent: true, depthWrite: false })), o = new Q.Points(g2, m);
        o.position.set([-29, 9, -20, 4, -34, 14][k], [24, 33, 34, 24, 33, 26][k], -90); scene.add(o); sparks.push({ o, p, v, m, at: k * 0.55 });
      }
    function draw(t) {
      const a = Math.sin(t * 0.16) * 0.055;
      cam.position.set(Math.sin(a) * 7, 1.62 + 0.06 * Math.sin(t * 0.2), 9.4); cam.lookAt(0, 2.52, 0);
      people.forEach((o, k) => Crew.people().gait(o, 1 / 30, false, false, (t * 0.35 + k * 0.37) % 2.2 < 0.75 ? 'cheer' : k % 3 ? '' : 'hands'));
      for (const s of sparks) {
        const q = ((t + 1.1 - s.at + 33) % 3.3) / 1.9, r = 5.5 * (1 - Math.exp(-q * 3));
        s.m.opacity = q > 1 ? 0 : Math.pow(1 - q, 0.7);
        for (let i = 0; i < s.v.length; i += 3) { s.p[i] = s.v[i] * r; s.p[i + 1] = s.v[i + 1] * r - q * q * 2.2; s.p[i + 2] = s.v[i + 2] * r; }
        s.o.geometry.attributes.position.needsUpdate = true;
      }
      engine.render(scene, cam);
    }
    for (let k = 0; k < 20; k++) people.forEach((o, i) => Crew.people().gait(o, 1 / 15, false, false, i % 3 ? 'cheer' : 'hands'));
    return { engine, draw, free() { own.forEach((o) => o.dispose?.()); engine.dispose(); engine.forceContextLoss?.(); } };
  }
  // without WebGL: a flat tower
  function flat(c) {
    const g1 = c.createLinearGradient(0, 0, 0, PH);
    [[0, '#07131f'], [0.6, '#1d455b'], [1, '#d49a66']].forEach(([a, k]) => g1.addColorStop(a, k));
    c.fillStyle = g1; c.fillRect(0, 0, PW, PH);
    for (let f = 1; f <= 20; f++) for (let i = 0; i < 12; i++) { c.fillStyle = lit(f) ? '#c8ee7c' : (i * 7 + f * 5) % 11 < 4 ? '#ffd79a' : '#1d4256'; c.fillRect(330 + i * 26, 600 - f * 25, 21, 19); }
  }
  // the finished picture with the words on it
  function picture(c, bare) {
    const g2 = c.getContext('2d');
    if (world) g2.drawImage(world.engine.domElement, 0, 0, PW, PH);
    else flat(g2);
    if (bare) return;
    const x = 742, w = 404, font = '"Segoe UI",Arial,sans-serif', list = facts();
    g2.save();
    g2.fillStyle = '#0b1f22d9'; g2.beginPath(); g2.roundRect(x, 54, w, 392, 18); g2.fill();
    g2.fillStyle = '#c3ea83'; g2.font = `600 21px ${font}`; g2.textBaseline = 'alphabetic'; g2.fillText('IT-Park Tycoon', x + 28, 96);
    g2.fillStyle = '#fff';
    let size = 33; g2.font = `700 ${size}px ${font}`;
    while (g2.measureText(rank()).width > w - 56 && size > 18) g2.font = `700 ${--size}px ${font}`;
    g2.fillText(rank(), x + 28, 138);
    list.forEach(([n, t], i) => {
      const y = 192 + i * 53;
      g2.fillStyle = '#ffffff1f'; g2.fillRect(x + 28, y - 34, w - 56, 1);
      g2.fillStyle = '#fff'; g2.font = `700 27px ${font}`; g2.fillText(String(n), x + 28, y);
      const nw = Math.max(96, g2.measureText(String(n)).width + 16);
      let z = 18; g2.font = `400 ${z}px ${font}`; while (g2.measureText(t).width > w - 56 - nw && z > 11) g2.font = `400 ${--z}px ${font}`;
      g2.fillStyle = '#c7d5d1'; g2.fillText(t, x + 28 + nw, y);
    });
    g2.restore();
  }
  function close() {
    cancelAnimationFrame(raf);
    world?.free();
    world = null;
    if (dlg.open) dlg.close();
  }
  function open() {
    close();
    try { world = typeof THREE === 'undefined' ? null : build(); } catch { world = null; }
    dlg.innerHTML = `<div class="finPic"><canvas width="${PW}" height="${PH}" role="img" aria-label="${tl('The tower at night with your founders in front of it')}"></canvas></div>
      <div class="finBody"><small>${tl('Day {0}', S.day)}</small><h2 id="finTitle">${title()}</h2><p>${S.won ? tl('You opened every room on five floors. The founders you helped came to say thank you.') : tl('Your floors shine green. The founders you helped stand in front.')}</p>
      <div class="finRank"><b>${rank()}</b>${tl('{0} of 15 floor stars', Grow.total())}</div>
      <dl>${facts().map(([n, t]) => `<div><dt>${t}</dt><dd>${n}</dd></div>`).join('')}</dl>
      <div class="finActs"><button class="go" data-finale="save">${tl('Save the picture')}</button>${navigator.canShare ? `<button class="soft" data-finale="share">${tl('Share')}</button>` : ''}<button class="txt" data-finale="close">${tl('Keep playing')}</button></div><p class="finNote" role="status"></p></div>`;
    if (!dlg.open) dlg.showModal();
    const c = dlg.querySelector('canvas'), t0 = performance.now();
    let last = 0;
    const step = (t) => {
      if (!dlg.open) return;
      if (t - last > 32) { last = t; world?.draw((t - t0) / 1000 + 2); picture(c, true); }
      if (world && !still.matches) raf = requestAnimationFrame(step);
    };
    step(performance.now() + 40);
  }
  function file() {
    const c = document.createElement('canvas');
    c.width = PW; c.height = PH;
    picture(c);
    return new Promise((ok) => c.toBlob((b) => ok(new File([b], 'IT-Park-Tycoon.png', { type: 'image/png' })), 'image/png'));
  }
  async function save(share) {
    const note = dlg.querySelector('.finNote');
    try {
      const f = await file();
      if (share && navigator.canShare?.({ files: [f] })) return void (await navigator.share({ files: [f], title: 'IT-Park Tycoon' }));
      const a = document.createElement('a');
      a.href = URL.createObjectURL(f);
      a.download = f.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 20000);
      note.textContent = tl('The picture is in your downloads.');
    } catch (e) {
      if (e?.name !== 'AbortError') note.textContent = tl('This browser could not save the picture. Take a screenshot instead.');
    }
  }
  dlg.addEventListener('close', () => { cancelAnimationFrame(raf); world?.free(); world = null; });
  document.addEventListener('click', (e) => {
    const k = e.target.closest('[data-finale]')?.dataset.finale;
    if (k === '1') open();
    else if (k === 'close') close();
    else if (k) save(k === 'share');
  });
  // the last room is open: a moment to see it, then the ending
  const soon = () => setTimeout(() => { if (S.won && !document.querySelector('dialog[open]')) { open(); Sound.play('solved'); } }, 1400);
  return { open, close, soon, file, facts };
})();
