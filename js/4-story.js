const CH = [
    { n: 'Chapter 1: First resident', a: 0, b: 7, end: 'You helped seven founders with registration, data and reports.' },
    {
      n: 'Chapter 2: Growing up',
      a: 7,
      b: 14,
      end: 'You helped seven companies with code, staff, regions, money and foreign markets.',
    },
    {
      n: 'Chapter 3: Everyday questions',
      a: 14,
      b: 21,
      end: 'You helped with benefits, addresses, customs, ideas and a first internship.',
    },
    { n: 'Chapter 4: New rules', a: 21, b: 28, end: 'You know the new rules on export, contributions and startups.' },
    {n:'Chapter 5: Resident desk',a:28,b:36,end:'You traced applications, reviewed concerns and helped the team.'},
    {n:'Chapter 6: Community day',a:36,b:44,end:'You brought designers, teachers and regional teams together.'},
    {n:'Chapter 7: World markets',a:44,b:52,end:'You connected local firms and overseas service teams.'},
    {n:'Chapter 8: Inside the tower',a:52,b:59,end:'You kept the office running from budgets to building sites.'},
    {n:'Chapter 9: Future founders',a:59,b:65,end:'You connected researchers, founders and investors.'},
  ],
  chOf = (i) => CH.findIndex((c) => i < c.b);
const SF = 5,
  BONUS = 1500;
let tab = 'story',
  actor = null,
  hit = -1,
  ghostT = 0;
const roomOf = (c) => (typeof c.to === 'number' ? c.to : -1),
  floorOf = (c) => c.f || SF,
  cur = () => SIT[S.story.i].a[S.story.pick];
const live = () => /ask|go|sent|plan|check|result/.test(S.story.ph),
  home = () => S.story.at || SF,
  inTale = () => tab === 'story' && live() && S.floor === home();
const target = () => (S.story.ph !== 'ask' && live() && floorOf(cur()) === S.floor ? roomOf(cur()) : -1);
const freshStory = () => ({
  v: 4,
  i: 0,
  ph: 'ask',
  pick: null,
  trail: [],
  asked: [],
  miss: [],
  step: 0,
  line: 0,
  stars: [],
  done: [],
  ch: 0,
  at: SF,
});
const bestOf = () => SIT[S.story.i].a.findIndex((o) => o.st === 3),
  own = () => roomOf(cur()) < 0,
  choosing = () => S.story.ph === 'ask' || (S.story.ph === 'sent' && own()); // own advice failed: the player chooses again
const STEP = 3.4; // seconds for one step of the plan
// small portrait in the same style as the people on the floor
function face(k, m = 'talk') {
  const { h, c, s: sk, long } = lookOf(k),
    ln = (d, w = 1.8, q = '#1e1e1e') => `<path d="${d}" stroke="${q}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`,
    skin = m === 'angry' ? (sk === SK[0] ? '#ee9a80' : '#d47c5c') : sk;
  const eye = (x) =>
    m === 'happy'
      ? ln(`M${x - 2.6} 30.6q2.6-3.4 5.2 0`, 1.9)
      : `<g class="lid"><ellipse cx="${x}" cy="30" rx="1.9" ry="${m === 'angry' ? 1.6 : 2.1}" fill="#1e1e1e"/></g>`;
  const brow = {
    talk: 'M24 25.4q3-1.6 5.6-.4M34.4 25q2.6-1.2 5.6.4',
    happy: 'M23.6 25q3-2.4 6-.8M34.4 24.2q3-1.6 6 .8',
    angry: 'M23.4 24.2l6.4 3.2M40.6 24.2l-6.4 3.2',
    sad: 'M23.4 27.4l5.8-2.6M40.6 27.4l-5.8-2.6',
    unsure: 'M23.4 26.6h5.8M34.4 24.4q3-2.4 6-.4',
  }[m];
  const mouth = {
    talk: `<g class="rest">${ln('M28 35.8q4 2.4 8 0')}</g><ellipse class="tk" cx="32" cy="36.2" rx="3.1" ry="2.8" fill="#7a2f2f"/>`,
    happy: '<path d="M26.4 34.2h11.2q-.8 6.2-5.6 6.2t-5.6-6.2z" fill="#7a2f2f"/><path d="M27.3 34.2h9.4v1.7h-9.4z" fill="#fff"/>',
    angry:
      '<rect x="27" y="35" width="10" height="4.2" rx="1.6" fill="#fff" stroke="#1e1e1e" stroke-width="1.3"/><path d="M30.3 35v4.2M33.7 35v4.2M27 37.1h10" stroke="#1e1e1e" stroke-width=".8"/>',
    sad: ln('M27.6 38.4q4.4-4 8.8 0'),
    unsure: ln('M28 37.4q2-2 4 0t4.4-.8'),
  }[m];
  return `<svg class="face ${m}" viewBox="0 0 64 64" aria-hidden="true"><g class="hd">${long ? `<rect x="15" y="20" width="34" height="32" rx="14" fill="${h}"/>` : ''}</g><path d="M8 64c0-14 10-19 24-19s24 5 24 19z" fill="${c}"/><rect x="27" y="38" width="10" height="11" fill="${sk}"/><g class="hd"><circle cx="32" cy="28" r="14" fill="${skin}"/><path d="M17 27c0-13 7-17 15-17s15 4 15 17c-6-1-9-5-11-8-4 5-11 7-19 8z" fill="${h}"/>${m === 'happy' ? '<circle cx="23.4" cy="34" r="2.4" fill="#e8837a" opacity=".55"/><circle cx="40.6" cy="34" r="2.4" fill="#e8837a" opacity=".55"/>' : ''}${eye(27)}${eye(37)}${ln(brow, 2, h)}${mouth}${m === 'sad' ? '<path class="tear" d="M39.6 32.6q2.4 3.4 0 4.6-2.4-1.2 0-4.6z" fill="#58b7e6"/>' : ''}</g></svg>`;
}
const wordsOf = (t) =>
  ('“' + t + '”')
    .split(' ')
    .map((w, i) => `<span class="wd" style="animation-delay:${0.25 + i * 0.11}s">${w}</span>`)
    .join(' ');
const put = (e, h) => {
  if (e.dataset.h !== h) {
    e.dataset.h = h;
    e.innerHTML = h;
  }
};
// the portrait of the founder carries a badge with the feeling: happy, sad, angry or unsure
const MUG = {
  happy: '<path d="M7 9.4q1.2-1.5 2.4 0M14.6 9.4q1.2-1.5 2.4 0M6.8 13h10.4q-.7 4.6-5.2 4.6T6.8 13z"/>',
  sad: '<path d="M8.2 9.6v1M15.8 9.6v1M8 16.8q4-3.6 8 0"/>',
  angry: '<path d="M6.6 7.6l3.6 2M17.4 7.6l-3.6 2M8.6 11v.6M15.4 11v.6M8.2 16.4h7.6"/>',
  unsure: '<path d="M8.2 9.8v1M15.8 9.8v1M14 6.6q1.8-1.3 3.4 0M8.4 16.2q1.8-1.6 3.6 0t3.6-.4"/>',
};
const mug = (p, m) =>
  `<span class="mug ${m}">${p}${MUG[m] ? `<svg viewBox="0 0 24 24" role="img" aria-label="${m}"><circle cx="12" cy="12" r="11"/>${MUG[m]}</svg>` : ''}</span>`;
