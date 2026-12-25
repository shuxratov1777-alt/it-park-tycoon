// ---- CAREER RULES. Pure data and rules of the employee career, without the page.
// The same file runs in the browser (global `Work`) and in Node (server/), so a multiplayer server
// checks every action with exactly the rules the player sees. Do not use document, window or S here.
// Facts: units, floors and nizom files come from dutySources in js/missions.js and SOURCES.md.
// Positions, salaries, minutes, targets and all companies are invented for the game and marked so.
const Work = (() => {
  const VERSION = 1;
  // One row for each nizom in source-materials/nizom.rar, in the order of dutySources.
  // [file number in dutySources, floor, room (PLAN index), kind of unit from the heading of section 2,
  //  English name, Uzbek name, Russian name, deep task kind]
  // kind: b bo'lim (section), m boshqarma (department), c markaz (centre), x xizmat (service), o ofis (office), f filial (branch)
  // The Uzbek names are the official titles of the nizom files; English and Russian are translations to check.
  const UNITS = [
    [0, 5, 0, 'b', 'Resident Registration', 'Rezidentlarni ro‘yxatga olish bo‘limi', 'Отдел регистрации резидентов', 'reg'],
    [1, 5, 2, 'b', 'Resident Monitoring', 'Rezidentlarni monitoring qilish bo‘limi', 'Отдел мониторинга резидентов', 'monit'],
    [2, 5, 3, 'm', 'Resident Affairs', 'Rezidentlar bilan ishlash boshqarmasi', 'Управление по работе с резидентами'],
    [3, 5, 9, 'b', 'BPO Monitoring', 'BPO korxonalarini monitoring qilish bo‘limi', 'Отдел мониторинга BPO-компаний'],
    [4, 5, 8, 'x', 'Compliance and Legal Cooperation with Residents', 'Komplayens-nazorat va rezidentlar bilan huquqiy hamkorlik o‘rnatish xizmati', 'Служба комплаенс-контроля и правового взаимодействия с резидентами', 'coi'],
    [5, 6, 7, 'b', 'Legal', 'Yuridik bo‘lim', 'Юридический отдел'],
    [6, 6, 4, 'b', 'Control and Execution (Ijro Intizom)', 'Nazorat, ijro intizomi va ish yuritish bo‘limi', 'Отдел контроля, исполнительской дисциплины и делопроизводства'],
    [7, 5, 10, 'b', 'HR', 'HR va kadrlar bo‘limi', 'Отдел HR и кадров', 'recruit'],
    [8, 10, 7, 'b', 'Events', 'Tadbirlarni boshqarish bo‘limi', 'Отдел управления мероприятиями'],
    [9, 10, 5, 'b', 'Design', 'Dizayn tayyorlash bo‘limi', 'Отдел дизайна'],
    [10, 10, 4, 'b', 'PR and Marketing', 'PR va marketing bo‘limi', 'Отдел PR и маркетинга'],
    [11, 10, 2, 'b', 'International Relations', 'Xalqaro aloqalar bo‘limi', 'Отдел международных связей'],
    [12, 10, 11, 'b', 'Freelancers, Youth and Women in IT', 'IT sohasiga frilanserlar, yoshlar va ayollarni jalb qilish bo‘limi', 'Отдел привлечения фрилансеров, молодёжи и женщин в ИТ'],
    [13, 5, 9, 'c', 'Training Centre', 'O‘quv markazi', 'Учебный центр'],
    [14, 5, 4, 'f', 'Regional Branches', 'Hududiy filiallar', 'Региональные филиалы'],
    [15, 5, 4, 'b', 'Regional Infrastructure', 'Hududlarda infratuzilmani rivojlantirish bo‘limi', 'Отдел развития инфраструктуры в регионах'],
    [16, 6, 11, 'b', 'North America', 'Shimoliy Amerika bo‘limi', 'Отдел Северной Америки'],
    [17, 6, 12, 'b', 'Europe', 'Yevropa bo‘limi', 'Отдел Европы'],
    [18, 6, 11, 'b', 'Middle East and North Africa', 'Yaqin Sharq va Shimoliy Afrika bo‘limi', 'Отдел Ближнего Востока и Северной Африки'],
    [19, 6, 12, 'b', 'CIS and Türkiye', 'MDH va Turkiya davlatlari bo‘limi', 'Отдел СНГ и Турции'],
    [20, 6, 11, 'b', 'Asia', 'Osiyo davlatlari bo‘limi', 'Отдел стран Азии'],
    [21, 6, 12, 'b', 'Local IT Services and Esports', 'Mahalliy IT xizmatlarini kengaytirish va kibersportni rivojlantirish bo‘limi', 'Отдел расширения местных ИТ-услуг и развития киберспорта'],
    [22, 6, 14, 'm', 'IT Services Export', 'IT-xizmatlar eksportini rivojlantirish boshqarmasi', 'Управление развития экспорта ИТ-услуг'],
    [23, 6, 8, 'o', 'Prospective Projects Office', 'Istiqbolli loyihalar ofisi', 'Офис перспективных проектов'],
    [24, 6, 5, 'b', 'Accounting', 'Buxgalteriya', 'Бухгалтерия'],
    [25, 6, 5, 'b', 'Finance', 'Moliya bo‘limi', 'Финансовый отдел'],
    [26, 6, 5, 'b', 'Economy and Finance', 'Iqtisodiyot va moliya bo‘limi', 'Отдел экономики и финансов'],
    [27, 6, 8, 'x', 'Internal Audit', 'Ichki audit xizmati', 'Служба внутреннего аудита'],
    [28, 5, 9, 'm', 'Administration', 'Ishlar boshqarmasi', 'Управление делами'],
    [29, 5, 12, 'm', 'Infrastructure and Construction Projects', 'Infratuzilma va qurilish loyihalari bilan ishlash boshqarmasi', 'Управление по работе с проектами инфраструктуры и строительства'],
    [30, 5, 12, 'b', 'Infrastructure Development', 'Infrastrukturani rivojlantirish bo‘limi', 'Отдел развития инфраструктуры'],
    [31, 6, 9, 'b', 'Analytics and Research', 'Analitik va tadqiqotlar bo‘limi', 'Отдел аналитики и исследований', 'data'],
    [32, 11, 2, 'm', 'Analysis and Strategy', 'Tahlil va strategiya boshqarmasi', 'Управление анализа и стратегии', 'data'],
    [33, 11, 0, 'b', 'Investment Relations', 'Investitsiyalar bilan ishlash bo‘limi', 'Отдел по работе с инвестициями'],
    [34, 9, 6, 'b', 'Investment Attraction', 'Investitsiyalarni jalb qilish bo‘limi', 'Отдел привлечения инвестиций'],
    [35, 11, 8, 'm', 'Startups, Venture and Local IT Services', 'Startap, venchur va mahalliy IT xizmatlarini rivojlantirish boshqarmasi', 'Управление развития стартапов, венчура и местных ИТ-услуг'],
    [36, 11, 9, 'b', 'Startup Ecosystem', 'Startap ekotizimini rivojlantirish bo‘limi', 'Отдел развития стартап-экосистемы'],
  ].map(([src, floor, room, kind, en, uz, ru, deep]) => ({ id: 'u' + src, src, floor, room, kind, name: [en, uz, ru], deep: deep || 'triage' }));
  const unit = (id) => UNITS.find((u) => u.id === id);
  // The 37 short cases of js/dispatch.js, in their order, belong to these units (case 28 + j is SIT index).
  const CASE_UNIT = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36].map((k) => 'u' + k);

  // Positions when the nizom data (nizom/nizom-data.js) is not loaded: general titles, not checked.
  // With the data, every unit has the posts of its own staff sentence (useNizom below).
  // rank decides what a player may do; head is one per unit. Pay is in game credits, invented.
  const PAY = [2400, 4200, 5400, 6600, 9000];
  const POSITIONS = [
    { id: 'intern', rank: 0, name: ['Intern', 'Stajyor', 'Стажёр'], pay: 2400 },
    { id: 'spec', rank: 1, name: ['Specialist', 'Mutaxassis', 'Специалист'], pay: 4200 },
    { id: 'lead', rank: 2, name: ['Leading specialist', 'Yetakchi mutaxassis', 'Ведущий специалист'], pay: 5400 },
    { id: 'chief', rank: 3, name: ['Chief specialist', 'Bosh mutaxassis', 'Главный специалист'], pay: 6600 },
    { id: 'head', rank: 4, name: ['Head of unit', 'Rahbar', 'Руководитель'], pay: 9000, exclusive: true },
  ];
  const positionsOf = (dept) => unit(dept)?.pos || POSITIONS;
  const position = (id, dept) => positionsOf(dept).find((p) => p.id === id) || POSITIONS.find((p) => p.id === id); // old history keeps old titles
  const posOf = (st) => position(st.pos, st.dept);
  // The verified data of the regulations: official title, kind, staff posts. files[src] is the file of each unit.
  function useNizom(data, files) {
    let n = 0;
    for (const u of UNITS) {
      const d = data?.[files?.[u.src]];
      if (!d) continue;
      n++;
      u.nizom = d;
      u.kind = d.kind || u.kind;
      if (d.positions?.length) u.pos = d.positions.map((p, i) => ({ id: 'p' + i, rank: p.rank, name: [p.t, p.t, p.t], uz: p.t, count: p.n, pay: PAY[p.rank], exclusive: p.rank === 4 }));
    }
    return n;
  }
  // A saved position that the unit does not have (older save, or data added later) becomes the closest post.
  function fixPos(st) {
    const list = positionsOf(st.dept);
    if (list.some((p) => p.id === st.pos)) return false;
    const old = POSITIONS.find((p) => p.id === st.pos)?.rank ?? 1;
    const fit = list.filter((p) => p.rank <= old && !p.exclusive).sort((a, b) => b.rank - a.rank)[0] || list.filter((p) => !p.exclusive)[0] || list[0];
    st.pos = fit.id;
    return true;
  }
  // smallest rank for each action
  const CAN = { work: 0, request: 0, submit: 0, review: 4, assign: 4, approve: 4 }; // review, assign and approve are for multiplayer
  const can = (st, what) => !!st && (posOf(st)?.rank ?? -1) >= (CAN[what] ?? 99);

  // Minutes that each action takes on the game clock. Every number is shown next to its button.
  const COST = { open: 5, mark: 3, request: 10, write: 15, submit: 5, coffee: 10, water: 3, rest: 15, notify: 5, wait: 15, talk: 5, meet: 15, lunch: 40 };
  const DAY_START = 9 * 60, DAY_END = 18 * 60;
  const tired = (st) => st.needs.energy < 30;
  const cost = (st, k) => Math.round(COST[k] * (tired(st) && !/coffee|water|rest|lunch/.test(k) ? 1.25 : 1));
  const stamp = (c) => c.day * 1440 + c.min;
  const clock = (c) => String(Math.floor(c.min / 60)).padStart(2, '0') + ':' + String(c.min % 60).padStart(2, '0');

  // A small seeded random, so that a server and a browser build the same task from the same seed.
  function rnd(seed) {
    let s = seed >>> 0 || 1;
    return () => ((s = (s * 16807) % 2147483647) / 2147483647);
  }
  // Invented companies. Any likeness to a real company is accidental.
  const FIRMS = ['Kamalak Labs', 'Oqtosh Data', 'Navo Systems', 'Yulduz EdTech', 'Tumaris AI', 'Chinor Cloud', 'Lola Pay', 'Bulut Games', 'Ipak Logistics', 'Sharq Robotics', 'Zamin Agro IT', 'Afrosiyob Health'];
  const SECTORS = ['edtech', 'fintech', 'ai', 'games', 'logistics', 'health', 'agritech', 'cloud'];
  function firm(i, r) {
    return { id: 'f' + i, name: FIRMS[i % FIRMS.length], sector: SECTORS[Math.floor(r() * SECTORS.length)], staff: 4 + Math.floor(r() * 40), tin: String(300000000 + Math.floor(r() * 99999999)), status: 'applicant', trust: 50, log: [] };
  }

  // ---- tasks. Each kind has: make(st, seed) -> data, and check(st, task) -> {score, parts, notes}
  // reg: control of resident applications. Duties of Resident Registration (nizom 2.1, items 2, 6, 7) and the
  // procedure of Cabinet of Ministers Resolution No. 589 (lex.uz/docs/4422256), read 25 December 2026:
  //  p.10  defects are fixed within 5 working days; asking for documents the Regulation does not provide is not allowed
  //  p.12  the Directorate sends the application to the Expert Council within 3 working days
  //  p.14  refusal, among other grounds, when the defects are not fixed in time; the reason is stated
  // One game day is one working day. The companies, numbers and the mix of situations are invented.
  const TARGET = 3, FIX_DAYS = 5;
  const GAPS = ['monetisation model', 'volume of services', 'planned financial results'];
  function makeReg(st, seed, firms) {
    const r = rnd(seed), today = st.clock.day;
    // always a letter without a date; four of the other six situations
    const kinds = ['date', ...['ok', 'late', 'plan', 'tin', 'extra', 'expired'].sort(() => r() - 0.5).slice(0, 4)].sort(() => r() - 0.5);
    const apps = kinds.map((k) => {
      const f = firm(Object.keys(firms).length, r);
      firms[f.id] = f;
      const age = k === 'late' ? TARGET + 1 + Math.floor(r() * 3) : k === 'expired' ? FIX_DAYS + 2 + Math.floor(r() * 3) : Math.floor(r() * 3);
      const a = { firm: f.id, kind: k, sent: k === 'date' ? null : today - age, docs: { form: true, plan: true, charter: true }, tin2: k === 'tin' ? String(+f.tin + 7) : f.tin };
      if (k === 'plan') { a.docs.plan = false; a.gap = GAPS[Math.floor(r() * GAPS.length)]; }
      if (k === 'extra') a.extra = 'bank reference letter'; // not a document of the Regulation: must not be asked for
      if (k === 'expired') { a.docs.plan = false; a.gap = GAPS[Math.floor(r() * GAPS.length)]; a.asked = today - age + 1; }
      // the real date of the letter, given by Control and Execution when asked
      if (k === 'date') a.real = today - (r() < 0.5 ? TARGET + 2 : 1);
      f.log.push({ day: today, t: 'applied' });
      return a;
    });
    return { apps, marks: {}, late: {}, asked: {}, mails: {}, note: '' };
  }
  // what the right decision for each application is, once the facts are known
  const truth = (a) => ({ plan: 'doc', tin: 'fix', expired: 'refuse' })[a.kind] || 'send';
  const isLate = (a, today) => truth(a) === 'send' && today - (a.sent ?? a.real) > TARGET;
  function checkReg(st, t) {
    const d = t.data, today = st.clock.day, notes = [];
    let right = 0, n = 0;
    d.apps.forEach((a, i) => {
      n += 2;
      if (d.marks[i] === truth(a)) right++;
      else notes.push(['decision', i]);
      if (!!d.late[i] === isLate(a, today)) right++;
      else notes.push(['late', i]);
    });
    const need = d.apps.map((a, i) => (truth(a) !== 'send' ? i : -1)).filter((i) => i >= 0); // they must be told (p.10, p.14)
    const mails = need.filter((i) => d.mails[i] === truth(d.apps[i])).length;
    // a letter that asks for something the company does not owe (point 10) or says the wrong thing
    const wrong = d.apps.map((a, i) => (d.mails[i] && d.mails[i] !== truth(a) ? i : -1)).filter((i) => i >= 0);
    wrong.forEach((i) => notes.push([d.apps[i].kind === 'extra' ? 'nodoc' : 'badmail', i]));
    const dated = d.apps.findIndex((a) => a.kind === 'date');
    const asked = d.asked.u6 ? 1 : 0;
    if (!asked) notes.push(['ask', dated]);
    need.filter((i) => !d.mails[i]).forEach((i) => notes.push(['mail', i]));
    if ((d.note || '').trim().length < 40) notes.push(['note']);
    const parts = {
      accuracy: Math.round((50 * right) / n),
      teamwork: Math.round((20 * (mails + asked)) / (need.length + 1)),
      deadline: stamp(st.clock) <= stamp(t.due) ? 15 : 5,
      document: (d.note || '').trim().length >= 40 ? 15 : 5,
    };
    // the manager approves only when the decisions themselves are right, whatever the points
    const pass = right / n >= 0.8 && d.apps.every((a, i) => d.marks[i] === truth(a)) && asked === 1 && !wrong.length;
    return { score: Object.values(parts).reduce((a, b) => a + b, 0), parts, notes, pass };
  }

  // data: monthly indicators with three planted problems. Simulated data, no real statistics.
  const REGIONS = ['Tashkent city', 'Samarkand', 'Fergana', 'Namangan', 'Bukhara', 'Andijan', 'Khorezm'];
  function makeData(st, seed) {
    const r = rnd(seed);
    const rows = REGIONS.map((reg) => ({ reg, firms: 20 + Math.floor(r() * 400), exp: Math.round((0.4 + r() * 9) * 10) / 10, jobs: 100 + Math.floor(r() * 3000), prev: 0 }));
    rows[0].firms += 900; rows[0].exp = Math.round((rows[0].exp + 30) * 10) / 10;
    rows.forEach((x) => (x.prev = Math.round(x.exp * (0.7 + r() * 0.5) * 10) / 10));
    const order = [1, 2, 3, 4, 5, 6].sort(() => r() - 0.5);
    const miss = order[0], unit = order[1], dup = order[2];
    const real = rows[miss].exp;
    const shown = rows.map((x) => ({ ...x }));
    shown[miss].exp = null; // ask IT Services Export for it
    shown[unit].exp = Math.round(shown[unit].exp * 1000); // written in thousands of dollars by mistake
    shown.splice(dup + 1, 0, { ...shown[dup] }); // a row copied twice
    const total = Math.round(rows.reduce((s, x) => s + x.exp, 0) * 10) / 10;
    const prev = Math.round(rows.reduce((s, x) => s + x.prev, 0) * 10) / 10;
    const up = rows.filter((x) => x.exp > x.prev).length;
    // four statements, two of them true
    const lead = rows.reduce((a, b) => (b.exp > a.exp ? b : a)).reg;
    const claims = [
      [`Exports rose against the previous month in ${up} of 7 regions.`, true],
      [`${lead} has the largest exports.`, true],
      [`Exports fell in every region.`, up === 0],
      [`${REGIONS[6]} exports more than all other regions together.`, false],
    ].sort(() => r() - 0.5);
    return { rows: shown, real, miss, unit, dup: dup + 1, total, prev, claims, marks: {}, asked: {}, answer: null, picks: {}, note: '' };
  }
  function checkData(st, t) {
    const d = t.data, notes = [];
    let right = 0;
    const want = { [d.miss + (d.miss > d.dup - 1 ? 1 : 0)]: 'miss', [d.unit + (d.unit > d.dup - 1 ? 1 : 0)]: 'unit', [d.dup]: 'dup' };
    d.rows.forEach((_, i) => {
      const w = want[i] || 'ok', got = d.marks[i] || 'ok';
      if (w === got) right++;
      else notes.push(['row', i]);
    });
    const totalOk = d.answer != null && Math.abs(+d.answer - d.total) <= 0.5;
    if (!totalOk) notes.push(['total']);
    const picks = d.claims.filter((c, i) => !!d.picks[i] === c[1]).length;
    if (picks < 4) notes.push(['claims']);
    if (!d.asked.u22) notes.push(['ask']);
    if ((d.note || '').trim().length < 40) notes.push(['note']);
    const parts = {
      accuracy: Math.round((30 * right) / d.rows.length + (totalOk ? 12 : 0) + 2 * picks),
      teamwork: d.asked.u22 ? 20 : 0,
      deadline: stamp(st.clock) <= stamp(t.due) ? 15 : 5,
      document: (d.note || '').trim().length >= 40 ? 15 : 5,
    };
    const pass = right >= d.rows.length - 1 && totalOk && !!d.asked.u22;
    return { score: Math.min(100, Object.values(parts).reduce((a, b) => a + b, 0)), parts, notes, pass };
  }

  // triage: three incoming requests from the 65 cases; one is for this unit.
  function makeTriage(st, seed) {
    const r = rnd(seed), mine = CASE_UNIT.indexOf(st.dept);
    const others = CASE_UNIT.map((_, j) => j).filter((j) => j !== mine).sort(() => r() - 0.5).slice(0, 2);
    const list = [mine, ...others].filter((j) => j >= 0).sort(() => r() - 0.5).map((j) => ({ c: 28 + j, unit: CASE_UNIT[j] }));
    return { list, marks: {}, asked: {}, note: '' };
  }
  function checkTriage(st, t) {
    const d = t.data, notes = [];
    let right = 0;
    d.list.forEach((x, i) => {
      const want = x.unit === st.dept ? 'mine' : x.unit;
      if (d.marks[i] === want) right++;
      else notes.push(['route', i]);
    });
    if ((d.note || '').trim().length < 20) notes.push(['note']);
    const parts = {
      accuracy: Math.round((60 * right) / d.list.length),
      teamwork: 10,
      deadline: stamp(st.clock) <= stamp(t.due) ? 15 : 5,
      document: (d.note || '').trim().length >= 20 ? 15 : 5,
    };
    return { score: Object.values(parts).reduce((a, b) => a + b, 0), parts, notes, pass: right === d.list.length };
  }
  // notify: after an approved deadline note, tell each applicant the result.
  function makeNotify(st, from) {
    return { apps: from.data.apps.map((a) => ({ firm: a.firm, want: truth(a) })), sent: {}, note: 'x'.repeat(40) };
  }
  // enrol: the Expert Council has given its conclusions (p.12); register the new residents (p.19: within 3 working days
  // the register entry, the certificate, and notices to the tax committee, the customs committee and the bank), or refuse
  // with the ground of p.14. The conclusions are invented.
  const STEPS19 = ['register', 'certificate', 'tax', 'customs', 'bank'];
  const GROUNDS = ['list', 'outdated', 'defects', 'debts'];
  function makeEnrol(st, from, seed) {
    const r = rnd(seed), sent = from.data.apps.filter((a) => a.want === 'send');
    const no = sent.length > 1 ? Math.floor(r() * sent.length) : -1;
    return { apps: sent.map((a, i) => ({ firm: a.firm, ok: i !== no, ground: i === no ? (r() < 0.5 ? 'list' : 'outdated') : null })), marks: {}, steps: {}, grounds: {}, note: '' };
  }
  function checkEnrol(st, t) {
    const d = t.data, notes = [];
    let right = 0, n = 0;
    d.apps.forEach((a, i) => {
      n += 2;
      if (d.marks[i] === (a.ok ? 'grant' : 'refuse')) right++; else notes.push(['enrol', i]);
      const steps = d.steps[i] || {};
      const good = a.ok ? STEPS19.every((k) => steps[k]) : !STEPS19.some((k) => steps[k]) && d.grounds[i] === a.ground;
      if (good) right++; else notes.push([a.ok ? 'steps' : 'ground', i]);
    });
    if ((d.note || '').trim().length < 20) notes.push(['note']);
    const parts = { accuracy: Math.round((60 * right) / Math.max(1, n)), teamwork: 10, deadline: stamp(st.clock) <= stamp(t.due) ? 15 : 5, document: (d.note || '').trim().length >= 20 ? 15 : 5 };
    return { score: Object.values(parts).reduce((a, b) => a + b, 0), parts, notes, pass: right === n };
  }
  function checkNotify(st, t) {
    const d = t.data, notes = [];
    let right = 0;
    d.apps.forEach((a, i) => (d.sent[i] === a.want ? right++ : notes.push(['notice', i])));
    const parts = { accuracy: Math.round((60 * right) / d.apps.length), teamwork: 10, deadline: stamp(st.clock) <= stamp(t.due) ? 15 : 5, document: 15 };
    return { score: Object.values(parts).reduce((a, b) => a + b, 0), parts, notes, pass: right === d.apps.length };
  }
  // monit: monthly check of resident obligations. Resident Monitoring nizom 2.1, duties 1, 3, 4, 5, and Resolution 589
  // point 18 (contributions every month by the 20th of the next month; annual audit by 1 July) and point 21 (non-payment,
  // late or false reports and audits are grounds for losing the status). Which case needs a reminder and which needs
  // measures is a game interpretation of duty 5. Companies and sums are invented.
  const MONIT = ['ok', 'late', 'short', 'noreport', 'unpaid', 'noaudit'];
  function makeMonit(st, seed, firms) {
    const r = rnd(seed);
    const kinds = ['unclear', ...MONIT.slice().sort(() => r() - 0.5).slice(0, 4)].sort(() => r() - 0.5);
    const rows = kinds.map((k) => {
      const f = firm(Object.keys(firms).length, r);
      f.status = 'resident';
      firms[f.id] = f;
      const due = Math.round(20 + r() * 180) / 10; // million UZS, as the portal calculated it
      const row = { firm: f.id, kind: k, due, paid: due, day: 10 + Math.floor(r() * 10), report: true, audit: true };
      if (k === 'late') row.day = 21 + Math.floor(r() * 7);
      if (k === 'short') row.paid = Math.round(due * (0.4 + r() * 0.4) * 10) / 10;
      if (k === 'noreport') row.report = false;
      if (k === 'unpaid') { row.paid = 0; row.day = null; row.report = false; }
      if (k === 'noaudit') row.audit = false;
      // a payment without a clear reference: Accounting tells whether and when it came
      if (k === 'unclear') { row.real = r() < 0.5 ? { paid: due, day: 15 } : { paid: due, day: 24 }; row.paid = null; row.day = null; }
      return row;
    });
    return { rows, marks: {}, asked: {}, note: '' };
  }
  const monitTruth = (x) => {
    const k = x.kind === 'unclear' ? (x.real.day > 20 ? 'late' : 'ok') : x.kind;
    return { ok: 'ok', late: 'remind', short: 'remind', noreport: 'remind', unpaid: 'measures', noaudit: 'measures' }[k];
  };
  function checkMonit(st, t) {
    const d = t.data, notes = [];
    let right = 0;
    d.rows.forEach((x, i) => (d.marks[i] === monitTruth(x) ? right++ : notes.push(['monit', i])));
    if (!d.asked.u24) notes.push(['ask']);
    if ((d.note || '').trim().length < 40) notes.push(['note']);
    const parts = { accuracy: Math.round((50 * right) / d.rows.length), teamwork: d.asked.u24 ? 20 : 0, deadline: stamp(st.clock) <= stamp(t.due) ? 15 : 5, document: (d.note || '').trim().length >= 40 ? 15 : 5 };
    return { score: Object.values(parts).reduce((a, b) => a + b, 0), parts, notes, pass: right === d.rows.length && !!d.asked.u24 };
  }
  // coi: Compliance cases. Compliance nizom, duties 18 (analyse reports from the special channels), 19 (explanations and
  // recommendations), 28 (initiate service investigations), 29 (check that conflict-of-interest decisions were impartial).
  // The cases are invented and name no real person; the right action for each is a game interpretation of these duties.
  const COI = [
    ['declared', 'ok'],    // an employee declared a relative's company and stepped aside from its file
    ['hidden', 'investigate'], // an employee reviewed a relative's company and declared nothing (HR confirms)
    ['gift', 'advise'],    // a supplier offered a gift before a purchase; the employee refused and reported it
    ['question', 'advise'],// an employee asks whether a part-time job with a resident is allowed
    ['pressure', 'investigate'], // a report through the hotline: an applicant was asked for money to speed up a file
  ];
  function makeCoi(st, seed) {
    const r = rnd(seed);
    const pick = ['hidden', ...['declared', 'gift', 'question', 'pressure'].sort(() => r() - 0.5).slice(0, 3)].sort(() => r() - 0.5);
    return { list: pick.map((k) => ({ kind: k, want: COI.find((c) => c[0] === k)[1], unit: ['u0', 'u1', 'u28', 'u34', 'u22'][Math.floor(r() * 5)] })), marks: {}, asked: {}, note: '' };
  }
  function checkCoi(st, t) {
    const d = t.data, notes = [];
    let right = 0;
    d.list.forEach((x, i) => (d.marks[i] === x.want ? right++ : notes.push(['coi', i])));
    if (!d.asked.u7) notes.push(['ask']);
    if ((d.note || '').trim().length < 40) notes.push(['note']);
    const parts = { accuracy: Math.round((50 * right) / d.list.length), teamwork: d.asked.u7 ? 20 : 0, deadline: stamp(st.clock) <= stamp(t.due) ? 15 : 5, document: (d.note || '').trim().length >= 40 ? 15 : 5 };
    return { score: Object.values(parts).reduce((a, b) => a + b, 0), parts, notes, pass: right === d.list.length && !!d.asked.u7 };
  }
  // recruit: HR fills a vacancy. HR nizom duties 12 (profile of the candidate with the head of the vacancy), 15 (collect
  // and analyse résumés), 16 (interviews with the head of the vacancy), 17 (assess skills), 2 (proposals for appointment).
  // The requirement comes from section 4.2 of the units' nizom: higher education and at least 3 years of work experience;
  // the General Director appoints. Candidates, scores and the head's opinions are invented.
  const VACANCY_UNITS = ['u0', 'u1', 'u31', 'u16', 'u17', 'u34', 'u10', 'u8'];
  const FIRST = ['Aziza', 'Bekzod', 'Dilnoza', 'Jasur', 'Kamola', 'Nodir', 'Sevara', 'Ulugbek', 'Malika', 'Sardor', 'Feruza', 'Timur'];
  const STUDY = ['Economics', 'Computer science', 'International relations', 'Law', 'Business administration', 'Applied mathematics'];
  function makeRecruit(st, seed) {
    const r = rnd(seed), vu = VACANCY_UNITS[Math.floor(r() * VACANCY_UNITS.length)];
    const list = positionsOf(vu).filter((p) => !p.exclusive), post = (list.slice().sort((a, b) => (b.count || 0) - (a.count || 0) || Math.abs(a.rank - 1.5) - Math.abs(b.rank - 1.5))[0] || POSITIONS[1]).id;
    // five résumés: two traps (no higher education; too little experience), three who qualify
    const kinds = ['good', 'good', 'good', 'college', 'junior'].sort(() => r() - 0.5);
    const names = FIRST.slice().sort(() => r() - 0.5);
    const cvs = kinds.map((k, i) => ({
      id: i, name: names[i] + ' ' + String.fromCharCode(65 + Math.floor(r() * 20)) + '.', kind: k,
      edu: k === 'college' ? 'college' : r() < 0.4 ? 'master' : 'bachelor', study: STUDY[Math.floor(r() * STUDY.length)],
      years: k === 'junior' ? 1 + Math.floor(r() * 2) : k === 'college' ? 5 + Math.floor(r() * 5) : 3 + Math.floor(r() * 6),
      english: ['B1', 'B2', 'C1'][Math.floor(r() * 3)], test: 45 + Math.floor(r() * 50), talk: 2 + Math.floor(r() * 4),
    }));
    return { vu, post, cvs, marks: {}, asked: {}, chosen: null, scored: false, talked: false, note: '' };
  }
  const qualifies = (cv) => cv.edu !== 'college' && cv.years >= 3;
  const bestCv = (d) => d.cvs.filter(qualifies).reduce((a, b) => (b.test + 10 * b.talk > a.test + 10 * a.talk ? b : a));
  function checkRecruit(st, t) {
    const d = t.data, notes = [];
    let right = 0;
    d.cvs.forEach((cv, i) => (d.marks[i] === (qualifies(cv) ? 'short' : 'reject') ? right++ : notes.push(['cv', i])));
    const best = bestCv(d), pickOk = d.chosen === best.id;
    if (!pickOk) notes.push(['pick']);
    if (!d.scored) notes.push(['test']);
    if (!d.talked) notes.push(['ask']);
    if ((d.note || '').trim().length < 40) notes.push(['note']);
    const parts = { accuracy: Math.round((35 * right) / d.cvs.length + (pickOk ? 15 : 0)), teamwork: (d.scored ? 10 : 0) + (d.talked ? 10 : 0), deadline: stamp(st.clock) <= stamp(t.due) ? 15 : 5, document: (d.note || '').trim().length >= 40 ? 15 : 5 };
    return { score: Object.values(parts).reduce((a, b) => a + b, 0), parts, notes, pass: right === d.cvs.length && pickOk && d.scored && d.talked };
  }
  const KINDS = {
    reg: { duty: 0, make: makeReg, check: checkReg, hours: 6 },
    data: { duty: 31, make: makeData, check: checkData, hours: 6 },
    triage: { duty: null, make: makeTriage, check: checkTriage, hours: 3 },
    notify: { duty: 0, make: makeNotify, check: checkNotify, hours: 2 },
    enrol: { duty: 0, make: makeEnrol, check: checkEnrol, hours: 4 },
    monit: { duty: 1, make: makeMonit, check: checkMonit, hours: 6 },
    coi: { duty: 4, make: makeCoi, check: checkCoi, hours: 6 },
    recruit: { duty: 7, make: makeRecruit, check: checkRecruit, hours: 7 },
  };

  // ---- state
  function fresh(p) {
    const dept = unit(p.dept) ? p.dept : 'u0', list = positionsOf(dept);
    const pos = list.some((x) => x.id === p.pos) ? p.pos : (list.find((x) => !x.exclusive) || list[0]).id;
    const st = {
      v: VERSION,
      id: p.id || 'IP-' + String(Math.floor(100000 + Math.random() * 899999)),
      first: String(p.first || '').slice(0, 30),
      last: String(p.last || '').slice(0, 30),
      display: String(p.display || p.first || '').slice(0, 30),
      look: p.look || {},
      dept,
      pos,
      mode: p.mode === 'pro' ? 'pro' : 'casual',
      hired: 1,
      clock: { day: 1, min: DAY_START },
      needs: { energy: 80, stress: 20 },
      coffee: -999,
      xp: 0,
      earned: 0,
      skills: { law: 0, data: 0, comms: 0, docs: 0 },
      tasks: [],
      mail: [],
      cal: [],
      firms: {},
      perf: [],
      history: [],
      wait: [],
      seq: 1,
      seed: p.seed || Math.floor(Math.random() * 1e9),
    };
    st.history.push({ day: 1, t: 'hired', pos, dept: st.dept });
    give(st, firstKind(st));
    st.cal.push({ id: 'c1', day: 1, min: 9 * 60 + 30, what: 'standup', room: 'meet' });
    st.cal.push({ id: 'c2', day: 1, min: 13 * 60, what: 'lunch', room: 'cafe' });
    mail(st, 'manager', 'welcome', {});
    return st;
  }
  const firstKind = (st) => (KINDS[unit(st.dept).deep] ? unit(st.dept).deep : 'triage');
  function mail(st, from, kind, x) {
    st.mail.unshift({ id: 'm' + st.seq++, from, kind, x, day: st.clock.day, min: st.clock.min, read: false });
  }
  function give(st, kind, from) {
    const K = KINDS[kind], id = 't' + st.seq++;
    const seed = st.seed + st.seq * 7919;
    const data = kind === 'notify' ? K.make(st, from) : kind === 'enrol' ? K.make(st, from, seed) : K.make(st, seed, st.firms);
    if (kind === 'recruit') data.vu = data.vu || 'u0';
    const due = { day: st.clock.day, min: Math.min(DAY_END, st.clock.min + K.hours * 60) };
    if (due.min - st.clock.min < K.hours * 60) due.day++, (due.min = DAY_START + K.hours * 60 - (DAY_END - st.clock.min));
    const t = { id, kind, unit: st.dept, duty: K.duty, status: 'new', due, data, tries: [], made: { ...st.clock } };
    st.tasks.push(t);
    mail(st, 'manager', 'task', { task: id });
    return t;
  }
  // move the clock; deliver replies that are due; close the day at 18:00
  function pass(st, m, ev) {
    st.clock.min += m;
    st.needs.energy = Math.max(0, st.needs.energy - m / 12);
    while (st.clock.min >= DAY_END) {
      const over = st.clock.min - DAY_END;
      endDay(st, ev);
      st.clock.min = DAY_START + over;
    }
    const now = stamp(st.clock);
    st.wait = st.wait.filter((w) => {
      if (w.at > now) return true;
      deliver(st, w, ev);
      return false;
    });
  }
  function deliver(st, w, ev) {
    const t = st.tasks.find((x) => x.id === w.task);
    if (!t) return;
    t.data.asked[w.to] = 'answered';
    if (w.to === 'u6') {
      const a = t.data.apps[w.app];
      a.sent = a.real;
      mail(st, 'u6', 'date', { task: t.id, app: w.app, day: a.real });
    } else if (w.to === 'u22') {
      t.data.rows.forEach((x) => x.exp == null && (x.exp = t.data.real));
      mail(st, 'u22', 'value', { task: t.id, value: t.data.real });
    } else if (w.to === 'u24') {
      const x = t.data.rows.find((y) => y.kind === 'unclear');
      x.paid = x.real.paid;
      x.day = x.real.day;
      mail(st, 'u24', 'payment', { task: t.id, firm: x.firm, sum: x.paid, day: x.day });
    } else if (w.to === 'test') {
      t.data.scored = true;
      mail(st, 'u7team', 'scores', { task: t.id });
    } else if (w.to === 'head') {
      t.data.talked = true;
      mail(st, 'head', 'interviews', { task: t.id, unit: t.data.vu });
    } else if (w.to === 'u7') {
      mail(st, 'u7', 'declaration', { task: t.id });
    } else if (w.to === 'firm') {
      mail(st, 'firm', 'reply', { task: t.id, app: w.app, firm: w.firm });
    }
    ev.push(['reply', w.to]);
  }
  function endDay(st, ev) {
    const p = posOf(st), pay = Math.round((p.pay || PAY[p.rank]) / 22);
    st.earned += pay;
    const today = st.perf.filter((x) => x.day === st.clock.day);
    st.history.push({ day: st.clock.day, t: 'day', pay, done: today.length, avg: today.length ? Math.round(today.reduce((s, x) => s + x.score, 0) / today.length) : null });
    st.clock.day++;
    st.needs.energy = 85;
    st.needs.stress = Math.max(10, st.needs.stress - 15);
    st.coffee = -999;
    st.cal.push({ id: 'c' + st.seq++, day: st.clock.day, min: 9 * 60 + 30, what: 'standup', room: 'meet' });
    st.cal.push({ id: 'c' + st.seq++, day: st.clock.day, min: 13 * 60, what: 'lunch', room: 'cafe' });
    ev.push(['day', st.clock.day, pay]);
    if (!st.tasks.some((t) => !/done/.test(t.status))) give(st, firstKind(st));
  }

  // ---- actions. act(st, {type, ...}) checks the action, changes st and returns {ok, err, ev}.
  // ev is a list of events for the screen (toasts, sounds). Nothing else changes the career.
  function act(st, a) {
    const ev = [];
    const fail = (err) => ({ ok: false, err, ev });
    if (!st || st.v !== VERSION) return fail('state');
    if (a.type === 'review' && !a.byHead) return fail('rank'); // only a head reviews, and never by the client's word alone
    const t = a.task && st.tasks.find((x) => x.id === a.task);
    if (a.task && !t) return fail('task');
    if (t && t.status === 'done' && a.type !== 'read') return fail('closed');
    if (t && t.status === 'review' && !/review|read/.test(a.type)) return fail('locked');
    switch (a.type) {
      case 'open':
        if (!can(st, 'work')) return fail('rank');
        if (t.status === 'new') { t.status = 'active'; pass(st, cost(st, 'open'), ev); }
        break;
      case 'mark': {
        const allowed = { reg: ['send', 'doc', 'fix', 'refuse', ''], data: ['ok', 'miss', 'unit', 'dup'], enrol: ['grant', 'refuse', ''], monit: ['ok', 'remind', 'measures', ''], coi: ['ok', 'advise', 'investigate', ''], recruit: ['short', 'reject', ''], triage: null }[t.kind];
        if (t.kind === 'triage' ? !(a.value === 'mine' || unit(a.value)) : !allowed?.includes(a.value)) return fail('value');
        if (!(a.i in (t.data.apps || t.data.rows || t.data.list || t.data.cvs))) return fail('item');
        t.data.marks[a.i] = a.value;
        pass(st, cost(st, 'mark'), ev);
        break;
      }
      case 'late':
        if (t.kind !== 'reg' || !(a.i in t.data.apps)) return fail('item');
        t.data.late[a.i] = !!a.value;
        pass(st, cost(st, 'mark'), ev);
        break;
      case 'choose': {
        // the candidate HR proposes for appointment; only a shortlisted one
        if (t.kind !== 'recruit' || !(a.i in t.data.cvs) || t.data.marks[a.i] !== 'short') return fail('item');
        t.data.chosen = a.i;
        pass(st, cost(st, 'mark'), ev);
        break;
      }
      case 'step': {
        // one of the five things of p.19 for a new resident
        if (t.kind !== 'enrol' || !(a.i in t.data.apps) || !STEPS19.includes(a.key)) return fail('item');
        (t.data.steps[a.i] ||= {})[a.key] = !!a.value;
        pass(st, cost(st, 'mark'), ev);
        break;
      }
      case 'ground':
        if (t.kind !== 'enrol' || !(a.i in t.data.apps) || !GROUNDS.includes(a.value)) return fail('value');
        t.data.grounds[a.i] = a.value;
        pass(st, cost(st, 'mark'), ev);
        break;
      case 'pick':
        if (t.kind !== 'data' || !(a.i in t.data.claims)) return fail('item');
        t.data.picks[a.i] = !!a.value;
        break;
      case 'answer':
        if (t.kind !== 'data' || !isFinite(+a.value)) return fail('value');
        t.data.answer = +a.value;
        pass(st, cost(st, 'mark'), ev);
        break;
      case 'write':
        if (typeof a.value !== 'string') return fail('value');
        t.data.note = a.value.slice(0, 2000);
        if (!a.quiet) pass(st, cost(st, 'write'), ev);
        break;
      case 'request': {
        // ask another unit (u6 for the date of a letter, u22 for a missing value) or a company
        if (!can(st, 'request')) return fail('rank');
        const okTo = (t.kind === 'reg' && (a.to === 'u6' || a.to === 'firm')) || (t.kind === 'data' && a.to === 'u22') || (t.kind === 'monit' && a.to === 'u24') || (t.kind === 'coi' && a.to === 'u7') || (t.kind === 'recruit' && (a.to === 'test' || a.to === 'head'));
        if (!okTo) return fail('to');
        // the assessment needs every résumé screened; the interviews need the assessment
        if (t.kind === 'recruit' && a.to === 'test' && t.data.cvs.some((_, i) => !t.data.marks[i])) return fail('screen');
        if (t.kind === 'recruit' && a.to === 'head' && !t.data.scored) return fail('assess');
        if (a.to === 'firm') {
          const app = t.data.apps[a.i];
          // the letter follows the player's own decision; a wrong letter is found by the manager (checkReg)
          const said = t.data.marks[a.i];
          if (!app || !['doc', 'fix', 'refuse'].includes(said) || t.data.mails[a.i]) return fail('item');
          t.data.mails[a.i] = said;
          st.firms[app.firm].log.push({ day: st.clock.day, t: { doc: 'asked-doc', fix: 'asked-fix', refuse: 'told-refusal' }[said] });
          st.wait.push({ task: t.id, to: 'firm', app: a.i, firm: app.firm, at: stamp(st.clock) + 60 });
        } else {
          if (t.data.asked[a.to]) return fail('twice');
          t.data.asked[a.to] = 'sent';
          const app = t.kind === 'reg' ? t.data.apps.findIndex((x) => x.kind === 'date') : null;
          st.wait.push({ task: t.id, to: a.to, app, at: stamp(st.clock) + (a.inPerson ? 0 : 30) });
        }
        pass(st, cost(st, a.inPerson ? 'talk' : 'request'), ev);
        st.skills.comms++;
        break;
      }
      case 'notice':
        if (t.kind !== 'notify' || !(a.i in t.data.apps) || !['send', 'doc', 'fix', 'refuse'].includes(a.value)) return fail('value');
        t.data.sent[a.i] = a.value;
        pass(st, cost(st, 'notify'), ev);
        break;
      case 'submit': {
        if (!can(st, 'submit')) return fail('rank');
        if (t.status === 'new') return fail('open');
        if (missing(t)) return fail('incomplete');
        // writing the note is counted once, on the first send with a note
        pass(st, cost(st, 'submit') + (t.data.wrote || !(t.data.note || '').trim() ? 0 : cost(st, 'write')), ev);
        if ((t.data.note || '').trim()) t.data.wrote = true;
        const res = KINDS[t.kind].check(st, t);
        t.tries.push({ ...res, day: st.clock.day, min: st.clock.min });
        t.status = 'review';
        // In a single game the head of the unit is a character who answers at once.
        // A real head (multiplayer) reviews with {type:'review'} instead.
        if (!a.wait) review(st, t, res.pass && res.score >= 70 ? 'approve' : 'revise', ev);
        break;
      }
      case 'review': {
        if (!a.byHead) return fail('rank');
        review(st, t, a.verdict === 'approve' ? 'approve' : 'revise', ev);
        break;
      }
      case 'coffee': {
        // the first cup in two hours gives 15 energy, another one only 3 and some stress
        const fresh = stamp(st.clock) - st.coffee >= 120;
        pass(st, cost(st, 'coffee'), ev);
        st.needs.energy = Math.min(100, st.needs.energy + (fresh ? 15 : 3));
        if (!fresh) st.needs.stress = Math.min(100, st.needs.stress + 3);
        else st.coffee = stamp(st.clock);
        ev.push(['coffee', fresh ? 15 : 3]);
        break;
      }
      case 'water':
        pass(st, cost(st, 'water'), ev);
        st.needs.energy = Math.min(100, st.needs.energy + 2);
        ev.push(['water', 2]);
        break;
      case 'rest':
        pass(st, cost(st, 'rest'), ev);
        st.needs.stress = Math.max(0, st.needs.stress - 10);
        ev.push(['rest', 10]);
        break;
      case 'wait':
        pass(st, cost(st, 'wait'), ev);
        break;
      case 'talk': {
        // the player walks to the colleague of a unit that has not answered yet: the answer comes at once
        const w = st.wait.find((x) => x.to === a.to && x.to !== 'firm');
        if (!w) return fail('item');
        w.at = stamp(st.clock);
        pass(st, cost(st, 'talk'), ev);
        break;
      }
      case 'meet': {
        // the stand-up and lunch can be joined from 45 minutes before to 45 minutes after
        const c = st.cal.find((x) => x.id === a.id);
        if (!c || c.done) return fail('item');
        if (c.day !== st.clock.day || Math.abs(st.clock.min - c.min) > 45) return fail('time');
        c.done = true;
        if (c.what === 'lunch') {
          pass(st, cost(st, 'lunch'), ev);
          st.needs.energy = Math.min(100, st.needs.energy + 20);
        } else {
          pass(st, cost(st, 'meet'), ev);
          st.skills.comms++;
          st.needs.stress = Math.max(0, st.needs.stress - 3);
        }
        ev.push(['meet', c.what]);
        break;
      }
      case 'read': {
        const m = st.mail.find((x) => x.id === a.id);
        if (!m) return fail('item');
        m.read = true;
        break;
      }
      case 'endday':
        pass(st, Math.max(0, DAY_END - st.clock.min), ev);
        break;
      default:
        return fail('type');
    }
    return { ok: true, ev };
  }
  // an item without a decision: the task cannot be sent yet
  function missing(t) {
    const d = t.data, all = (list, got) => list.some((_, i) => !got[i]);
    if (t.kind === 'reg' || t.kind === 'triage' || t.kind === 'coi') return all(d.apps || d.list, d.marks);
    if (t.kind === 'monit') return all(d.rows, d.marks);
    if (t.kind === 'recruit') return all(d.cvs, d.marks) || d.chosen == null;
    if (t.kind === 'notify') return all(d.apps, d.sent);
    if (t.kind === 'enrol') return all(d.apps, d.marks) || d.apps.some((_, i) => d.marks[i] === 'refuse' && !d.grounds[i]);
    if (t.kind === 'data') return d.answer == null;
    return false;
  }
  function review(st, t, verdict, ev) {
    const res = t.tries[t.tries.length - 1];
    if (verdict === 'approve') {
      t.status = 'done';
      // a second try counts the average, so a guess and a fix are not worth a first right answer
      const score = t.tries.length > 1 ? Math.round((t.tries[0].score + res.score) / 2) : res.score;
      st.perf.push({ task: t.id, kind: t.kind, score, parts: res.parts, day: st.clock.day, tries: t.tries.length });
      const xp = Math.round(score / 2);
      st.xp += xp;
      st.skills[{ reg: 'law', data: 'data', triage: 'docs', notify: 'comms', enrol: 'law', monit: 'data', coi: 'law', recruit: 'comms' }[t.kind]] += 2;
      st.needs.stress = Math.max(0, st.needs.stress - 5);
      mail(st, 'manager', 'approved', { task: t.id, score, xp });
      ev.push(['approved', score, xp]);
      if (t.kind === 'reg') {
        t.data.apps.forEach((a) => {
          const f = st.firms[a.firm];
          f.status = { send: 'council', refuse: 'refused' }[truth(a)] || 'waiting';
          f.log.push({ day: st.clock.day, t: f.status });
        });
        give(st, 'notify', t);
      } else if (t.kind === 'notify') {
        t.data.apps.forEach((a, i) => {
          const f = st.firms[a.firm];
          f.trust = Math.max(0, Math.min(100, f.trust + (t.data.sent[i] === a.want ? 10 : -10)));
          f.log.push({ day: st.clock.day, t: 'notified' });
        });
        // the Expert Council answers about the files sent to it (invented conclusions)
        if (t.data.apps.some((a) => a.want === 'send')) {
          const e = give(st, 'enrol', t);
          mail(st, 'council', 'conclusion', { task: e.id, yes: e.data.apps.filter((a) => a.ok).length, no: e.data.apps.filter((a) => !a.ok).length });
        }
      } else if (t.kind === 'enrol') {
        t.data.apps.forEach((a) => {
          const f = st.firms[a.firm];
          f.status = a.ok ? 'resident' : 'refused';
          f.trust = Math.max(0, Math.min(100, f.trust + (a.ok ? 15 : -5)));
          f.log.push({ day: st.clock.day, t: f.status });
        });
      }
    } else {
      t.status = 'revise';
      st.needs.stress = Math.min(100, st.needs.stress + 8);
      mail(st, 'manager', 'revise', { task: t.id, score: res.score, notes: res.notes });
      ev.push(['revise', res.score]);
    }
  }
  // Promotion: the next rank needs experience and a good average. Head stays exclusive.
  function promotion(st) {
    const p = posOf(st), next = positionsOf(st.dept).filter((x) => x.rank > p.rank).sort((a, b) => a.rank - b.rank)[0];
    if (!next) return null;
    const need = 120 * (p.rank + 1), last = st.perf.slice(-3), avg = last.length ? last.reduce((s, x) => s + x.score, 0) / last.length : 0;
    return { next: next.id, xp: st.xp, need, avg: Math.round(avg), ready: st.xp >= need && last.length >= 3 && avg >= 75 && !next.exclusive };
  }
  function promote(st) {
    const pr = promotion(st);
    if (!pr?.ready) return false;
    st.history.push({ day: st.clock.day, t: 'promoted', from: st.pos, pos: pr.next });
    st.pos = pr.next;
    return true;
  }
  // Check a saved career and repair what can be repaired. Returns null when it cannot be used.
  function migrate(st) {
    if (!st || typeof st !== 'object') return null;
    if (st.v !== VERSION) return null; // version 1 is the first one; later versions convert here
    if (!unit(st.dept) || !Array.isArray(st.tasks) || !st.clock) return null;
    fixPos(st);
    st.wait ||= [];
    st.firms ||= {};
    st.needs ||= { energy: 80, stress: 20 };
    return st;
  }
  return { qualifies, bestCv, monitTruth, missing, VERSION, UNITS, unit, POSITIONS, position, positionsOf, posOf, useNizom, fixPos, CAN, can, COST, cost, tired, DAY_START, DAY_END, TARGET, FIX_DAYS, STEPS19, GROUNDS, clock, stamp, KINDS, truth, isLate, fresh, act, promotion, promote, migrate, give, CASE_UNIT };
})();
if (typeof module !== 'undefined') module.exports = Work;