// who speaks now: the person, or the specialist of the division
function speaker() {
  const s = S.story,
    q = SIT[s.i],
    me = (m, t) => ({ f: mug(Park.portrait(q.h), m), n: q.n, b: q.b, t });
  if (s.ph === 'ask' && s.said != null) return me('talk', CLUE[s.i][s.said][1]);
  if (s.ph === 'ask' || s.ph === 'go') return me('talk', q.q);
  if (s.ph === 'result') return me('happy', feel().t);
  const c = cur(),
    f = floorOf(c),
    sp = (t) => ({ f: Crew.photo(f, c.to) || face(specOf(c.to), 'talk'), n: nameOf(f, c.to), b: who(Crew.who(f, c.to).name) + ' · ' + tl('Floor {0}', f), t });
  if (s.ph === 'check') return sp(s.miss.length ? CHK[s.i][4] : CHK[s.i][0]);
  if (s.ph === 'plan') {
    const k = Math.min(2, s.step),
      [a, b] = STEPS[s.i][k];
    return { ...sp(a), k, d: b };
  }
  return s.line ? (own() ? me('talk', q.q) : sp(REF[s.i + '.' + s.pick])) : me(feel().m, feel().t);
}
// the talking card on the stage
function sayCard() {
  const s = S.story,
    on = false, // the words are in the panel now, beside the answers (see storyPanel)
    e = $('say');
  e.hidden = !on;
  if (!on) {
    put(e, '');
    return;
  }
  const p = speaker();
  put(
    e,
    `${p.f}<div class="bub"><small><b>${p.n}</b>${p.b}</small><p>${p.d ? `<em>${tl('Step {0} of 3', p.k + 1)}</em>` : ''}${p.d ? p.t : wordsOf(p.t)}</p>${p.d ? `<span>${p.d}</span>` : ''}</div>`,
  );
}
const starRow = (n) => `<span class="stars" aria-label="${tl('{0} of 3 stars', n)}">${'★'.repeat(n)}<u>${'★'.repeat(3 - n)}</u></span>`;
const signed = (n, w) => (n ? `<span class="${n < 0 ? 'bad' : ''}">${n > 0 ? '+' : '−'}${Math.abs(n)} ${w}</span>` : '');
const place = (c) => (roomOf(c) < 0 ? tl('Your own advice, no division') : (c.guest ? tl('Guest meeting') + ' · ' : '') + tl('{0}, floor {1}', nameOf(floorOf(c), c.to), floorOf(c)));
const IC = {
  ok: '<path d="M4 10.5l4 4 8-9"/>',
  back: '<path d="M5 9h8a3 3 0 010 6H9M8 5.5L4.5 9 8 12.5"/>',
  x: '<path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/>',
  go: '<path d="M4 10h11M10.5 5l5 5-5 5"/>',
  doc: '<path d="M5 2.8h7l3.4 3.4v11H5zM12 2.8v3.6h3.4M7.6 10h5M7.6 13.2h5"/>',
  team: '<circle cx="7.4" cy="7" r="2.6"/><path d="M2.6 16c.3-3 2-4.4 4.8-4.4s4.5 1.4 4.8 4.4M12.4 4.7a2.5 2.5 0 010 4.7M14 11.8c2 .4 3.2 1.7 3.4 4.2"/>',
  link: '<path d="M8 4H4.5v11.5H16V12M11.5 4H16v4.5M16 4l-7 7"/>',
};
const ic = (k) => `<svg class="ic" viewBox="0 0 20 20" aria-hidden="true">${IC[k]}</svg>`;
function setTab(t) {
  tab = t;
  $('story').hidden = t !== 'story';
  $('build').hidden = t !== 'build';
  document.body.classList.toggle('tale', t === 'story');
  $('tstory').setAttribute('aria-selected', t === 'story' && !Day.on());
  $('tday').setAttribute('aria-selected', t === 'story' && Day.on());
  $('tbuild').setAttribute('aria-selected', t === 'build');
}
// the path of the case: every stop until the problem is solved
function pathList() {
  const s = S.story,
    q = SIT[s.i],
    rows = [['ok', q.short, tl('The question')]];
  s.trail.forEach((k) => {
    const c = q.a[k];
    rows.push(roomOf(c) < 0 ? ['x', c.t, tl('Did not work')] : ['back', nameOf(floorOf(c), c.to), tl('Floor {0}, sent us on', floorOf(c))]);
  });
  if (s.ph !== 'sent') {
    const c = cur();
    if (roomOf(c) < 0) rows.push(['now', c.t, tl('Trying your advice')]);
    else
      rows.push([
        s.ph === 'result' ? 'ok' : 'now',
        nameOf(floorOf(c), c.to),
        tl({ go: 'Floor {0}, on the way', plan: 'Floor {0}, step {1} of 3', check: 'Floor {0}, last check' }[s.ph] || 'Floor {0}, helped', floorOf(c), Math.min(3, s.step + 1)),
      ]);
  } else if (!own())
    rows.push(['nx', nameOf(floorOf(q.a[bestOf()]), q.a[bestOf()].to), tl('Floor {0}, next stop', floorOf(q.a[bestOf()]))]);
  rows.push([
    s.ph === 'result' ? 'ok' : 'todo',
    tl('Solved'),
    s.ph === 'result' ? q.a[bestOf()].h : tl('We stay together until this point'),
  ]);
  return `<ol class="path">${rows.map(([k, a, b]) => `<li class="${k}"><i>${/ok|x|back/.test(k) ? ic(k) : ''}</i><b>${a}</b><span>${b}</span></li>`).join('')}</ol>`;
}
const stepList = (q, n) =>
  `<ol class="plan">${STEPS[S.story.i].map(([a, b], k) => `<li class="${k < n ? 'was' : k === n ? 'now' : ''}"><i>${k < n ? ic('ok') : k + 1}</i><b>${a}</b><span>${b}</span></li>`).join('')}</ol>`;
// the law in simple words, with a button to the original text
function lawCards() {
  const s = S.story,
    q = SIT[s.i],
    l = LX[s.i];
  return (
    (l.length
      ? l
          .map(([k, pts, note]) => {
            const lex = /lex\.uz/.test(LAW[k][2]);
            return `<section class="law"><header>${ic('doc')}<div><small>${LAW[k][0]}</small><h3>${LAW[k][1]}</h3></div></header><dl>${pts.map(([p, t]) => `<div><dt>${pointName(k, p)}</dt><dd>${t}</dd></div>`).join('')}</dl>${note ? `<p class="warn">${note}</p>` : ''}<a href="${LAW[k][2]}" target="_blank" rel="noopener">${tl(lex ? 'Read the full text on lex.uz' : 'Open the source')}${ic('link')}</a></section>`;
          })
          .join('')
      : '') +
    `<section class="law duty"><header>${ic('team')}<div><small>${tl('IT-Park regulation (nizom)')}</small><h3>${tl('Why this division?')}</h3></div></header><p>${q.niz}</p></section>`
  );
}
const ORD = [
  [2, 1, 3],
  [1, 3, 2],
  [3, 2, 1],
  [2, 3, 1],
];
const answers = (q) =>
  q.a
    .map((o, i) => {
      const no = S.story.trail.includes(i);
      return `<button class="ans${no ? ' no' : ''}" data-ans="${i}" id="ans${i}"${no ? ' disabled' : ''}><i>${no ? ic('x') : 'ABC'[i]}</i><b>${o.t}</b><span>${no ? tl('You tried this') : place(o)}</span></button>`;
    })
    .join('');
function storyPanel() {
  const s = S.story,
    e = $('story');
  sayCard();
  setTab(tab);
  const show = (h) => put(e, h);
  if (Day.board()) return Day.panel();
  if (!live()) {
    const c = CH[s.ch],
      a = Array.from({ length: c.b - c.a }, (_, i) => s.stars[c.a + i] || 0),
      n = a.reduce((x, y) => x + y, 0),
      m = a.length * 3,
      nx = s.ch + 1 < CH.length ? s.ch + 1 : -1,
      end = s.ph === 'end';
    const list = `<div><h2>${tl('All chapters')}</h2>${CH.map((h, k) => {
      const st = Array.from({ length: h.b - h.a }, (_, i) => s.stars[h.a + i] || 0).reduce((x, y) => x + y, 0);
      return `<button class="chap" data-ch="${k}"><i>${s.done[k] ? ic('ok') : k + 1}</i><b>${h.n.split(': ')[1]}</b><span>${s.done[k] ? tl('{0} of {1} stars, play again', st, 3 * (h.b - h.a)) : st ? tl('{0} of {1} stars so far', st, 3 * (h.b - h.a)) : tl('{0} cases', h.b - h.a)}</span></button>`;
    }).join('')}</div>`;
    show(
      end
        ? `<div class="res win"><small>${c.n.split(': ')[1]}</small><h3>${tl('{0} complete', c.n.split(':')[0])}</h3><div class="sum">${n}<u>/${m}</u> ★</div><p>${c.end}</p></div><ul class="score">${a.map((x, i) => `<li><span>${SIT[c.a + i].n}<small>${SIT[c.a + i].short}</small></span>${starRow(x)}</li>`).join('')}</ul>${list}<div class="act">${nx >= 0 ? `<button class="go" data-ch="${nx}">${tl('Start chapter {0}: {1}', nx + 1, CH[nx].n.split(': ')[1])}</button><button class="txt" data-tab="build">${tl('Build the park first')}</button>` : `<button class="go" data-tab="build">${tl('Build the park')}</button>`}</div>`
        : `${list}<div class="act"><button class="go" data-story="back">${tl('Back to {0}', SIT[s.i].n)}</button></div>`,
    );
    return;
  }
  const q = SIT[s.i],
    c = s.pick == null ? null : q.a[s.pick],
    ch = CH[chOf(s.i)],
    away = S.floor !== home(),
    N = s.i - ch.a + 1,
    M = ch.b - ch.a,
    b = q.a[bestOf()],
    p = speaker();
  const head = Day.on() ? Day.head() : `<div class="top"><h2>${ch.n}</h2><button class="lnk" data-story="menu">${tl('Chapters')} · ${N}/${M}</button><div class="dots" aria-hidden="true">${SIT.slice(
    ch.a,
    ch.b,
  )
    .map((_, i) => `<i class="${i + ch.a < s.i ? 'd' : i + ch.a === s.i ? 'n' : ''}"></i>`)
    .join('')}</div></div>`;
  // who speaks: the card stays in the panel, next to the answers. In the steps and the quick check the panel already
  // shows the words, so the card only says who is speaking.
  const who = /plan|check/.test(s.ph)
    ? `<div class="who mini">${p.f}<div><b>${p.n}</b><span>${p.b}</span></div></div>`
    : `<div class="who">${p.f}<div><b>${p.n}</b><span>${p.b}</span></div><p class="say">“${p.t}”</p></div>`;
  let body = '';
  const back = away ? `<button class="txt" data-floor="${home()}">${tl('{0} is on floor {1}. Go there', q.n, home())}</button>` : '';
  if (s.ph === 'ask')
    body =
      back +
      Day.tip() +
      `<div><h2>${tl('Interview {0}', q.n)} · ${s.asked.length}/2</h2>${s.said != null ? `<p class="was">“${q.q}”</p>` : ''}<div class="clues">${CLUE[s.i].map(([a, b], k) => (s.asked.includes(k) ? `<p class="clue"><b>${a}</b> ${b}</p>` : `<button class="clue" data-clue="${k}">${a}</button>`)).join('')}</div></div><div><h2>${tl('Choose a next step')}</h2>${answers(q)}</div>` +
      (s.i === 0
        ? `<p class="note">${tl('Fictional cases based on IT-Park materials. This is not legal advice.')}</p>`
        : '');
  else if (s.ph === 'go')
    body = pathList() + `<div class="act"><button class="txt" data-story="skip">${tl('Skip the walk')}</button></div>`;
  else if (s.ph === 'sent')
    body = own()
      ? back +
        `<div class="res bad"><h3>${c.h}</h3><p>${c.r}</p><div class="fx">${signed(c.cr, tl('credits'))}${signed(c.rep, tl('reputation'))}</div></div><div><h2>${tl(s.trail.length > 1 ? 'One answer is left' : 'Let us try another way')}</h2>${answers(q)}</div>`
      : back +
        `<div class="next"><b class="flr">${floorOf(b)}<small>${tl('floor')}</small></b><div><small>${tl('Next stop')}</small><h3>${nameOf(floorOf(b), b.to)}</h3><p>${b.t}</p></div></div><div class="res mid"><h3>${c.h}</h3><p>${c.r}</p></div>` +
        pathList() +
        `<div class="act"><button class="go" data-story="refer">${tl('Go there with {0}', q.n)}${ic('go')}</button></div>`;
  else if (s.ph === 'plan')
    body =
      `<div><h2>${tl('{0} explains what to do', nameOf(floorOf(c), c.to))}</h2>${stepList(q, s.step)}</div>` +
      pathList() +
      `<div class="act"><button class="txt" data-story="skip">${tl('I understand, go on')}</button></div>`;
  else if (s.ph === 'check') {
    const K = CHK[s.i];
    body = `<div class="quiz"><small>${tl('Quick check before {0} goes', q.n)}</small><h3>${K[0]}</h3>${ORD[s.i % 4]
      .map((o, k) => {
        const no = s.miss.includes(o);
        return `<button class="ans${no ? ' no' : ''}" data-chk="${o}"${no ? ' disabled' : ''}><i>${no ? ic('x') : k + 1}</i><b>${K[o]}</b></button>`;
      })
      .join(
        '',
      )}${s.miss.length ? `<p class="hint" role="status"><b>${tl('Not quite.')}</b> ${K[4]}</p>` : ''}</div><div><h2>${tl('The three steps')}</h2>${stepList(q, 3)}</div>`;
  } else
    body = `<div class="res good" role="status">${starRow(s.now || s.stars[s.i])}<h3>${c.h}</h3><p>${c.r}</p><div class="fx">${signed(s.got[0], tl('credits'))}${signed(s.got[1], tl('reputation'))}${s.got[2] ? `<span>${tl('Quick check')} +${s.got[2]}</span>` : ''}${s.lv > 1 ? `<span>${tl('Level {0} division: +{1}%', s.lv, 25 * (s.lv - 1))}</span>` : ''}${Day.on() && s.min ? `<span>${tl('Steps: {0} min', s.min)}</span>` : ''}${s.opened ? `<span>${tl('{0} opened', nameOf(SF, roomOf(c)))}</span>` : ''}</div>${s.trail.length ? `<p class="tip">${tl('Fastest way next time:')} <b>${b.t}</b></p>` : ''}</div><div><h2>${tl('What we did')}</h2>${stepList(q, 3)}</div><div><h2>${tl('What the rules say')}</h2>${lawCards()}</div><div class="act nextActions">${Park.link(s.i)}<button class="go" data-story="next">${tl(Day.on() ? 'Back to the lobby' : s.i < ch.b - 1 ? 'Next person' : 'Finish the chapter')}${ic('go')}</button></div>`;
  show(head + who + body);
}
const toTop = () => {
  document.querySelector('aside').scrollTop = 0;
};
function set(ph) {
  const s = S.story;
  s.ph = ph;
  s.line = 0;
  s.t = 0;
  cam.off = false;
  cam.e = 0;
  ghostT = 0;
  if (!S.speed && ph === 'go') S.speed = 1;
}
const again = (w) => {
  if (w) Object.assign(w, { going: 0, work: 0, out: 0, rt: 0 });
};
function answer(i) {
  const s = S.story;
  if (!choosing() || s.trail.includes(i)) return;
  if (s.ph === 'ask') s.at = SF;
  s.pick = i;
  s.opened = '';
  s.said = null;
  cam.rep = '';
  set('go');
  again(actor);
  if (S.floor !== home()) goFloor(home());
  else after();
  toTop();
}
// the division could not help: go on together to the one that can
function refer() {
  const s = S.story;
  if (s.ph !== 'sent' || own()) return;
  s.pick = bestOf();
  set('go');
  again(actor);
  if (S.floor !== home()) goFloor(home());
  else after();
  toTop();
}
// the talk is over: a plan from the right division, or the next door from another one
function arrived() {
  const s = S.story,
    c = cur();
  if (s.ph !== 'go') return;
  if (roomOf(c) >= 0) s.at = floorOf(c);
  Day.pass(c.st === 3 ? 'right' : 'wrong');
  Sound.play(c.st === 3 ? 'right' : 'wrong');
  if (c.st === 3) {
    set('plan');
    s.step = 0;
  } else {
    S.cash = Math.max(0, S.cash + c.cr);
    S.rep = Math.max(0, S.rep + c.rep);
    s.trail.push(s.pick);
    set('sent');
    if (still.matches) s.line = 1;
    if (actor) actor.out = 1;
  }
  if (S.floor !== home()) goFloor(home());
  else after();
  toTop();
}
function toCheck() {
  const s = S.story;
  if (s.ph !== 'plan') return;
  set('check');
  s.miss = [];
  s.step = 3;
  after();
  toTop();
}
function check(o) {
  const s = S.story;
  if (s.ph !== 'check' || s.miss.includes(o)) return;
  if (o !== 1) {
    s.miss.push(o);
    Day.pass('miss');
    Sound.play('wrong');
    after();
    return;
  }
  cam.fl = still.matches ? 0 : 1;
  cam.txt = tl('Some time later');
  cam.sub = '';
  finish();
}
function ask(k) {
  const s = S.story;
  if (s.ph !== 'ask' || s.asked.includes(k)) return;
  s.asked.push(k);
  s.said = k;
  Day.pass('ask');
  after();
}
function goChapter(k) {
  release();
  const s = S.story;
  const c = CH[k];
  let i = c.a;
  if (!s.done[k]) while (i < c.b - 1 && s.stars[i]) i++;
  Object.assign(s, {
    i,
    ch: k,
    ph: 'ask',
    pick: null,
    trail: [],
    asked: [],
    said: null,
    miss: [],
    step: 0,
    line: 0,
    at: SF,
    opened: '',
  });
  if (S.floor !== SF) goFloor(SF);
  else after();
  toTop();
}
function skip() {
  const s = S.story,
    w = actor;
  if (s.ph === 'plan') {
    toCheck();
    return;
  }
  if (s.ph !== 'go') return;
  if (w) {
    w.gone = true;
    walkers = walkers.filter((o) => o !== w);
    actor = null;
  }
  arrived();
}
function finish() {
  const s = S.story,
    c = cur(),
    k = roomOf(c),
    f = floorOf(c),
    m = s.trail.length ? 0.5 : 1;
  if (s.ph !== 'check') return;
  s.lv = Grow.level(f, k); // a stronger division pays more
  s.got = [Math.round(c.cr * m * (1 + 0.25 * Math.max(0, s.lv - 1))), Math.ceil(c.rep * m), s.miss.length ? 0 : 30];
  S.cash += s.got[0] + s.got[2];
  S.rep += s.got[1];
  s.now = Math.min(3, ...s.trail.map((i) => SIT[s.i].a[i].st));
  s.stars[s.i] = Math.max(s.stars[s.i] || 0, s.now);
  s.min = Day.pass('done');
  Day.solved(!s.trail.length);
  Sound.play('solved');
  Park.record(s.i);
  Park.badge();
  set('result');
  s.step = 3;
  if (actor) actor.out = 1;
  if (f === SF && !rooms(SF)[k]) {
    rooms(SF)[k] = { t: FLOORS[SF].fix[k], l: 1 };
    offers();
    s.opened = nameOf(SF, k);
  }
  cam.rep = '+' + s.got[1] + ' ' + tl('reputation');
  if (S.floor !== home()) goFloor(home());
  else after();
  toTop();
}
function nextStory() {
  const s = S.story;
  if (s.ph !== 'result') return;
  if (Day.on()) return Day.lobby();
  const end = CH.find((c) => c.b === s.i + 1);
  release();
  Object.assign(s, { pick: null, at: SF, opened: '', trail: [], asked: [], said: null, miss: [], step: 0 });
  if (end) {
    s.ch = CH.indexOf(end);
    if (!s.done[s.ch]) {
      S.cash += BONUS;
      s.done[s.ch] = 1;
    }
    s.ph = 'end';
  } else {
    s.i++;
    s.ph = 'ask';
  }
  if (S.floor !== SF) goFloor(SF);
  else after();
  toTop();
}
// the person of the story, walking on the floor and riding the lifts
function release() {
  const w = actor;
  actor = null;
  if (!w || w.gone) return;
  w.story = false;
  if (w.back) {
    w.pts = w.back.slice();
    w.back = null;
  } else w.pts = [];
}
const NRM = { l: [-1, 0], r: [1, 0], t: [0, -1], b: [0, 1] };
function near(x, y) {
  let b = 0,
    m = 1e9;
  [0, 1, 2, 4, 5, 6].forEach((i) => {
    const d = Math.hypot(ND[i][0] - x, ND[i][1] - y);
    if (d < m) {
      m = d;
      b = i;
    }
  });
  return b;
}
function newActor(n, o) {
  actor = make(n);
  Object.assign(actor, { story: true, k: SIT[S.story.i].h * 6 + [1, 3, 5, 4, 2, 0, 3][SIT[S.story.i].h % 7] }, o);
}
function comeBy(l, from) {
  walkers = walkers.filter((w) => !(w.lift === l || (w.mode === 'enter' && w.for === l)));
  l.st = 'go';
  l.door = 0;
  l.lv = from;
  l.tg = S.floor;
  l.due = 0;
  l.dir = null;
}
const freeLift = () => lifts.find((l) => l.st === 'idle' && !l.due) || lifts[0];
// The floor pictures have stairs in front of some doors: people meet at the nearest clear spot instead.
function doorOf(f, k) {
  const v = DOORS[f][k],
    [x, y] = FLOORS[f].rooms[k];
  if (!v) return v;
  if (x === 9.15 && y === 7.3) return { ...v, s: 'l', mx: 9.05, my: 8.05, x: 9.15, y: 7.7, w: 0.06, d: 0.8, via: [[8.7, 6.95], [8.7, 7.75]] };
  if (f === 6) return { ...v, ...({ 5: { mx: 2.95 }, 9: { mx: 9.25, my: 3.02 }, 10: { mx: 9.05, my: 4.9 } }[k] || {}) };
  if (x === 0 && y === 7.3) return { ...v, mx: 2.95 };
  if (v.s === 'r' && v.my > 6.2) return { ...v, my: 6.15 };
  if (x === 0 && y === 2.8) return { ...v, my: 4.68 }; // not behind the lifts
  return v;
}
function wayIn(k) {
  const f = S.floor;
  walls(f);
  const v = doorOf(f, k),
    q = FLOORS[f].rooms[k],
    n = near(v ? v.mx : q[0], v ? v.my : q[1]),
    o = v ? [v.mx, v.my] : ND[n];
  let [dx, dy] = v ? NRM[v.s].map((a) => -a) : [q[0] + q[2] / 2 - o[0], q[1] + q[3] / 2 - o[1]];
  const m = Math.hypot(dx, dy) || 1;
  dx /= m;
  dy /= m;
  const back = !!v && 'rb'.includes(v.s),
    at = (d) => [o[0] + dx * d, o[1] + dy * d];
  return {
    n,
    o,
    v,
    k,
    inn: at(v ? -.4 : -.2),
    desk: at(.36), // the specialist comes to the door
    face: [(dx - dy) / 1.42, (dx + dy) / 1.42],
    in_: !!v,
    via: v?.via || [],
    back,
    out: at(v ? -.4 : -.42),
  };
}
function enterActor() {
  const s = S.story;
  if (s.ph === 'ask') {
    const l = freeLift();
    comeBy(l, S.floor - 2);
    newActor(l.n, { mode: 'ride', lift: l, x: l.in, y: l.yc, ty: l.yc });
    return;
  }
  const k = target();
  if (/sent|plan|check|result/.test(s.ph) && k >= 0) {
    const w = wayIn(k),
      pl = /plan|check/.test(s.ph);
    newActor(w.n, {
      mode: 'tale',
      pts: [],
      x: w.out[0],
      y: w.out[1],
      door: w,
      out: pl ? 0 : 1,
      work: pl ? 2 : 0,
      sy: w.back ? -1 : 1,
      sx: 0,
      back: [...[...w.via].reverse(), ND[w.n]],
    });
  } else newActor(s.ph === 'sent' ? 5 : 8, { mode: 'tale', pts: [], out: s.ph === 'go' ? 0 : 1, n: s.ph === 'sent' ? 5 : 8 });
}
function depart(w) {
  const c = cur(),
    k = roomOf(c),
    old = w.door,
    pre = old ? [old.o, ...[...old.via].reverse(), ND[old.n]] : [];
  w.going = 1;
  w.leave = 0;
  if (k < 0) {
    w.door = null;
    w.pts = [...pre, ...route(w.n, 5).map((n) => ND[n])];
    w.back = [ND[4]];
    w.dest = 5;
    return;
  }
  if (floorOf(c) !== S.floor) {
    w.call = freeLift();
    w.pts = [...pre, ...route(w.n, 8).map((n) => ND[n]), ND[8], [w.call.wait, w.call.yc]];
    w.leave = old ? w.pts.length - 2 : 0;
    w.going = 2;
    return;
  }
  const t = wayIn(k);
  w.pts = [...pre, ...route(w.n, t.n).map((i) => ND[i]), ...t.via, t.o, t.inn];
  w.back = [...[...t.via].reverse(), ND[t.n]];
  w.dest = t.n;
  w.door = t;
  w.dr = 0;
}
function changeFloor(f) {
  const li = lifts.indexOf(actor.lift),
    up = Math.sign(f - S.floor);
  S.story.at = f;
  S.floor = f;
  cam.fl = 1;
  cam.txt = tl('Floor {0}', f);
  cam.sub = nameOf(f, cur().to);
  size();
  makeWalkers();
  const l = lifts[li];
  comeBy(l, f - up * 1.5);
  newActor(l.n, { mode: 'ride', lift: l, x: l.in, y: l.yc, ty: l.yc });
  panel();
  hud();
  save();
}
function storyTick(dt, rt) {
  const s = S.story;
  if (!s || !live()) return;
  if (s.ph === 'go' && (still.matches || S.floor !== home())) {
    if ((ghostT += dt) > 0.8) arrived();
    return;
  }
  if (tab === 'story' && s.ph === 'sent' && !s.line && (s.t = (s.t || 0) + rt) > 3) {
    s.line = 1;
    panel();
    hud();
  }
  if (tab === 'story' && s.ph === 'plan' && S.speed && (s.t = (s.t || 0) + rt) > STEP) {
    s.t = 0;
    s.step++;
    if (s.step > 2) {
      toCheck();
      return;
    }
    panel();
    hud();
  }
  if (S.floor !== home() || still.matches) return;
  if (actor && !walkers.includes(actor)) actor = null;
  if (!actor) enterActor();
  if (s.ph !== 'go') return;
  const w = actor,
    f = floorOf(cur());
  if (w.leave && w.pts.length <= w.leave) {
    w.leave = 0;
    w.door = null;
  }
  if (w.mode === 'ride' && roomOf(cur()) >= 0 && f !== S.floor && w.lift.st === 'go' && w.going === 3) {
    if ((w.rt = (w.rt || 0) + dt) > 0.55) changeFloor(f);
    return;
  }
  if (w.mode !== 'tale' || w.pts.length) return;
  if (!w.going) {
    depart(w);
    return;
  }
  if (w.going === 2) {
    const l = w.call,
      d = Math.sign(f - S.floor);
    w.going = 3;
    w.mode = 'wait';
    w.for = l;
    w.dir = d;
    comeBy(l, S.floor - d * 1.2);
    l.dir = d;
    return;
  }
  w.n = w.dest;
  if (!w.work && !w.door) {
    cam.fl = 1;
    cam.txt = tl('Some time later');
    cam.sub = '';
  }
  if (!w.work && w.door) Sound.play('door');
  if ((w.work = (w.work || 0) + dt) > (w.door ? 2.6 : 0.9)) arrived();
}
// ---- CAMERA. Follows the person from the answer to the result; k is how far it has moved in, x y z where it looks.
const cam = { k: 0, x: 6, y: 3, z: 0, e: 0, fl: 0, txt: '', sub: '', off: false, rep: '' };
const scene = () => inTale() && S.story.ph !== 'ask' && !still.matches && !cam.off && !(choosing() && S.story.line);
function camera(dt) {
  const bT = T,
    bx = ox,
    by = oy,
    lobby = Day.look(),
    w = lobby ? null : actor,
    on = lobby ? true : scene();
  cam.e += dt;
  cam.fl = Math.max(0, cam.fl - dt / 0.95);
  cam.k = Math.max(0, Math.min(1, cam.k + (on ? dt / 0.9 : -dt / 0.7)));
  if (lobby) {
    const a = cam.k < 0.02 ? 1 : 1 - Math.exp(-dt * 5);
    for (const k of 'xyz') cam[k] += (lobby[k] - cam[k]) * a;
    cam.wide = 1;
  } else if (on) cam.wide = 0;
  if (on && w) {
    const l = w.lift,
      z = l ? Math.max(-0.7, Math.min(0.7, (l.lv - S.floor) * 1.6)) : 0,
      a = cam.k < 0.02 ? 1 : 1 - Math.exp(-dt * 5);
    cam.x += (w.x - cam.x) * a;
    cam.y += (w.y - cam.y) * a;
    cam.z += (z - cam.z) * a;
  }
  if (!cam.k) return () => {};
  const e = cam.k * cam.k * (3 - 2 * cam.k),
    wide = W > 560,
    pad = $('tower').offsetWidth + 10,
    near = w && (w.work || w.out) ? 1 : 0;
  cam.n = (cam.n || 0) + (near - (cam.n || 0)) * (1 - Math.exp(-dt * 3));
  const Z = cam.wide ? Math.max(bT, Math.min(74, (W - pad) * .098)) : Math.max(bT * 1.2, Math.min(92, H * .19) * (1 + cam.n * .14));
  const p0 = P(cam.x, cam.y, cam.z + 0.45),
    tx = pad + (W - pad) / 2 - (w && w.door?.back && wide ? cam.n * W * 0.1 : 0),
    ty = cam.wide ? H * 0.5 : S.story.ph !== 'go' && wide ? H * 0.42 : H * (wide ? 0.5 : 0.62);
  T = bT + (Z - bT) * e;
  const sx = p0[0] + (tx - p0[0]) * e,
    sy = p0[1] + (ty - p0[1]) * e;
  ox = sx - (cam.x - cam.y) * T;
  oy = sy - (cam.x + cam.y) * T * 0.5 + (cam.z + 0.45) * T * 1.1;
  return () => {
    T = bT;
    ox = bx;
    oy = by;
  };
}
// walls between the camera and the person turn to thin glass
let AL = 1;
function thin(v) {
  const w = actor,
    n =
      scene() &&
      w &&
      !w.lift &&
      (w.door || w.work) &&
      v.x + v.y + (v.w + v.d) / 2 > w.x + w.y - 0.15 &&
      Math.hypot(v.x + v.w / 2 - w.x, v.y + v.d / 2 - w.y) < 1.9
        ? 0.12
        : 1;
  return (v.al = (v.al ?? 1) + (n - (v.al ?? 1)) * 0.14);
}
// people and chairs that would stand in the picture step aside
const crowded = (x, y, R = 0.8) => {
  const w = actor,
    d = w?.door;
  return (
    scene() &&
    cam.k > 0.5 &&
    !!(w.work || w.out) &&
    (Math.hypot(x - w.x, y - w.y) < R || (!!d && Math.hypot(x - d.desk[0], y - d.desk[1]) < R * 0.8))
  );
};
const ahead = (x, y, R = 3.2) => {
  const w = actor;
  return scene() && w && !w.lift && w.door && x + y > w.x + w.y && Math.hypot(x - w.x, y - w.y) < R;
};
// the door of the division: frame, sliding leaf, and a name board on top
function doorway(L) {
  const w = actor,
    d = w?.door;
  if (!d?.v || !inTale() || S.story.ph === 'ask' || cam.k < 0.05) return;
  const { v } = d,
    al = v.w > v.d,
    cx = v.x + v.w / 2,
    cy = v.y + v.d / 2,
    far = Math.hypot(w.x - cx, w.y - cy);
  w.dr = (w.dr || 0) + ((far < 0.95 && S.story.ph === 'go' ? 1 : 0) - (w.dr || 0)) * 0.12;
  const a = 0.08,
    len = (al ? v.w : v.d) - a * 2,
    o = w.dr,
    bx = (s, l, z, h, c) => (al ? box(v.x + a + s, v.y, z, l, 0.06, h, c) : box(v.x, v.y + a + s, z, 0.06, l, h, c));
  add(L, cx, cy - 0.02, () => {
    g.globalAlpha = Math.min(1, cam.k * 1.5);
    bx(0, 0.05, 0, 1.12, '#1e1e1e');
    g.globalAlpha *= 0.55;
    const k = len * (1 - o * 0.86);
    if (k > 0.04) bx(0.05, Math.max(0.03, k - 0.1), 0, 1.06, '#a9d8dc');
    g.globalAlpha = Math.min(1, cam.k * 1.5);
    if (k > 0.12) bx(0.05 + Math.max(0.03, k - 0.1) - 0.03, 0.03, 0.35, 0.3, '#7dba28');
    bx(len - 0.05, 0.05, 0, 1.12, '#1e1e1e');
    bx(0, len, 1.12, 0.1, '#7dba28');
    g.globalAlpha = 1;
  });
  if ((S.story.ph === 'go' && (w.work || far < 2.2)) || (S.story.ph !== 'go' && d.in_)) {
    const q = d.desk;
    add(L, q[0], q[1], () =>
      hero(
        q[0],
        q[1],
        0,
        { h: HR[(d.k + 1) % 3], c: '#4b7a0f', s: SK[d.k % 2], long: d.k % 2 === 0 },
        {
          back: !d.back,
          sx: 0,
          talk: S.story.ph === 'go' ? w.work > 1.3 : /plan|check/.test(S.story.ph) || (S.story.ph === 'sent' && S.story.line),
        },
      ),
    );
  }
}
function board() {
  const w = actor,
    d = w?.door;
  if (!d || !inTale() || S.story.ph === 'ask' || cam.k < 0.3) return;
  const v = d.v || { x: d.o[0], y: d.o[1], w: 0, d: 0 },
    p = P(v.x + v.w / 2, v.y + v.d / 2, 1.3),
    t = nameOf(S.floor, d.k),
    u = Math.max(15, Math.min(W > 560 ? 32 : 19, T * 0.21)),
    a = Math.min(1, (cam.k - 0.3) * 2);
  g.globalAlpha = a;
  g.font = `700 ${u}px "Segoe UI",Arial,sans-serif`;
  const bw = g.measureText(t).width + u * 1.7,
    bh = u * 2,
    sd = v.s === 'r' ? P(v.x, v.y, 1.2) : v.s === 'b' ? P(v.x, v.y + v.d, 1.2) : null,
    x = Math.max(
      $('tower').offsetWidth + 16,
      Math.min(W - bw - 8, sd ? (v.s === 'r' ? sd[0] - u : sd[0] - bw + u) : p[0] - bw / 2),
    ),
    y = Math.max(8, (sd || p)[1] - bh - (sd ? u * 0.3 : 0));
  g.fillStyle = '#1e1e1e';
  g.beginPath();
  g.roundRect(x, y, bw, bh, u * 0.35);
  g.fill();
  g.fillStyle = '#7dba28';
  g.fillRect(x + u * 0.35, y + bh - u * 0.28, bw - u * 0.7, u * 0.14);
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(t, x + bw / 2, y + bh * 0.47);
  g.globalAlpha = 1;
}
function bubble(p, t, z, sh = 0) {
  g.font = `700 ${z}px "Segoe UI",Arial,sans-serif`;
  const bw = g.measureText(t).width + z * 1.5,
    bh = z * 2,
    x = Math.max(bw / 2 + $('tower').offsetWidth + 14, Math.min(W - bw / 2 - 8, p[0] - bw * sh)),
    y = Math.max(p[1] - bh * 0.8, Overview.under() + bh * 0.62);
  g.fillStyle = '#fff';
  g.strokeStyle = '#12302b59';
  g.lineWidth = 1.2;
  g.beginPath();
  g.roundRect(x - bw / 2, y - bh / 2, bw, bh, z * 0.5);
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(p[0] - z * 0.4, y + bh / 2 - 1);
  g.lineTo(p[0], y + bh / 2 + z * 0.55);
  g.lineTo(p[0] + z * 0.4, y + bh / 2 - 1);
  g.fill();
  g.stroke();
  g.fillStyle = '#fff';
  g.fillRect(p[0] - z * 0.4, y + bh / 2 - 3, z * 0.8, 3);
  g.fillStyle = '#1e1e1e';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(t, x, y + 1);
}
// one person drawn large: legs and arms move, the face shows the mood
function hero(x, y, z, l, o = {}) {
  const u = T * 0.2,
    t = performance.now() / 1000,
    m = o.mood,
    ph = o.ph || 0,
    mv = o.mv ? 1 : 0,
    q = P(x, y, z);
  let bx = q[0],
    by = q[1],
    R = (a, b, w, h, c, rd = 0.2) => {
      g.fillStyle = c;
      g.beginPath();
      g.roundRect(bx + a * u, by - b * u, w * u, h * u, rd * u);
      g.fill();
    };
  const jump = m === 'happy' ? Math.abs(Math.sin(t * 5.2)) * 1.1 : mv ? Math.abs(Math.sin(ph)) * 0.18 : 0;
  ell(q, u * (1.15 - jump * 0.25), u * (0.55 - jump * 0.12), '#0003');
  by -= jump * u;
  if (m === 'angry') bx += Math.sin(t * 38) * u * 0.09;
  const st = m === 'angry' ? Math.max(0, Math.sin(t * 11)) * 0.35 : 0,
    s1 = mv ? Math.max(0, Math.sin(ph)) * 0.42 : 0,
    s2 = mv ? Math.max(0, -Math.sin(ph)) * 0.42 : st,
    dn = m === 'sad' ? 0.18 : 0;
  R(-0.56, 1.45 + s1, 0.5, 1.45, '#22414c', 0.15);
  R(0.06, 1.45 + s2, 0.5, 1.45, '#22414c', 0.15);
  R(-0.62, 0.24 + s1, 0.6, 0.24, '#1e1e1e', 0.1);
  R(0.02, 0.24 + s2, 0.6, 0.24, '#1e1e1e', 0.1);
  const hy = 3.72 - dn * 1.4,
    hx = m === 'unsure' ? Math.sin(t * 2.4) * 0.13 : 0,
    fx = o.back ? 0 : (o.sx || 0) * 0.2;
  if (l.long && !o.back) R(-0.92 + hx, hy + 0.62, 1.84, 1.9, l.h, 0.7);
  const arm = (side, ax, ay) => {
      g.strokeStyle = shade(l.c, 0.86);
      g.lineWidth = u * 0.42;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(bx + side * 0.72 * u, by - (2.72 - dn) * u);
      g.lineTo(bx + ax * u, by - ay * u);
      g.stroke();
      g.lineCap = 'butt';
      ell([bx + ax * u, by - ay * u], u * 0.24, u * 0.24, l.s);
    },
    sw = mv ? Math.sin(ph) * 0.35 : 0;
  const arms = () => {
    if (m === 'happy') {
      const k = Math.sin(t * 10.4) * 0.15;
      arm(-1, -1.35, 4.1 + k);
      arm(1, 1.35, 4.1 - k);
    } else if (m === 'angry') {
      arm(-1, -1.25, 1.75 + Math.sin(t * 11) * 0.3);
      arm(1, 1.25, 1.75 - Math.sin(t * 11) * 0.3);
    } else if (m === 'unsure') {
      arm(-1, -0.98, 1.6);
      arm(1, 0.5, 3.02);
    } else if (m === 'sad') {
      arm(-1, -0.86, 1.3);
      arm(1, 0.86, 1.3);
    } else if (o.talk) {
      arm(-1, -0.95, 1.6);
      arm(1, 1.25, 2.5 + Math.sin(t * 7) * 0.3);
    } else {
      arm(-1, -0.98, 1.6 + sw);
      arm(1, 0.98, 1.6 - sw);
    }
  };
  if (m !== 'unsure') arms();
  R(-0.8, 3.05 - dn, 1.6, 1.85, l.c, 0.5);
  R(-0.22, 3.2 - dn, 0.44, 0.4, l.s, 0.1);
  ell([bx + hx * u, by - hy * u], u * 0.84, u * 0.9, m === 'angry' ? (l.s === SK[0] ? '#ee9a80' : '#d47c5c') : l.s);
  if (o.back) {
    R(-0.88 + hx, hy + 0.98, 1.76, l.long ? 2.1 : 1.5, l.h, 0.8);
  } else {
    g.fillStyle = l.h;
    g.beginPath();
    g.ellipse(bx + hx * u, by - (hy + 0.22) * u, u * 0.92, u * 0.82, 0, Math.PI, 0);
    g.quadraticCurveTo(bx + (hx + 0.5) * u, by - (hy + 0.2) * u, bx + (hx + 0.25 + fx) * u, by - (hy + 0.55) * u);
    g.quadraticCurveTo(bx + (hx - 0.2) * u, by - (hy + 0.15) * u, bx + (hx - 0.92) * u, by - (hy + 0.14) * u);
    g.fill();
    const X = (a) => bx + (hx + fx + a) * u,
      Y = (b) => by - (hy + b) * u,
      S1 = (c, w) => {
        g.strokeStyle = c;
        g.lineWidth = Math.max(1, u * w);
        g.lineCap = 'round';
      },
      eL = [X(-0.3), Y(-0.06)],
      eR = [X(0.3), Y(-0.06)];
    S1('#1e1e1e', 0.1);
    if (m === 'happy')
      for (const e of [eL, eR]) {
        g.beginPath();
        g.arc(e[0], e[1] + u * 0.06, u * 0.15, Math.PI, 0);
        g.stroke();
      }
    else for (const e of [eL, eR]) ell(e, u * 0.11, u * (t % 3.4 < 0.12 ? 0.02 : 0.13), '#1e1e1e');
    if (m && m !== 'happy') {
      S1(l.h, 0.12);
      const b = m === 'angry' ? [0.24, 0.1, 0.1, 0.24] : m === 'sad' ? [0.12, 0.26, 0.26, 0.12] : [0.2, 0.2, 0.34, 0.3];
      g.beginPath();
      g.moveTo(X(-0.48), Y(b[0]));
      g.lineTo(X(-0.16), Y(b[1]));
      g.moveTo(X(0.16), Y(b[2]));
      g.lineTo(X(0.48), Y(b[3]));
      g.stroke();
    }
    S1('#1e1e1e', 0.09);
    g.beginPath();
    if (m === 'happy') {
      g.fillStyle = '#7a2f2f';
      g.arc(X(0), Y(-0.36), u * 0.26, 0, Math.PI);
      g.fill();
    } else if (m === 'sad') {
      g.arc(X(0), Y(-0.62), u * 0.2, Math.PI * 1.15, -0.15 * Math.PI);
      g.stroke();
    } else if (m === 'angry') {
      g.moveTo(X(-0.22), Y(-0.5));
      g.lineTo(X(0.22), Y(-0.5));
      g.stroke();
    } else if (m === 'unsure') {
      g.moveTo(X(-0.2), Y(-0.5));
      g.quadraticCurveTo(X(0), Y(-0.36), X(0.2), Y(-0.5));
      g.stroke();
    } else if (o.talk) {
      ell([X(0), Y(-0.45)], u * 0.15, u * (0.05 + Math.abs(Math.sin(t * 13)) * 0.12), '#7a2f2f');
    } else {
      g.arc(X(0), Y(-0.32), u * 0.18, 0.15 * Math.PI, 0.85 * Math.PI);
      g.stroke();
    }
    g.lineCap = 'butt';
  }
  if (m === 'unsure') arms();
}
// signs of the mood around the head
function moodFx(w) {
  const m = feel().m,
    t = cam.e,
    p = P(w.x, w.y, 0.95),
    u = T * 0.2;
  if (m === 'happy') {
    const C = ['#7dba28', '#f2c14e', '#4a62c4', '#d9475a', '#ffffff'];
    for (let i = 0; i < 34; i++) {
      const k = (t * 0.55 + i * 0.137) % 1,
        a = i * 2.4,
        v = 2.2 + (i % 5) * 0.75;
      if (t < k / 0.55) continue;
      const X = p[0] + Math.cos(a) * u * v * Math.min(1, k * 2.4) * 1.5,
        Y = p[1] - u * 3 * Math.sin(Math.min(1, k * 1.5) * Math.PI * 0.5) + k * k * u * 8 + Math.sin(a) * u;
      g.save();
      g.globalAlpha = Math.min(1, (1 - k) * 2.5);
      g.translate(X, Y);
      g.rotate(a + t * 4);
      g.fillStyle = C[i % 5];
      g.fillRect(-u * 0.16, -u * 0.1, u * 0.32, u * 0.2);
      g.restore();
    }
  } else if (m === 'angry') {
    for (const d of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const k = (t * 1.1 + i / 3) % 1;
        g.globalAlpha = (1 - k) * 0.85;
        ell(
          [p[0] + d * u * (1.1 + k * 1.7), p[1] + u * 0.25 - k * u * 1.1],
          u * (0.2 + k * 0.42),
          u * (0.18 + k * 0.36),
          '#ffffff',
        );
        g.globalAlpha = 1;
      }
    g.strokeStyle = '#d9475a';
    g.lineWidth = u * 0.2;
    g.lineCap = 'round';
    const j = 1 + Math.sin(t * 12) * 0.12,
      X = p[0] + u * 0.95,
      Y = p[1] - u * 1.15;
    for (let i = 0; i < 4; i++) {
      g.save();
      g.translate(X, Y);
      g.rotate((i * Math.PI) / 2);
      g.scale(j, j);
      g.beginPath();
      g.arc(u * 0.52, u * 0.52, u * 0.36, Math.PI * 0.95, Math.PI * 1.55);
      g.stroke();
      g.restore();
    }
    g.lineCap = 'butt';
  } else if (m === 'sad') {
    const Y = p[1] - u * 1.75 + Math.sin(t * 2) * u * 0.12;
    g.strokeStyle = '#58a7d6';
    g.lineWidth = u * 0.1;
    for (let i = 0; i < 6; i++) {
      const k = (t * 1.3 + i * 0.37) % 1,
        X = p[0] + (i - 2.5) * u * 0.42;
      g.globalAlpha = 1 - k * 0.6;
      g.beginPath();
      g.moveTo(X, Y + u * 0.4 + k * u * 1.3);
      g.lineTo(X - u * 0.08, Y + u * 0.75 + k * u * 1.3);
      g.stroke();
    }
    g.globalAlpha = 1;
    for (const [a, b, r] of [
      [-0.85, 0.1, 0.55],
      [0, -0.22, 0.78],
      [0.85, 0.08, 0.6],
      [0.1, 0.2, 0.7],
    ])
      ell([p[0] + a * u, Y + b * u], u * r, u * r * 0.72, '#8b979c');
  } else
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.5 + i / 3) % 1;
      g.globalAlpha = Math.sin(k * Math.PI);
      g.font = `700 ${u * (1 + (i % 2) * 0.35)}px "Segoe UI",Arial,sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineWidth = u * 0.24;
      g.strokeStyle = '#fff';
      g.fillStyle = '#4a62c4';
      const X = p[0] + (i - 1) * u * 1.25,
        Y = p[1] - u * (0.5 + k * 1.6);
      g.strokeText('?', X, Y);
      g.fillText('?', X, Y);
      g.globalAlpha = 1;
    }
  if (cam.rep && t < 2.2) {
    const y = P(w.x, w.y)[1] + (W > 560 ? 6 : -8);
    g.globalAlpha = Math.min(1, (2.2 - t) * 2);
    g.font = `700 ${W > 560 ? 24 : 17}px "Segoe UI",Arial,sans-serif`;
    g.textAlign = 'center';
    g.lineWidth = 5;
    g.strokeStyle = '#fff';
    g.strokeText(cam.rep, p[0], y + 30);
    g.fillStyle = '#3f6d05';
    g.fillText(cam.rep, p[0], y + 30);
    g.globalAlpha = 1;
  }
}
function curtain() {
  if (!cam.fl) return;
  const a = cam.fl > 0.5 ? 1 : cam.fl * 2;
  g.globalAlpha = a * 0.94;
  g.fillStyle = '#1e1e1e';
  g.fillRect(0, 0, W, H);
  g.globalAlpha = a;
  const x = ($('tower').offsetWidth + W) / 2,
    z = Math.min(64, W * 0.09);
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `700 ${z}px "Segoe UI",Arial,sans-serif`;
  g.fillText(cam.txt, x, H * 0.45);
  if (cam.sub) {
    g.fillStyle = '#a5da57';
    g.font = `700 ${Math.max(16, z * 0.42)}px "Segoe UI",Arial,sans-serif`;
    g.fillText(cam.sub, x, H * 0.45 + z * 0.95);
  }
  g.globalAlpha = 1;
}
// three steps above the heads, ticked one by one
function pips(w, n) {
  const d = w.door;
  if (!d) return;
  const a = P((w.x + d.desk[0]) / 2, (w.y + d.desk[1]) / 2, 1.3),
    z = Math.max(12, Math.min(20, T * 0.15)),
    t = Math.min(1, (S.story.t || 0) / STEP);
  for (let k = 0; k < 3; k++) {
    const x = a[0] + (k - 1.7) * z * 3,
      y = Math.max(a[1] - z, Overview.under() + z * 1.5);
    if (k) {
      g.fillStyle = k <= n ? '#7dba28' : '#ffffff';
      g.fillRect(x - z * 2.1, y - z * 0.14, z * 1.2, z * 0.28);
    }
    g.fillStyle = '#1e1e1e';
    g.beginPath();
    g.arc(x, y, z * 1.14, 0, 7);
    g.fill();
    g.fillStyle = k < n ? '#7dba28' : '#ffffff';
    g.beginPath();
    g.arc(x, y, z * 0.96, 0, 7);
    g.fill();
    if (k === n) {
      g.strokeStyle = '#7dba28';
      g.lineWidth = z * 0.3;
      g.beginPath();
      g.arc(x, y, z * 0.82, -1.57, -1.57 + 6.28 * t);
      g.stroke();
    }
    if (k < n) {
      g.strokeStyle = '#1e1e1e';
      g.lineWidth = z * 0.26;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x - z * 0.42, y + z * 0.02);
      g.lineTo(x - z * 0.1, y + z * 0.36);
      g.lineTo(x + z * 0.46, y - z * 0.34);
      g.stroke();
      g.lineCap = 'butt';
    } else {
      g.fillStyle = '#1e1e1e';
      g.font = `700 ${z}px "Segoe UI",Arial,sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(k + 1, x, y + 1);
    }
  }
}
// everybody who walks: small figure from afar, full figure close up
function folk(w, x, y, z) {
  const on = w === actor;
  if (!on && T < 50) {
    person(x, y, z, w.k, Math.abs(Math.sin(w.ph)));
    return;
  }
  const l = on ? lookOf(SIT[S.story.i].h) : { h: HR[w.k % 3], c: SH[w.k % 6], s: SK[w.k % 2], long: w.k % 5 < 2 },
    res = on && /sent|result/.test(S.story.ph) && inTale(),
    sad = res && !(S.story.ph === 'sent' && S.story.line);
  hero(x, y, z, l, {
    ph: w.ph,
    mv: w.mv,
    sx: res ? 0 : w.sx,
    back: !res && w.sy < -0.2 && (w.mv || w.mode === 'wait' || (on && w.work && !w.out)),
    mood: sad && w.out && !w.mv ? feel().m : null,
    talk:
      (on && w.work > 0.15 && w.work < 1.3) ||
      (on && choosing() && (S.story.ph === 'ask' || S.story.line) && w.mode === 'tale' && !w.mv),
  });
}
function storyDraw(F, fs) {
  if (!inTale()) return;
  const s = S.story,
    q = SIT[s.i],
    pulse = 0.5 + 0.5 * Math.sin(performance.now() / 260);
  const mid = (k) => {
    const [x, y, w, d] = F.rooms[k];
    return P(x + w / 2, y + d / 2, 0.9);
  };
  const tag = (p, t, on) => {
    Overview.mark(p,t,on);
  };
  if (s.ph === 'ask' || (choosing() && s.line)) {
    const by = {};
    q.a.forEach((c, i) => {
      if (s.trail.includes(i)) return;
      const k = roomOf(c);
      if (k < 0 || floorOf(c) !== S.floor) return; // own advice has no place on the map
      (by[k] ??= []).push(i);
    });
    const z = Math.max(13, fs);
    for (const k in by)
      by[k].forEach((i, n) => {
        const p = mid(+k);
        tag([p[0] + n * z * 3, p[1]], 'ABC'[i], hit === i);
      });
  } else {
    const k = target();
    if (k >= 0 && s.ph === 'go' && !actor?.work && T < 50) tag(mid(k), 'ABC'[s.pick], true);
    if (actor?.pts?.length && s.ph === 'go') {
      g.strokeStyle = '#4b7a0f';
      g.lineWidth = Math.max(3, T * 0.09);
      g.lineCap = 'round';
      g.setLineDash([T * 0.05, T * 0.24]);
      g.lineDashOffset = still.matches ? 0 : -performance.now() / 40;
      g.beginPath();
      g.moveTo(...P(actor.x, actor.y, 0.03));
      actor.pts.forEach((p) => g.lineTo(...P(p[0], p[1], 0.03)));
      g.stroke();
      g.setLineDash([]);
      g.lineCap = 'butt';
    }
  }
  const w = actor;
  if (!w || w.mode === 'ride' || w.mode === 'leave' || Overview.hidden(w)) return;
  if (/sent|result/.test(s.ph)) {
    if (w.out && !w.mv && !(s.ph === 'sent' && s.line)) moodFx(w);
    if (w.out && !w.mv && s.ph === 'result' && cam.e > 2.4) Overview.label(P(w.x, w.y, -0.42), tl('Case closed'), true);
    return;
  }
  if (/plan|check/.test(s.ph)) {
    pips(w, s.step);
    return;
  }
  if (w.door && w.work && s.ph === 'go') {
    const z = Math.max(14, Math.min(20, T * 0.17));
    if (w.work < 1.3) bubble(P(w.x, w.y, 1.02), q.short, z, w.door.back ? 0.32 : 0);
    else {
      const d = w.door.desk;
      bubble(P(d[0], d[1], 1.02), tl(cur().st === 3 ? 'Yes, we can help you' : 'This is not ours, but I know who can help'), z);
    }
    return;
  }
  if (s.ph === 'go' && w.work) return;
  if (s.ph === 'go' && w.door && Math.hypot(w.x - w.door.o[0], w.y - w.door.o[1]) < 1.6) return;
  const name=s.ph==='go'&&w.going>1?tl('To floor {0}',floorOf(cur())):q.n;
  const point=P(w.x,w.y,.97);
  Overview.label([point[0],point[1]-12],name);
}
