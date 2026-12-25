// ---- IT PARK WORKPLACE OS. The computer at the player's desk. Every button calls Work.act(),
// so the tasks, mail, companies and calendar are one set of data (S.career) and follow one set of rules.
const WorkOS = (() => {
  const box = document.createElement('dialog');
  box.id = 'workos';
  box.setAttribute('aria-label', 'IT Park Workplace OS');
  document.body.append(box);
  const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const nm = (row) => byLang(row);
  let app = 'tasks', openTask = null, openMail = null, q = '', flash = '', bad = false;
  const st = () => S.career;
  const MANAGER = 'Nodira'; // invented head of unit, see SOURCES.md
  const PEOPLE = { u7team: 'HR assessment', head: 'Head of the unit', manager: MANAGER, u6: 'Bahrom', u22: 'Dilshod', u24: 'Gulchehra', u7: 'Sherali', council: 'Expert Council secretary' }; // invented colleagues
  const fromName = (m, c) => (m.from === 'firm' ? c.firms[m.x.firm]?.name : who(PEOPLE[m.from] || m.from));
  const unitName = (id) => nm(Work.unit(id).name);
  const ago = (day, c) => (day == null ? wt('unknown') : c.clock.day - day === 0 ? wt('today') : wt('{0} working days ago', c.clock.day - day));
  const when = (x) => wt('Day {0}', x.day) + ' · ' + Work.clock(x);
  const mins = (k) => `<small class="min">${wt('{0} min', Work.cost(st(), k))}</small>`;
  // ---- duty of a unit: the original clause where the game has it, otherwise the game summary
  function duty(u) {
    const m = typeof missions !== 'undefined' && missions.find((x) => x.file === dutySources[u.src]?.[0]);
    const j = Work.CASE_UNIT.indexOf(u.id), sum = j >= 0 ? SIT[28 + j]?.niz : '';
    return { clause: m?.clause || null, sum, file: dutySources[u.src]?.[0], section: dutySources[u.src]?.[1], hash: dutySources[u.src]?.[2], draft: m ? m.draft : null };
  }
  // ---- titles of posts: the official Uzbek title, with the common words translated for English and Russian
  const STEMS = [
    ['ishlar boshqarmasi boshlig‘i o‘rinbosari', 'Deputy head of administration', 'Заместитель начальника управления делами'],
    ['bosh hisobchi o‘rinbosari', 'Deputy chief accountant', 'Заместитель главного бухгалтера'],
    ['o‘quv markazi yetakchi menejeri', 'Lead manager of the training centre', 'Ведущий менеджер учебного центра'],
    ['bo‘limi boshlig‘i', 'Head of section', 'Начальник отдела'], ['bo‘lim boshlig‘i', 'Head of section', 'Начальник отдела'],
    ['boshqarma boshlig‘i', 'Head of department', 'Начальник управления'], ['xizmat boshlig‘i', 'Head of service', 'Начальник службы'],
    ['ofis boshlig‘i', 'Head of office', 'Руководитель офиса'], ['filial boshlig‘i', 'Head of branch', 'Начальник филиала'],
    ['bosh hisobchi', 'Chief accountant', 'Главный бухгалтер'], ['yetakchi hisobchi', 'Leading accountant', 'Ведущий бухгалтер'],
    ['bosh grafik-dizayner', 'Chief graphic designer', 'Главный графический дизайнер'], ['bosh menejer', 'Chief manager', 'Главный менеджер'],
    ['bosh mutaxassis', 'Chief specialist', 'Главный специалист'], ['bosh inspektor', 'Chief inspector', 'Главный инспектор'],
    ['yetakchi videoyozuv operatori', 'Leading video operator', 'Ведущий видеооператор'], ['yetakchi montajchisi', 'Leading video editor', 'Ведущий монтажёр'],
    ['yetakchi mas’ul muharrir', 'Leading managing editor', 'Ведущий ответственный редактор'], ['yetakchi muhandisi', 'Leading engineer', 'Ведущий инженер'],
    ['yetakchi mutaxassisi', 'Leading specialist', 'Ведущий специалист'], ['yetakchi mutaxassis', 'Leading specialist', 'Ведущий специалист'],
    ['yetakchi menejer', 'Leading manager', 'Ведущий менеджер'], ['yetakchi iqtisodchi', 'Leading economist', 'Ведущий экономист'],
    ['yetakchi rekruter', 'Leading recruiter', 'Ведущий рекрутер'], ['yetakchi dizayner', 'Leading designer', 'Ведущий дизайнер'],
    ['yuriskonsult', 'Legal counsel', 'Юрисконсульт'], ['1-toifali mutaxassis', 'First-category specialist', 'Специалист 1-й категории'],
    ['i-toifali mutaxassis', 'First-category specialist', 'Специалист 1-й категории'], ['kotib-resepshionist', 'Secretary-receptionist', 'Секретарь-ресепшионист'],
    ['aloqa operatori', 'Communications operator', 'Оператор связи'], ['elektromontyor', 'Electrician', 'Электромонтёр'], ['avtomexanik', 'Car mechanic', 'Автомеханик'],
  ];
  function posName(p) {
    if (!p) return '';
    if (!p.uz) return nm(p.name);
    if (LANG === 1) return p.uz;
    if (LANG === 3) return cyr(p.uz);
    const low = p.uz.toLowerCase(), s = STEMS.find(([k]) => low.includes(k));
    if (!s) return p.uz;
    const at = low.indexOf(s[0]), rest = (p.uz.slice(0, at) + p.uz.slice(at + s[0].length)).replace(/[()]/g, '').replace(/\s+/g, ' ').trim();
    return s[LANG === 2 ? 2 : 1] + (rest ? ' (' + rest + ')' : '');
  }
  // ---- the regulation of a unit. With nizom/nizom-data.js: the verbatim duties and rights, the clauses of a task marked.
  // hl: words of the duties to mark; hr: words of the rights to mark; brief: only the marked ones, the rest folded.
  const KIND = () => ({ b: wt('Section'), m: wt('Department'), c: wt('Centre'), x: wt('Service'), o: wt('Office'), f: wt('Branch') });
  function nizomCard(u, { hl = [], hr = [], brief = false, open = false } = {}) {
    const n = u.nizom, d = duty(u);
    const mark = (list, words) => list.map((t, i) => ({ t, i, on: words.some((w) => t.includes(w)) }));
    const li = (x) => `<li value="${x.i + 1}"${x.on ? ' class="on"' : ''}>${x.on ? '<mark>' : ''}${esc(x.t)}${x.on ? '</mark>' : ''}</li>`;
    const duties = mark(n.duties, hl), rights = mark(n.rights, hr), marked = [...duties.filter((x) => x.on), ...rights.filter((x) => x.on)];
    return `<div class="dutycard nz"><b lang="uz">${esc(LANG === 3 ? cyr(n.title) : n.title)}</b><small>${esc(nm(u.name))} · ${KIND()[u.kind]} · ${wt('Floor {0}', u.floor)}</small>
      ${brief && marked.length ? `<p class="src ok">${wt('Clauses this task relies on')}</p><ol class="nzlist" lang="uz">${duties.filter((x) => x.on).map(li).join('')}</ol>${rights.some((x) => x.on) ? `<p class="src">${wt('Rights')}</p><ol class="nzlist" lang="uz">${rights.filter((x) => x.on).map(li).join('')}</ol>` : ''}` : ''}
      <details${open ? ' open' : ''}><summary>${wt('Tasks and functions ({0})', n.duties.length)}</summary><ol class="nzlist" lang="uz">${duties.map(li).join('')}</ol></details>
      ${n.rights.length ? `<details><summary>${wt('Rights ({0})', n.rights.length)}</summary><ol class="nzlist" lang="uz">${rights.map(li).join('')}</ol></details>` : ''}
      <details><summary>${wt('Staff and reporting')}</summary><p lang="uz">${esc(n.staff)}</p><p lang="uz">${esc(n.reports)}</p>${u.pos ? `<ul class="posts">${u.pos.map((p) => `<li>${esc(posName(p))} × ${p.count}</li>`).join('')}</ul>` : ''}</details>
      <small class="src">${wt('Original text, Uzbek')} · ${esc(d.file)}</small></div>`;
  }
  function dutyCard(u, opt) {
    if (u.nizom) return nizomCard(u, opt);
    const d = duty(u), kind = KIND()[u.kind];
    return `<div class="dutycard"><b>${esc(nm(u.name))}</b><small>${kind} · ${wt('Floor {0}', u.floor)}</small>
      ${d.clause ? `<blockquote lang="uz">${esc(d.clause)}</blockquote><small class="src ok">${wt('Original clause of the regulation')}</small>` : `<p>${esc(d.sum)}</p><small class="src">${wt('Game summary of the duty. The original clause is not in the game yet.')}</small>`}
      <small class="src">${esc(d.file)} · ${esc(d.section)} · ${esc(d.hash)} · ${d.draft === false ? wt('approved text') : wt('draft status not checked')}</small></div>`;
  }
  // ---- doing an action
  function act(a) {
    const c = st(), r = Work.act(c, a);
    if (!r.ok) {
      bad = true;
      flash = wt({ screen: 'Screen every résumé first.', assess: 'Run the assessment first.', rank: 'Your position does not allow this.', twice: 'You already asked.', time: 'This is not the time for it.', locked: 'The task is with your manager.', closed: 'The task is closed.', open: 'Open the task first.', incomplete: 'Not yet: decide every item first. The steps list shows what is left.' }[r.err] || 'This cannot be done.');
      draw();
      return r;
    }
    for (const e of r.ev) {
      if (e[0] === 'approved') { flash = wt('Approved: {0} points, +{1} XP', e[1], e[2]); Sound.play('solved'); }
      else if (e[0] === 'revise') { bad = true; flash = wt('Returned for revision: {0} points. Read the notes in Mail.', e[1]); Sound.play('wrong'); }
      else if (e[0] === 'reply') { flash = wt('New reply in Mail'); Sound.play('bell'); }
      else if (e[0] === 'day') { flash = wt('A new working day. You earned {0} credits yesterday.', e[2]); }
      else if (e[0] === 'coffee') flash = wt('Coffee: +{0} energy', e[1]);
      else if (e[0] === 'meet') flash = e[1] === 'lunch' ? wt('Lunch: +20 energy') : wt('You joined the stand-up.');
    }
    save();
    draw();
    return r;
  }
  // ---- the frame
  const current = (c) => c.tasks.find((t) => t.status === 'revise') || c.tasks.find((t) => t.status === 'active') || c.tasks.find((t) => t.status === 'new');
  function open(a) {
    if (!st()) return Career.menu();
    if (a) app = a;
    // the computer opens on the task in progress, not on a list (one click less every time)
    if (!a && app === 'tasks' && !openTask) openTask = current(st())?.id || null;
    if (!box.open) box.showModal();
    draw();
  }
  function bar(v, label, warn) {
    return `<span class="need${warn ? ' warn' : ''}" title="${label} ${Math.round(v)}"><i style="width:${Math.round(v)}%"></i><em>${label} ${Math.round(v)}</em></span>`;
  }
  function draw() {
    const c = st();
    if (!c || !box.open) return;
    const unread = c.mail.filter((m) => !m.read).length, live = c.tasks.filter((t) => t.status !== 'done').length;
    // the Résumés app exists only in the HR workspace
    const hr = c.dept === 'u7', cvCount = hr ? c.tasks.filter((t) => t.kind === 'recruit' && t.status !== 'done').reduce((s, t) => s + t.data.cvs.length, 0) : 0;
    const apps = [['tasks', wt('Tasks'), live], ['mail', wt('Mail'), unread], ...(hr ? [['cv', wt('Résumés'), cvCount]] : []), ['firms', wt('Companies')], ['cal', wt('Calendar')], ['lib', wt('Regulations')], ['me', wt('Profile')]];
    if (app === 'cv' && !hr) app = 'tasks';
    const body = { tasks, mail, firms, cal, lib, me, cv: resumes }[app]();
    // keep the place: a redraw must not jump to the top or lose the focused control
    const main = box.querySelector('.osmain'), view = app + (openTask || ''), keep = main && box.dataset.view === view ? main.scrollTop : 0;
    const f = document.activeElement, key = f && box.contains(f) ? ['data-mark', 'data-late', 'data-notice', 'data-step', 'data-ground', 'data-pick', 'data-note', 'data-q', 'data-do', 'data-app'].map((k) => f.hasAttribute(k) && `[${k}="${f.getAttribute(k)}"]${f.dataset.i != null ? `[data-i="${f.dataset.i}"]` : ''}`).find(Boolean) : null;
    box.innerHTML = `<div class="os"><header class="ostop"><b>IT Park Workplace OS</b><span class="clock">${when(c.clock)}</span>
      ${bar(c.needs.energy, wt('Energy'), Work.tired(c))}${bar(c.needs.stress, wt('Stress'), c.needs.stress > 70)}
      <button class="txt" data-os="break">${wt('Coffee break')} ${mins('coffee')}</button><button class="txt" data-os="close">${wt('Close')}</button></header>
      <nav class="osnav" aria-label="${wt('Applications')}">${apps.map(([k, n, x]) => `<button data-app="${k}"${k === app ? ' aria-current="page"' : ''}>${n}${x ? `<span class="pill">${x}</span>` : ''}</button>`).join('')}</nav>
      <main class="osmain">${Work.tired(c) ? `<p class="tip">${wt('You are tired: work takes 25% longer. A coffee or lunch helps.')}</p>` : ''}${body}</main>
      <p class="ostoast${flash ? ' on' : ''}${bad ? ' bad' : ''}" role="status" aria-live="polite">${esc(flash)}</p></div>`;
    box.dataset.view = view;
    box.querySelector('.osmain').scrollTop = keep;
    if (key) box.querySelector(key)?.focus({ preventScroll: true });
    box.querySelectorAll('select[data-mark],select[data-notice],select[data-ground]').forEach((s) => s.classList.toggle('set', !!s.value));
    // column names on every cell, so a narrow screen can show each row as a card
    box.querySelectorAll('.osmain table').forEach((tb) => { const th = [...tb.querySelectorAll('thead th')].map((x) => x.textContent); tb.querySelectorAll('tbody tr').forEach((tr) => [...tr.children].forEach((td, i) => th[i] && (td.dataset.label = th[i]))); });
    decorate(c);
    if (flash) { clearTimeout(draw.t); draw.t = setTimeout(() => box.querySelector('.ostoast')?.classList.remove('on'), 3600); }
    flash = '';
    bad = false;
  }
  // ---- icons: one place decides which icon goes where (js/icons.js)
  const APP_ICON = { tasks: 'tasks', mail: 'mail', cv: 'cv', firms: 'firms', cal: 'cal', lib: 'lib', me: 'me' };
  const KIND_ICON = { reg: 'doc', notify: 'bell', enrol: 'stamp', data: 'chart', triage: 'inbox', monit: 'coins', coi: 'shield', recruit: 'users' };
  function decorate(c) {
    const t = openTask && c.tasks.find((x) => x.id === openTask);
    Icons.decorate(box, [
      ['.osnav [data-app]', (el) => APP_ICON[el.dataset.app]],
      ['.ostop .clock', 'clock'], ['.need:has(+ .need) em', 'bolt'], ['.need + .need em', 'pulse'],
      ['[data-os=break]', 'coffee'], ['[data-os=close]', 'close'], ['[data-os=tasks]', 'back'], ['[data-os=menu]', 'back'],
      ['[data-do=request]', (el) => (el.dataset.to === 'firm' ? 'mail' : el.dataset.to === 'test' ? 'chart' : el.dataset.to === 'head' ? 'users' : 'ask')],
      ['[data-do=wait]', 'wait'], ['[data-do=submit]', 'send'], ['[data-do=open]', 'next', 'end'], ['[data-do=endday]', 'moon'],
      ['[data-do=meet]', (el) => (/lunch/i.test(el.textContent) ? 'coffee' : 'users')], ['[data-do=promote]', 'star'],
      ['.go[data-task]', 'next', 'end'], ['.donecard .txt[data-app=firms]', 'firms'], ['[data-app=cal].go', 'cal'],
      ['.nowcard small', (el) => KIND_ICON[c.tasks.find((x) => x.id === el.parentElement.dataset.task)?.kind]],
      ['.fold > summary', 'law'], ['.steps .stephead b', 'tasks'], ['.donecard h3', 'check'], ['.review.bad h3', 'warn'],
      ['.osmain > h2:first-of-type', () => (app === 'tasks' && t ? KIND_ICON[t.kind] : APP_ICON[app])],
      ['label.cvrow:has(input[type=search])', 'search'], ['.vacancy h3', 'work'], ['.dutycard > b', 'lib'],
    ]);
    const toast = box.querySelector('.ostoast');
    if (toast && flash) toast.insertAdjacentHTML('afterbegin', ico(bad ? 'warn' : 'check'));
  }
  // ---- Tasks
  const TITLE = { reg: 'Control of resident applications', data: 'Monthly indicators of residents', triage: 'Incoming requests', notify: 'Tell the applicants the result', enrol: 'Register the new residents', monit: 'Monthly check of resident obligations', coi: 'Conflict of interest and hotline cases', recruit: 'Fill a vacancy' };
  const STATUS = { new: 'New', active: 'In progress', review: 'With your manager', revise: 'Needs revision', done: 'Done' };
  function tasks() {
    const c = st();
    const t = openTask && c.tasks.find((x) => x.id === openTask);
    if (t) return taskView(t);
    const now = current(c);
    return `<h2>${wt('Tasks')}</h2>${now ? `<button class="nowcard" data-task="${now.id}"><small>${wt('Up next')} · ${wt(STATUS[now.status])}</small><b>${wt(TITLE[now.kind])}</b><span>${wt(GOAL[now.kind])}</span><em>${wt('Due')} ${when(now.due)}</em></button>` : `<p class="note">${wt('No open tasks. A new one comes tomorrow morning, or finish the day in Calendar.')}</p>`}
      <table class="ostable"><thead><tr><th>${wt('Task')}</th><th>${wt('Status')}</th><th>${wt('Due')}</th></tr></thead><tbody>
      ${c.tasks.slice().reverse().map((t) => `<tr><td><button class="link" data-task="${t.id}">${ico(KIND_ICON[t.kind])}${wt(TITLE[t.kind])}</button></td><td><span class="st ${t.status}">${wt(STATUS[t.status])}</span></td><td>${when(t.due)}</td></tr>`).join('')}</tbody></table>`;
  }
  function taskView(t) {
    const c = st(), pro = c.mode === 'pro', locked = /review|done/.test(t.status);
    const last = t.tries[t.tries.length - 1];
    let h = `<button class="txt" data-os="tasks">${wt('All tasks')}</button><h2>${wt(TITLE[t.kind])}</h2>
      <p class="meta"><span class="st ${t.status}">${wt(STATUS[t.status])}</span> · ${wt('Due')} ${when(t.due)} · ${wt('From')} ${who(MANAGER)}</p>
      <p class="goal">${wt(GOAL[t.kind])}</p>`;
    const brief = (openIt) => `<details class="fold"${openIt ? ' open' : ''}><summary>${wt('Brief and legal basis')}</summary><p>${wt(BRIEF[t.kind], Work.TARGET)}</p>${sources(t)}<p class="note">${wt('The steps, colleagues, companies and numbers of this task are invented for practice. They are not an official procedure.')}</p></details>`;
    if (t.status === 'new') return h + steps(t, true) + brief(true) + `<div class="taskbar"><span>${wt('{0} steps', checklist(t).length)}</span><button class="go" data-do="open" data-t="${t.id}">${wt('Start the task')} ${mins('open')}</button></div>`;
    if (t.status === 'done') return h + done(t, last) + brief(false);
    if (last) h += result(last, t);
    h += steps(t) + brief(false);
    h += { reg: regView, data: dataView, triage: triageView, notify: notifyView, enrol: enrolView, monit: monitView, coi: coiView, recruit: recruitView }[t.kind](t, pro, locked);
    if (!locked) {
      const need = NOTE_MIN[t.kind] || 40, len = (t.data.note || '').trim().length;
      h += `<label class="cvrow">${wt(t.kind === 'triage' ? 'Note for the register' : 'Your note to the manager')}<textarea data-note="${t.id}" rows="4" placeholder="${wt('Write what you found and what you propose.')}">${esc(t.data.note)}</textarea><small class="count${len >= need ? ' ok' : ''}" data-count="${need}">${wt('{0} of {1} characters', len, need)}</small></label>
      <p class="note">${wt('The note is kept as you type. Writing it takes {0} minutes, counted once when you send.', Work.cost(st(), 'write'))}</p>`;
      const list = checklist(t), left = list.filter((x) => !x.done).length;
      h += `<div class="taskbar"><span>${left ? wt('{0} of {1} steps done', list.length - left, list.length) : wt('All steps done')}</span><button class="go" data-do="submit" data-t="${t.id}">${wt(t.status === 'revise' ? 'Send again' : 'Send to the manager')} <small class="min">${wt('{0} min', Work.cost(st(), 'submit') + (t.data.wrote ? 0 : Work.cost(st(), 'write')))}</small></button></div>`;
    }
    return h;
  }
  // which clauses of which unit each task uses: [unit, words of duties, words of rights]
  const USES = {
    reg: [['u0', ['arizalari muddatini nazorat', 'Ekspert kengashiga', 'Yagona reyestrini'], ['hujjatlar va maʼlumotlarni olish']], ['u6', ['Kirish va chiqish hujjatlarni', '“e-xat” dasturi'], []]],
    enrol: [['u0', ['ro‘yxatdan o‘tkazishni tashkil qilish', 'Yagona reyestrini'], []]],
    data: [['u31', ['indikatorlar va hisobotlar tizimini', 'Analitik va informatsion hisobotlarni', 'yakuniy hisobotlarni'], ['hujjatlar va maʼlumotlarni olish']], ['u22', ['hisobot va taxliliy'], []]],
    notify: [['u0', ['Ekspert kengashiga', 'Yagona reyestrini', 'arizalari muddatini nazorat'], []]],
    monit: [['u1', ['bajarilayotgan majburiyatlarni nazorat', 'har choraklik hisobotlari', 'har oylik ajratmalarini', 'chora ko‘rish bo‘yicha takliflar'], ['hujjatlar va maʼlumotlarni olish']], ['u24', [], []]],
    recruit: [['u7', ['nomzodning portretini shakllantirishda', 'rezyumelari va portfellarini yig‘ish', 'suhbatlar tashkil etish', 'malakasini har xil usullar orqali baholashni', 'lavozimga tayinlash va lavozimdan ozod qilish bo‘yicha takliflar'], []]],
    coi: [['u4', ['maxsus axborot aloqa kanallari', 'tushuntirish va tavsiyalar beradi', 'xizmat tekshiruvlarini oʻtkazish tashabbusini', 'manfaatlar toʻqnashuvini tartibga solish'], []], ['u7', [], []]],
  };
  // the points of Resolution No. 589 that a task uses, in short words (lex.uz/docs/4422256, read 25 December 2026)
  const LAW589 = {
    9: 'Point 9(c): the business plan shows the activities from the list, the services and their volume, why they are needed, the monetisation model and the planned financial results.',
    10: 'Point 10: the application is filed on the web portal with a business plan. Asking for documents that the Regulation does not provide is not allowed. Defects can be fixed within 5 working days.',
    12: 'Point 12: the Directorate sends the application to the Expert Council within 3 working days. The Council reviews the business plan within 10 working days.',
    13: 'Point 13: the Directorate decides within 15 working days from accepting the documents.',
    14: 'Point 14: grounds for refusal include defects not fixed in time, an outdated or not promising direction (Expert Council), a plan outside the list of activities, and unpaid obligations to the Technopark. The reason is stated in the decision.',
    18: 'Point 18: a resident carries out only the activities of its business plan, reports through the web portal in the form the Directorate sets, pays the contributions every month no later than the 20th of the following month, and sends the annual audit by 1 July of the next year.',
    21: 'Point 21: grounds for losing the status include breaking the Agreement, not paying the contributions, and late or false reports, business plans or audit documents.',
    19: 'Point 19: within 3 working days the Directorate enters the company in the Unified Register, issues the certificate of resident status, and informs the State Tax Committee, the State Customs Committee and the company\'s bank.',
  };
  const LAWS = { reg: [9, 10, 12, 14], notify: [10, 12, 14], enrol: [12, 13, 14, 19], monit: [18, 21] };
  function sources(t) {
    const uses = USES[t.kind] || [[t.unit, [], []]];
    const law = LAWS[t.kind] ? `<div class="dutycard"><b>Cabinet of Ministers Resolution No. 589 (15 July 2019)</b><ul class="nzlist">${LAWS[t.kind].map((k) => `<li>${esc(wt(LAW589[k]))}</li>`).join('')}</ul><small class="src">lex.uz/docs/4422256 · ${wt('short wording, check the original text')}</small></div>` : '';
    return law + uses.map(([id, hl, hr]) => dutyCard(Work.unit(id), { hl, hr, brief: true })).join('');
  }
  const GOAL = {
    reg: 'Decide five applications under Resolution 589, then send a short note to your manager.',
    notify: 'Tell each applicant the result of your review.',
    enrol: 'Register the companies the Expert Council approved and refuse the others.',
    data: 'Clean the monthly table, work out total exports and choose the true statements.',
    triage: 'Keep the request that is your duty and send the others to the right unit.',
    monit: 'Check five residents for November: contribution, quarterly report and annual audit. Decide what each one needs.',
    coi: 'Review four cases about conflicts of interest and reports from the hotline, and decide the right action for each.',
    recruit: 'Screen five résumés for a vacancy, assess the shortlist, organise interviews and propose one candidate.',
  };
  const NOTE_MIN = { reg: 40, data: 40, triage: 20, notify: 0, enrol: 20, monit: 40, coi: 40, recruit: 40 };
  // the steps of a task with live progress. They count only what the player did, never the right answers.
  function checklist(t) {
    const d = t.data, n = (list) => list.length, got = (list, map) => list.filter((_, i) => map[i]).length;
    const note = (min) => ({ label: wt('Write the note ({0} characters or more)', min), done: (d.note || '').trim().length >= min });
    const ask = (to, label) => ({ label: wt(label), done: d.asked?.[to] === 'answered', wait: d.asked?.[to] === 'sent' });
    if (t.kind === 'reg') {
      const back = d.apps.map((_, i) => i).filter((i) => ['doc', 'fix', 'refuse'].includes(d.marks[i]));
      return [ask('u6', 'Ask Control and Execution for the date of the letter'), { label: wt('Decide every application'), k: got(d.apps, d.marks), of: n(d.apps) },
        { label: wt('Write to every company you send back or refuse'), k: back.filter((i) => d.mails[i]).length, of: back.length, after: got(d.apps, d.marks) < n(d.apps) }, note(40)].map(fin);
    }
    if (t.kind === 'notify') return [{ label: wt('Choose a notice for every company'), k: got(d.apps, d.sent), of: n(d.apps) }].map(fin);
    if (t.kind === 'enrol') {
      const yes = d.apps.map((_, i) => i).filter((i) => d.marks[i] === 'grant'), no = d.apps.map((_, i) => i).filter((i) => d.marks[i] === 'refuse');
      return [{ label: wt('Decide every company'), k: got(d.apps, d.marks), of: n(d.apps) },
        { label: wt('Do the five things of point 19 for each company you register'), k: yes.filter((i) => Work.STEPS19.every((s) => d.steps[i]?.[s])).length, of: yes.length },
        { label: wt('Choose the ground for each refusal'), k: no.filter((i) => d.grounds[i]).length, of: no.length }, note(20)].map(fin);
    }
    if (t.kind === 'data') return [ask('u22', 'Ask IT Services Export for the missing value'), { label: wt('Mark the rows with problems'), done: Object.values(d.marks).some((v) => v && v !== 'ok') },
      { label: wt('Enter total exports'), done: d.answer != null }, { label: wt('Choose the true statements'), done: Object.values(d.picks).some(Boolean) }, note(40)].map(fin);
    if (t.kind === 'triage') return [{ label: wt('Decide every request'), k: got(d.list, d.marks), of: n(d.list) }, note(20)].map(fin);
    if (t.kind === 'monit') return [ask('u24', 'Ask Accounting about the unclear payment'), { label: wt('Decide every resident'), k: got(d.rows, d.marks), of: n(d.rows) }, note(40)].map(fin);
    if (t.kind === 'recruit') return [{ label: wt('Screen every résumé'), k: got(d.cvs, d.marks), of: n(d.cvs) }, { label: wt('Assess the shortlist'), done: d.scored, wait: d.asked.test === 'sent' },
      { label: wt('Organise interviews with the head of the unit'), done: d.talked, wait: d.asked.head === 'sent' }, { label: wt('Propose one candidate'), done: d.chosen != null }, note(40)].map(fin);
    if (t.kind === 'coi') return [ask('u7', 'Ask HR whether a declaration is on file'), { label: wt('Decide every case'), k: got(d.list, d.marks), of: n(d.list) }, note(40)].map(fin);
    return [];
  }
  const fin = (x) => (x.of != null ? { ...x, done: x.k >= x.of && !x.after } : x); // 'after': not done before the decisions it depends on
  function steps(t, preview) {
    const list = checklist(t), k = list.filter((x) => x.done).length;
    return `<section class="steps" aria-label="${wt('Steps')}"><div class="stephead"><b>${wt('Steps')}</b><span>${preview ? wt('{0} steps', list.length) : wt('{0} of {1} done', k, list.length)}</span></div>
      ${preview ? '' : `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${list.length}" aria-valuenow="${k}"><div style="width:${Math.round((100 * k) / Math.max(1, list.length))}%"></div></div>`}
      <ol>${list.map((x) => `<li class="${x.done ? 'done' : ''}">${x.label}${x.of != null && x.of > 0 ? ` <small>${x.k}/${x.of}</small>` : ''}${x.wait ? ` <small>${wt('waiting for the answer')}</small>` : ''}</li>`).join('')}</ol></section>`;
  }
  // the end of a task: what changed and what comes next
  function done(t, r) {
    const c = st(), d = t.data, cnt = (v) => Object.values(d.marks || {}).filter((x) => x === v).length;
    const what = t.kind === 'reg' ? wt('{0} sent to the Expert Council, {1} asked to fix the business plan, {2} asked to correct data, {3} refused.', cnt('send'), cnt('doc'), cnt('fix'), cnt('refuse'))
      : t.kind === 'notify' ? wt('{0} companies know the result.', d.apps.length)
      : t.kind === 'enrol' ? wt('{0} new residents are in the Unified Register, {1} refused.', cnt('grant'), cnt('refuse'))
      : t.kind === 'monit' ? wt('{0} residents in order, {1} reminded, measures proposed for {2}.', cnt('ok'), cnt('remind'), cnt('measures'))
      : t.kind === 'recruit' ? wt('{0} proposed for appointment as {1}. The General Director appoints.', d.cvs[d.chosen]?.name, posName(Work.position(d.post, d.vu)))
      : t.kind === 'coi' ? wt('{0} cases closed as fair, {1} answered with advice, {2} service investigations proposed.', cnt('ok'), cnt('advise'), cnt('investigate'))
      : wt('Your work is recorded in your profile.');
    const next = current(c);
    const score = c.perf.find((p) => p.task === t.id)?.score ?? r?.score;
    return `<section class="review good donecard"><h3>${wt('Approved by {0}', who(MANAGER))} · ${score}/100</h3><p>${what}</p>
      ${r ? `<ul class="parts">${Object.entries(r.parts).map(([k, v]) => `<li><b>${v}</b> ${wt({ accuracy: 'accuracy', teamwork: 'cooperation', deadline: 'deadline', document: 'document' }[k])}</li>`).join('')}</ul>` : ''}
      <div class="act">${next ? `<button class="go" data-task="${next.id}">${wt('Next task')}: ${wt(TITLE[next.kind])}</button>` : `<button class="go" data-app="cal">${wt('No more tasks today: open Calendar')}</button>`}<button class="txt" data-app="firms">${wt('See the companies')}</button></div></section>`;
  }
  const BRIEF = {
    reg: 'Five companies applied for resident status. Decide each file under Resolution 589: a complete file goes to the Expert Council, and you mark it if it waited more than 3 working days since acceptance (point 12). A business plan without a required part goes back for fixing within 5 working days (points 9 and 10); wrong data goes back for correction. If the 5 days passed and nothing was fixed, refuse (point 14). Do not ask for documents the Regulation does not require (point 10). One application came by letter without a date: ask Control and Execution for it.',
    monit: 'Resident Monitoring controls how residents meet their obligations (nizom duties 1, 3, 4). Check November for five residents. The contribution is due by 20 December (point 18); the portal has already calculated each sum. A quarterly report and the annual audit (due by 1 July) must be on file. Decide: in order; send a reminder (paid late, paid less, or a report missing); or propose measures to the head (nothing paid, or no annual audit, which are grounds of point 21; duty 5). One payment has no clear reference: ask Accounting. The rule for reminder or measures is a game interpretation.',
    recruit: 'HR collects and analyses résumés (duty 15), assesses candidates (duty 17), organises interviews with the head of the vacancy (duty 16) and prepares proposals for appointment (duty 2). The units\' nizom (section 4.2) chooses staff from experienced specialists with higher education and at least 3 years of work experience; the General Director appoints. Shortlist those who meet it, reject the others, run the assessment, ask the head of the unit for interviews, then propose the strongest candidate. The candidates are invented.',
    coi: 'Compliance analyses reports from the special channels (duty 18), gives explanations and recommendations (duty 19), starts service investigations (duty 28) and checks that conflict-of-interest decisions were impartial (duty 29). For each case choose: the decision was fair, close it; give advice and recommendations; or propose a service investigation. For the case about an undeclared relative, ask HR whether a declaration is on file. The cases are invented.',
    enrol: 'The Expert Council sent its conclusions. For each company with a positive conclusion, do the five things of point 19. For a negative one, refuse and choose the ground of point 14 from the conclusion.',
    data: 'Prepare the monthly table of resident indicators for the management briefing. Find the problems in the data, ask IT Services Export for the missing value, work out total exports and choose the true statements.',
    triage: 'Three requests came to your unit. Keep the one that is your duty and send the others to the unit whose regulation covers them.',
    notify: 'Your note was approved. Send each applicant the right notice: forwarded to the Expert Council, fix within 5 working days, or refused with the reason.',
  };
  function result(r, t) {
    const notes = r.notes.map(([k, i]) => wt(NOTE[k], i != null ? i + 1 : '')).filter(Boolean);
    return `<section class="review ${t.status === 'done' ? 'good' : 'bad'}"><h3>${t.status === 'done' ? wt('Approved by {0}', who(MANAGER)) : t.status === 'review' ? wt('With {0}', who(MANAGER)) : wt('{0} asks for a revision', who(MANAGER))}: ${r.score}/100</h3>
      <ul class="parts">${Object.entries(r.parts).map(([k, v]) => `<li><b>${v}</b> ${wt({ accuracy: 'accuracy', teamwork: 'cooperation', deadline: 'deadline', document: 'document' }[k])}</li>`).join('')}</ul>
      ${notes.length && t.status !== 'done' ? `<ul>${notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}</section>`;
  }
  const NOTE = {
    decision: 'Application {0}: check the decision again.', late: 'Application {0}: check whether it is over the target.', ask: 'You did not ask the other unit.', mail: 'Application {0}: the company was not told what to fix.',
    nodoc: 'Application {0}: you asked for a document the Regulation does not require (point 10).', badmail: 'Application {0}: the letter to the company says the wrong thing.',
    cv: 'Résumé {0}: check it against the requirement.', pick: 'Propose the strongest qualified candidate (assessment and interview).', test: 'Run the assessment first.',
    monit: 'Resident {0}: check what this resident needs.', coi: 'Case {0}: choose another action.',
    note: 'The note is too short.', enrol: 'Company {0}: the decision does not follow the conclusion.', steps: 'Company {0}: not all five things of point 19 are done.', ground: 'Company {0}: choose the ground from the conclusion, and do not register a refused company.', row: 'Row {0}: check the data problem.', total: 'Total exports are not right.', claims: 'Check the statements again.', route: 'Request {0}: wrong unit.', notice: 'Applicant {0}: wrong notice.',
  };
  const dis = (b) => (b ? ' disabled' : '');
  function regView(t, pro, locked) {
    const c = st(), d = t.data;
    const asked = d.asked.u6;
    let h = `<div class="act"><button class="opt" data-do="request" data-to="u6" data-t="${t.id}"${dis(locked || asked)}>${asked === 'answered' ? wt('Control and Execution answered') : asked ? wt('Waiting for Control and Execution') : wt('Ask Control and Execution for the date of the letter')} ${asked ? '' : mins('request')}</button>
      <button class="txt" data-do="wait"${dis(locked)}>${wt('Wait')} ${mins('wait')}</button></div>
      <p class="note">${wt('Tip: you can also walk to floor 6 and ask {0} in person. It takes {1} minutes.', who(PEOPLE.u6), Work.COST.talk)}</p>
      <div class="scroll"><table class="ostable apps"><thead><tr><th>#</th><th>${wt('Company')}</th><th>${wt('Accepted')}</th><th>${wt('Documents')}</th><th>${wt('TIN in form / charter')}</th><th>${wt('Decision')}</th><th>${wt('Over 3 working days')}</th><th>${wt('Company')}</th></tr></thead><tbody>`;
    d.apps.forEach((a, i) => {
      const f = c.firms[a.firm], m = d.marks[i] || '', diff = a.tin2 !== f.tin;
      const docs = ['form', 'plan', 'charter'].map((k) => `<span class="doc ${a.docs[k] ? 'y' : 'n'}${!pro && !a.docs[k] ? ' hint' : ''}">${a.docs[k] ? '✓' : '✗'} ${wt({ form: 'form', plan: 'business plan', charter: 'charter' }[k])}</span>`).join(' ')
        + (a.gap ? `<small>${wt('Business plan: no {0}', wt(a.gap))}</small>` : '')
        + (a.extra ? `<small class="${pro ? '' : 'hint'}">${wt('Not attached: {0}', wt(a.extra))}${pro ? '' : ' · ' + wt('is it required?')}</small>` : '')
        + (a.asked != null ? `<small class="${pro ? '' : 'hint'}">${wt('Asked to fix {0}, no answer', ago(a.asked, c))}</small>` : '');
      h += `<tr><td>${i + 1}</td><td><b>${esc(f.name)}</b><small>${wt(f.sector)} · ${wt('{0} staff', f.staff)}</small></td>
        <td>${a.sent == null ? `<em class="${pro ? '' : 'hint'}">${wt('by letter, no tracking entry')}</em>` : ago(a.sent, c)}</td><td>${docs}</td>
        <td><code>${f.tin}</code> / <code class="${diff && !pro ? 'hint' : ''}">${a.tin2}</code></td>
        <td><select data-mark="${i}" data-t="${t.id}"${dis(locked)} aria-label="${wt('Decision')} ${i + 1}"><option value="">—</option>${[['send', 'Send to the Expert Council'], ['doc', 'Ask to fix the business plan (5 working days)'], ['fix', 'Ask to correct the data'], ['refuse', 'Refuse (point 14)']].map(([v, n]) => `<option value="${v}"${m === v ? ' selected' : ''}>${wt(n)}</option>`).join('')}</select></td>
        <td><input type="checkbox" data-late="${i}" data-t="${t.id}"${d.late[i] ? ' checked' : ''}${dis(locked)} aria-label="${wt('Over 3 working days')} ${i + 1}"></td>
        <td>${m === 'doc' || m === 'fix' || m === 'refuse' ? `<button class="opt sm" data-do="request" data-to="firm" data-i="${i}" data-t="${t.id}"${dis(locked || d.mails[i])}>${d.mails[i] ? wt('Written') : wt('Write')} ${d.mails[i] ? '' : mins('request')}</button>` : ''}</td></tr>`;
    });
    return h + `</tbody></table></div><p class="note">${wt('Each change of a decision or a mark takes {0} minutes.', Work.cost(c, 'mark'))}</p>`;
  }
  function dataView(t, pro, locked) {
    const d = t.data, asked = d.asked.u22;
    let h = `<div class="act"><button class="opt" data-do="request" data-to="u22" data-t="${t.id}"${dis(locked || asked)}>${asked === 'answered' ? wt('IT Services Export answered') : asked ? wt('Waiting for IT Services Export') : wt('Ask IT Services Export for the missing value')} ${asked ? '' : mins('request')}</button><button class="txt" data-do="wait"${dis(locked)}>${wt('Wait')} ${mins('wait')}</button></div>
      <p class="note">${wt('Simulated data for practice. Exports in million US dollars.')}</p>
      <div class="scroll"><table class="ostable"><thead><tr><th>#</th><th>${wt('Region')}</th><th>${wt('Residents')}</th><th>${wt('Exports')}</th><th>${wt('Previous month')}</th><th>${wt('Jobs')}</th><th>${wt('Problem')}</th></tr></thead><tbody>`;
    d.rows.forEach((x, i) => {
      h += `<tr><td>${i + 1}</td><td>${wt(x.reg)}</td><td>${x.firms}</td><td>${x.exp == null ? `<em class="${pro ? '' : 'hint'}">${wt('empty')}</em>` : x.exp}</td><td>${x.prev}</td><td>${x.jobs}</td>
        <td><select data-mark="${i}" data-t="${t.id}"${dis(locked)}>${[['ok', 'No problem'], ['miss', 'Missing value'], ['unit', 'Wrong unit'], ['dup', 'Copied row']].map(([v, n]) => `<option value="${v}"${(d.marks[i] || 'ok') === v ? ' selected' : ''}>${wt(n)}</option>`).join('')}</select></td></tr>`;
    });
    h += `</tbody></table></div><label class="cvrow">${wt('Total exports of the 7 regions, million USD, after you correct the data')}<input type="number" step="0.1" data-answer="${t.id}" value="${d.answer ?? ''}"${dis(locked)}></label>
      <button class="opt sm" data-do="answer" data-t="${t.id}"${dis(locked)}>${wt('Save the total')} ${mins('mark')}</button>
      <fieldset class="pick"><legend>${wt('Which statements are true?')}</legend>${d.claims.map((cl, i) => `<label class="cvchk"><input type="checkbox" data-pick="${i}" data-t="${t.id}"${d.picks[i] ? ' checked' : ''}${dis(locked)}> ${esc(claim(cl[0]))}</label>`).join('')}</fieldset>`;
    return h;
  }
  // the statements are written in English by the rules; translate the patterns here
  function claim(s) {
    let m;
    if ((m = s.match(/^Exports rose against the previous month in (\d) of 7 regions\.$/))) return wt('Exports rose against the previous month in {0} of 7 regions.', m[1]);
    if ((m = s.match(/^(.+) has the largest exports\.$/))) return wt('{0} has the largest exports.', wt(m[1]));
    if (/^Exports fell in every region\.$/.test(s)) return wt('Exports fell in every region.');
    if ((m = s.match(/^(.+) exports more than all other regions together\.$/))) return wt('{0} exports more than all other regions together.', wt(m[1]));
    return s;
  }
  function triageView(t, pro, locked) {
    const d = t.data;
    return d.list.map((x, i) => {
      const s = SIT[x.c], m = d.marks[i] || '';
      return `<article class="letter"><h3>${wt('Request {0}', i + 1)}: ${esc(s.b)}</h3><p>“${esc(s.q)}”</p><small>${esc(who(s.n))}</small>
        <label class="cvrow">${wt('What do you do?')}<select data-mark="${i}" data-t="${t.id}"${dis(locked)}><option value="">—</option><option value="mine"${m === 'mine' ? ' selected' : ''}>${wt('It is our duty: we handle it')}</option>
        ${Work.UNITS.filter((u) => u.id !== st().dept).map((u) => `<option value="${u.id}"${m === u.id ? ' selected' : ''}>${wt('Send to')}: ${esc(nm(u.name))}</option>`).join('')}</select></label>
        ${!pro ? `<details><summary>${wt('Look up the duty')}</summary><p>${esc(s.niz)}</p></details>` : ''}</article>`;
    }).join('');
  }
  function notifyView(t, pro, locked) {
    const c = st(), d = t.data;
    return `<div class="scroll"><table class="ostable"><thead><tr><th>${wt('Company')}</th><th>${wt('Notice')}</th></tr></thead><tbody>${d.apps.map((a, i) => `<tr><td>${esc(c.firms[a.firm].name)}</td>
      <td><select data-notice="${i}" data-t="${t.id}"${dis(locked)}><option value="">—</option>${[['send', 'Your file went to the Expert Council'], ['doc', 'Please fix the business plan within 5 working days'], ['fix', 'Please correct your data'], ['refuse', 'Your application is refused, with the reason']].map(([v, n]) => `<option value="${v}"${d.sent[i] === v ? ' selected' : ''}>${wt(n)}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div>`;
  }
  function enrolView(t, pro, locked) {
    const c = st(), d = t.data;
    const STEP = { register: 'Entry in the Unified Register', certificate: 'Certificate of resident status', tax: 'Notice to the State Tax Committee', customs: 'Notice to the State Customs Committee', bank: 'Notice to the company\'s bank' };
    const GROUND = { list: 'Business plan outside the list of activities', outdated: 'Outdated or not promising direction', defects: 'Defects not fixed in time', debts: 'Unpaid obligations to the Technopark' };
    return d.apps.map((a, i) => {
      const f = c.firms[a.firm], m = d.marks[i] || '', s = d.steps[i] || {};
      return `<article class="letter"><h3>${esc(f.name)}</h3><p>${wt('Expert Council conclusion')}: <b>${a.ok ? wt('positive') : wt('negative')}</b>${a.ok ? '' : ' · ' + wt(GROUND[a.ground])}</p>
        <label class="cvrow">${wt('Decision')}<select data-mark="${i}" data-t="${t.id}"${dis(locked)}><option value="">—</option><option value="grant"${m === 'grant' ? ' selected' : ''}>${wt('Grant resident status')}</option><option value="refuse"${m === 'refuse' ? ' selected' : ''}>${wt('Refuse')}</option></select></label>
        ${m === 'grant' ? `<fieldset class="pick"><legend>${wt('Point 19, within 3 working days')}</legend>${Work.STEPS19.map((k) => `<label class="cvchk"><input type="checkbox" data-step="${k}" data-i="${i}" data-t="${t.id}"${s[k] ? ' checked' : ''}${dis(locked)}> ${wt(STEP[k])}</label>`).join('')}</fieldset>` : ''}
        ${m === 'refuse' ? `<label class="cvrow">${wt('Ground of point 14')}<select data-ground="${i}" data-t="${t.id}"${dis(locked)}><option value="">—</option>${Work.GROUNDS.map((k) => `<option value="${k}"${d.grounds[i] === k ? ' selected' : ''}>${wt(GROUND[k])}</option>`).join('')}</select></label>` : ''}</article>`;
    }).join('');
  }
  function monitView(t, pro, locked) {
    const c = st(), d = t.data, asked = d.asked.u24;
    let h = `<div class="act"><button class="opt" data-do="request" data-to="u24" data-t="${t.id}"${dis(locked || asked)}>${asked === 'answered' ? wt('Accounting answered') : asked ? wt('Waiting for Accounting') : wt('Ask Accounting about the unclear payment')} ${asked ? '' : mins('request')}</button><button class="txt" data-do="wait"${dis(locked)}>${wt('Wait')} ${mins('wait')}</button></div>
      <p class="note">${wt('Reporting month: November. Contribution due by 20 December. Sums in million UZS, calculated by the portal.')}</p>
      <div class="scroll"><table class="ostable"><thead><tr><th>#</th><th>${wt('Resident')}</th><th>${wt('Due')}</th><th>${wt('Paid')}</th><th>${wt('Paid on')}</th><th>${wt('Quarterly report')}</th><th>${wt('Annual audit')}</th><th>${wt('Decision')}</th></tr></thead><tbody>`;
    d.rows.forEach((x, i) => {
      const f = c.firms[x.firm], m = d.marks[i] || '';
      const late = x.day != null && x.day > 20, short = x.paid != null && x.paid < x.due;
      h += `<tr><td>${i + 1}</td><td><b>${esc(f.name)}</b><small>${wt(f.sector)} · TIN ${f.tin}</small></td><td>${x.due}</td>
        <td class="${!pro && (short || x.paid === 0) ? 'hint' : ''}">${x.paid == null ? `<em class="${pro ? '' : 'hint'}">${wt('unclear reference')}</em>` : x.paid}</td>
        <td class="${!pro && late ? 'hint' : ''}">${x.day == null ? '—' : wt('{0} December', x.day)}</td>
        <td>${x.report ? '✓ ' + wt('on file') : `<span class="doc n${pro ? '' : ' hint'}">✗ ${wt('missing')}</span>`}</td>
        <td>${x.audit ? '✓ ' + wt('on file') : `<span class="doc n${pro ? '' : ' hint'}">✗ ${wt('not sent by 1 July')}</span>`}</td>
        <td><select data-mark="${i}" data-t="${t.id}"${dis(locked)}><option value="">—</option>${[['ok', 'In order'], ['remind', 'Send a reminder'], ['measures', 'Propose measures to the head']].map(([v, n]) => `<option value="${v}"${m === v ? ' selected' : ''}>${wt(n)}</option>`).join('')}</select></td></tr>`;
    });
    return h + `</tbody></table></div>`;
  }
  // ---- résumés: the HR workspace (task view and the Résumés app use the same cards)
  const EDU = { master: 'Master\'s degree', bachelor: 'Bachelor\'s degree', college: 'College diploma (no higher education)' };
  function cvCard(t, cv, i, locked, pro) {
    const d = t.data, m = d.marks[i] || '', chosen = d.chosen === i;
    return `<article class="cv${chosen ? ' chosen' : ''}"><header><span class="cvface" aria-hidden="true">${esc(cv.name[0])}</span><div><b>${esc(cv.name)}</b><small>${wt('Résumé {0}', i + 1)}</small></div></header>
      <dl><dt>${wt('Education')}</dt><dd class="${!pro && cv.edu === 'college' ? 'hint' : ''}">${wt(EDU[cv.edu])}, ${wt(cv.study)}</dd>
      <dt>${wt('Work experience')}</dt><dd class="${!pro && cv.years < 3 ? 'hint' : ''}">${cv.years === 1 ? wt('1 year') : wt('{0} years', cv.years)}</dd>
      <dt>${wt('English')}</dt><dd>${cv.english}</dd>
      ${d.scored && m === 'short' ? `<dt>${wt('Assessment')}</dt><dd><b>${cv.test}</b>/100</dd>` : ''}
      ${d.talked && m === 'short' ? `<dt>${wt('Interview with the head')}</dt><dd>${'★'.repeat(cv.talk)}${'☆'.repeat(5 - cv.talk)}</dd>` : ''}</dl>
      ${locked ? '' : `<div class="cvact"><select data-mark="${i}" data-t="${t.id}" aria-label="${wt('Résumé {0}', i + 1)}"><option value="">—</option><option value="short"${m === 'short' ? ' selected' : ''}>${wt('Shortlist')}</option><option value="reject"${m === 'reject' ? ' selected' : ''}>${wt('Reject')}</option></select>
        ${m === 'short' && d.talked ? `<button class="opt sm${chosen ? ' on' : ''}" data-choose="${i}" data-t="${t.id}" aria-pressed="${chosen}">${chosen ? '✓ ' + wt('Proposed') : wt('Propose this candidate')}</button>` : ''}</div>`}</article>`;
  }
  function recruitView(t, pro, locked) {
    const d = t.data, u = Work.unit(d.vu), p = Work.position(d.post, d.vu);
    const req = u.nizom?.req;
    return `<section class="vacancy"><h3>${wt('Vacancy')}: ${esc(posName(p))}</h3><p>${esc(nm(u.name))} · ${wt('Floor {0}', u.floor)}</p>
        <p class="note">${wt('Requirement: higher education and at least 3 years of work experience (section 4.2 of the unit\'s nizom). The General Director appoints.')}</p>
        ${req ? `<details><summary>${wt('Original text')}</summary><p lang="uz">${esc(req)}</p></details>` : ''}</section>
      <div class="act"><button class="opt" data-do="request" data-to="test" data-t="${t.id}"${dis(locked || d.asked.test)}>${d.scored ? wt('Assessment done') : d.asked.test ? wt('Assessment running') : wt('Run the assessment for the shortlist')} ${d.asked.test ? '' : mins('request')}</button>
      <button class="opt" data-do="request" data-to="head" data-t="${t.id}"${dis(locked || d.asked.head)}>${d.talked ? wt('Interviews done') : d.asked.head ? wt('Interviews arranged') : wt('Ask the head of the unit for interviews')} ${d.asked.head ? '' : mins('request')}</button>
      <button class="txt" data-do="wait"${dis(locked)}>${wt('Wait')} ${mins('wait')}</button></div>
      <div class="cvgrid">${d.cvs.map((cv, i) => cvCard(t, cv, i, locked, pro)).join('')}</div>`;
  }
  function resumes() {
    const c = st(), open = c.tasks.filter((t) => t.kind === 'recruit' && t.status !== 'done');
    if (!open.length) return `<h2>${wt('Résumés')}</h2><p class="note">${wt('No open vacancies. Résumés come with a recruitment task.')}</p>`;
    return `<h2>${wt('Résumés')}</h2>` + open.map((t) => `<p class="meta">${wt('Vacancy')}: ${esc(posName(Work.position(t.data.vu && t.data.post, t.data.vu)))} · ${esc(nm(Work.unit(t.data.vu).name))} · <button class="link" data-task="${t.id}">${wt('Open the task')}</button></p>
      <div class="cvgrid">${t.data.cvs.map((cv, i) => cvCard(t, cv, i, t.status === 'new' || /review|done/.test(t.status), c.mode === 'pro')).join('')}</div>`).join('');
  }
  const CASE = {
    declared: 'A chief manager declared that a company applying for residency belongs to a relative, and the file was given to a colleague. The applicant asks whether the decision was impartial.',
    hidden: 'A colleague noticed that a chief manager reviewed the file of a company owned by a relative. The file shows no declaration of interest.',
    gift: 'A supplier offered an employee an expensive gift a week before a purchase. The employee refused and asks what to do next.',
    question: 'An employee asks whether working part-time as a consultant for a resident company is allowed.',
    pressure: 'A message through the hotline says that an applicant was asked for money to speed up a file.',
  };
  function coiView(t, pro, locked) {
    const d = t.data, asked = d.asked.u7;
    return `<div class="act"><button class="opt" data-do="request" data-to="u7" data-t="${t.id}"${dis(locked || asked)}>${asked === 'answered' ? wt('HR answered') : asked ? wt('Waiting for HR') : wt('Ask HR whether a declaration is on file')} ${asked ? '' : mins('request')}</button><button class="txt" data-do="wait"${dis(locked)}>${wt('Wait')} ${mins('wait')}</button></div>`
      + d.list.map((x, i) => `<article class="letter"><h3>${wt('Case {0}', i + 1)} · ${esc(nm(Work.unit(x.unit).name))}</h3><p>${wt(CASE[x.kind])}</p>
        ${x.kind === 'hidden' && asked === 'answered' ? `<p class="flashin">${wt('HR: no declaration of interest from this employee is on file.')}</p>` : ''}
        <label class="cvrow">${wt('Action')}<select data-mark="${i}" data-t="${t.id}"${dis(locked)}><option value="">—</option>${[['ok', 'The decision was fair: close the case'], ['advise', 'Give explanations and recommendations'], ['investigate', 'Propose a service investigation']].map(([v, n]) => `<option value="${v}"${d.marks[i] === v ? ' selected' : ''}>${wt(n)}</option>`).join('')}</select></label></article>`).join('');
  }
  // ---- Mail
  const BODY = {
    welcome: (m, c) => wt('Welcome to {0}, {1}. Your first task is in Tasks. Our stand-up is at 09:30 in the meeting room, lunch at 13:00. Ask me if anything is unclear.', unitName(c.dept), c.display),
    task: (m, c) => { const t = c.tasks.find((x) => x.id === m.x.task); return t ? wt('New task: {0}. Due {1}.', wt(TITLE[t.kind]), when(t.due)) : ''; },
    date: (m, c) => wt('The letter of {0} was registered {1}.', c.firms[c.tasks.find((x) => x.id === m.x.task).data.apps[m.x.app].firm].name, ago(m.x.day, c)),
    value: (m) => wt('The missing export value is {0} million USD.', m.x.value),
    reply: (m, c) => wt('Thank you. We will send the corrected papers to {0}.', unitName(c.dept)),
    approved: (m) => wt('Approved. Score {0} of 100, +{1} XP. Thank you.', m.x.score, m.x.xp),
    revise: (m) => wt('Please revise, score {0} of 100.', m.x.score) + ' ' + m.x.notes.map(([k, i]) => wt(NOTE[k], i != null ? i + 1 : '')).join(' '),
    scores: () => wt('The assessment of the shortlist is done. The scores are on the résumés.'),
    interviews: (m) => wt('The head of {0} met the shortlisted candidates. The ratings are on the résumés.', unitName(m.x.unit)),
    payment: (m, c) => wt('The payment of {0} came in: {1} million UZS on {2} December.', c.firms[m.x.firm].name, m.x.sum, m.x.day),
    declaration: () => wt('We checked the personnel file: there is no declaration of interest from this employee.'),
    conclusion: (m) => wt('The Expert Council has reviewed the business plans: {0} positive, {1} negative. The conclusions are in your new task.', m.x.yes, m.x.no),
  };
  const SUBJ = { scores: 'Assessment results', interviews: 'Interview results', payment: 'Payment found', declaration: 'Declaration of interest', conclusion: 'Expert Council conclusions', welcome: 'Welcome', task: 'New task', date: 'Date of the letter', value: 'Missing value', reply: 'Reply from a company', approved: 'Approved', revise: 'Revision needed' };
  function mail() {
    const c = st(), m = openMail && c.mail.find((x) => x.id === openMail);
    const list = `<ul class="inbox">${c.mail.map((x) => `<li><button class="${x.read ? '' : 'unread'}" data-mail="${x.id}"${x.id === openMail ? ' aria-current="true"' : ''}><b>${ico(x.from === 'firm' ? 'firms' : x.from === 'manager' ? 'me' : x.from === 'council' ? 'law' : 'users')}${esc(fromName(x, c))}</b><span>${wt(SUBJ[x.kind])}</span><small>${when(x)}</small></button></li>`).join('')}</ul>`;
    const view = m ? `<article class="msg"><h3>${wt(SUBJ[m.kind])}</h3><small>${esc(fromName(m, c))} · ${when(m)}</small><p>${esc(BODY[m.kind](m, c))}</p>${m.x.task ? `<button class="opt sm" data-task="${m.x.task}">${wt('Open the task')}</button>` : ''}</article>` : `<p class="note">${wt('Choose a message.')}</p>`;
    return `<h2>${wt('Mail')}</h2><div class="split">${list}${view}</div>`;
  }
  // ---- Companies
  const FSTATUS = { applicant: 'Applicant', council: 'At the Expert Council', waiting: 'Waiting for papers', resident: 'Resident', refused: 'Refused' };
  const FLOG = { applied: 'applied', 'asked-doc': 'asked for a document', 'asked-fix': 'asked to correct data', council: 'file sent to the Expert Council', waiting: 'waiting for papers', notified: 'notified', 'told-refusal': 'told the reason of refusal', resident: 'entered in the register', refused: 'refused' };
  function firms() {
    const c = st(), list = Object.values(c.firms);
    if (!list.length) return `<h2>${wt('Companies')}</h2><p class="note">${wt('No companies yet. They appear when your tasks bring them in.')}</p>`;
    return `<h2>${wt('Companies')}</h2><p class="note">${wt('Invented companies of your game.')}</p><div class="scroll"><table class="ostable"><thead><tr><th>${wt('Company')}</th><th>${wt('Sector')}</th><th>TIN</th><th>${wt('Status')}</th><th>${wt('Trust')}</th><th>${wt('History')}</th></tr></thead><tbody>
      ${list.map((f) => `<tr><td><b>${esc(f.name)}</b><small>${wt('{0} staff', f.staff)}</small></td><td>${wt(f.sector)}</td><td><code>${f.tin}</code></td><td>${wt(FSTATUS[f.status] || f.status)}</td><td>${f.trust}</td><td>${f.log.map((l) => wt('Day {0}', l.day) + ': ' + wt(FLOG[l.t] || l.t)).join('<br>')}</td></tr>`).join('')}</tbody></table></div>`;
  }
  // ---- Calendar
  function cal() {
    const c = st(), now = Work.stamp(c.clock);
    const items = [...c.cal.filter((x) => x.day >= c.clock.day).map((x) => ({ ...x, at: x.day * 1440 + x.min, cal: true })), ...c.tasks.filter((t) => t.status !== 'done').map((t) => ({ what: 'due', t, day: t.due.day, min: t.due.min, at: Work.stamp(t.due) }))].sort((a, b) => a.at - b.at);
    return `<h2>${wt('Calendar')}</h2><ul class="agenda">${items.map((x) => {
      const near = x.cal && !x.done && x.day === c.clock.day && Math.abs(c.clock.min - x.min) <= 45;
      const name = x.what === 'due' ? wt('Deadline: {0}', wt(TITLE[x.t.kind])) : x.what === 'lunch' ? wt('Lunch in the kitchen') : wt('Stand-up in the meeting room');
      return `<li class="${x.done ? 'done' : ''}">${ico(x.what === 'due' ? 'clock' : x.what === 'lunch' ? 'coffee' : 'users')}<time>${when(x)}</time><span>${name}</span>${near ? `<button class="opt sm" data-do="meet" data-id="${x.id}">${x.what === 'lunch' ? wt('Go to lunch') : wt('Join')} ${mins(x.what === 'lunch' ? 'lunch' : 'meet')}</button>` : x.done ? `<small>${wt('done')}</small>` : x.cal && x.at < now ? `<small>${wt('missed')}</small>` : ''}</li>`;
    }).join('')}</ul><div class="act"><button class="txt" data-do="endday">${wt('Finish the working day')}</button></div>`;
  }
  // ---- Regulations
  function lib() {
    const text = (u) => nm(u.name) + ' ' + duty(u).sum + ' ' + (duty(u).clause || '') + (u.nizom ? ' ' + u.nizom.title + ' ' + u.nizom.duties.join(' ') : '');
    const list = Work.UNITS.filter((u) => !q || text(u).toLowerCase().includes(q.toLowerCase()));
    return `<h2>${wt('Regulations')}</h2><p class="note">${Work.UNITS.some((u) => u.nizom) ? wt('37 unit regulations, original Uzbek text.') : wt('37 unit regulations. Six have their original clause in the game; the others show a short game summary. Translations and drafts need review by Legal.')}</p>
      <label class="cvrow">${wt('Search')}<input type="search" data-q value="${esc(q)}"></label><div class="libgrid">${list.map(dutyCard).join('')}</div>`;
  }
  // ---- Profile
  function me() {
    const c = st(), pr = Work.promotion(c), avg = c.perf.length ? Math.round(c.perf.reduce((s, x) => s + x.score, 0) / c.perf.length) : null;
    return `<h2>${wt('Profile')}</h2><div class="split">${Career.card(c)}<div>
      <ul class="facts"><li><b>${c.xp}</b> XP</li><li><b>${fmt(c.earned)}</b> ${wt('credits earned')}</li><li><b>${avg ?? '—'}</b> ${wt('average score')}</li><li><b>${c.perf.length}</b> ${wt('tasks done')}</li></ul>
      <h3>${wt('Skills')}</h3><ul class="facts">${Object.entries(c.skills).map(([k, v]) => `<li><b>${v}</b> ${wt({ law: 'regulations', data: 'data', comms: 'communication', docs: 'documents' }[k])}</li>`).join('')}</ul>
      <h3>${wt('Next position')}</h3>${pr ? `<p>${esc(posName(Work.position(pr.next, c.dept)))}: ${wt('{0} of {1} XP, average of the last three tasks {2}, needs 75.', pr.xp, pr.need, pr.avg)}${Work.position(pr.next, c.dept).exclusive ? ' ' + wt('A head of unit is appointed, not promoted by points.') : ''}</p><button class="go" data-do="promote"${pr.ready ? '' : ' disabled'}>${wt('Apply for promotion')}</button>` : `<p>${wt('You hold the highest position.')}</p>`}
      <h3>${wt('Career history')}</h3><ul class="agenda">${c.history.slice().reverse().slice(0, 12).map((h) => `<li><time>${wt('Day {0}', h.day)}</time><span>${h.t === 'hired' ? wt('Hired as {0}', posName(Work.position(h.pos, c.dept))) : h.t === 'promoted' ? wt('Promoted to {0}', posName(Work.position(h.pos, c.dept))) : wt('Working day closed: {0} tasks, +{1} credits', h.done, h.pay)}</span></li>`).join('')}</ul>
      <div class="act"><button class="txt" data-os="menu">${wt('Main menu')}</button></div></div></div>`;
  }
  // ---- events
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset, c = st();
    if (d.app) { app = d.app; openTask = openMail = null; return draw(); }
    if (d.task) { app = 'tasks'; openTask = d.task; return draw(); }
    if (d.mail) { openMail = d.mail; act({ type: 'read', id: d.mail }); return; }
    if (d.os === 'close') return box.close();
    if (d.os === 'tasks') { openTask = null; return draw(); }
    if (d.os === 'menu') { box.close(); return Career.menu(); }
    if (d.os === 'break') return act({ type: 'coffee' });
    if (d.choose != null) return act({ type: 'choose', task: d.t, i: +d.choose });
    if (d.do === 'promote') { if (Work.promote(c)) { flash = wt('Promoted to {0}', posName(Work.posOf(c))); Sound.play('solved'); save(); } return draw(); }
    if (d.do === 'open') return act({ type: 'open', task: d.t });
    if (d.do === 'wait') return act({ type: 'wait' });
    if (d.do === 'endday') return act({ type: 'endday' });
    if (d.do === 'meet') return act({ type: 'meet', id: d.id });
    if (d.do === 'request') return act({ type: 'request', task: d.t, to: d.to, i: d.i != null ? +d.i : undefined });
    if (d.do === 'submit') {
      const n = box.querySelector(`[data-note="${d.t}"]`);
      if (n) Work.act(c, { type: 'write', task: d.t, value: n.value, quiet: true });
      const t = c.tasks.find((x) => x.id === d.t);
      if (t && Work.missing(t)) {
        const step = checklist(t).find((x) => !x.done && x.of != null);
        bad = true;
        flash = wt('Not yet: {0}.', step ? step.label + ` (${step.k}/${step.of})` : wt('decide every item first'));
        return draw();
      }
      return act({ type: 'submit', task: d.t });
    }
    if (d.do === 'answer') return act({ type: 'answer', task: d.t, value: box.querySelector(`[data-answer="${d.t}"]`).value });
  });
  box.addEventListener('change', (e) => {
    const x = e.target, d = x.dataset;
    if (d.mark != null) act({ type: 'mark', task: d.t, i: +d.mark, value: x.value });
    else if (d.late != null) act({ type: 'late', task: d.t, i: +d.late, value: x.checked });
    else if (d.pick != null) act({ type: 'pick', task: d.t, i: +d.pick, value: x.checked });
    else if (d.notice != null) act({ type: 'notice', task: d.t, i: +d.notice, value: x.value });
    else if (d.step != null) act({ type: 'step', task: d.t, i: +d.i, key: d.step, value: x.checked });
    else if (d.ground != null) act({ type: 'ground', task: d.t, i: +d.ground, value: x.value });
  });
  box.addEventListener('input', (e) => {
    if (e.target.matches('[data-q]')) {
      q = e.target.value;
      const at = e.target.selectionStart;
      draw();
      const i = box.querySelector('[data-q]');
      i.focus();
      i.setSelectionRange(at, at);
    } else if (e.target.dataset.note) {
      Work.act(st(), { type: 'write', task: e.target.dataset.note, value: e.target.value, quiet: true }); // a draft is kept without time
      const cnt = box.querySelector('[data-count]'), need = +cnt?.dataset.count, len = e.target.value.trim().length;
      if (cnt) { cnt.textContent = wt('{0} of {1} characters', len, need); cnt.classList.toggle('ok', len >= need); }
      // the steps follow at once, without a redraw that would move the cursor
      const t = st().tasks.find((x) => x.id === e.target.dataset.note), list = t ? checklist(t) : [], k = list.filter((x) => x.done).length;
      box.querySelectorAll('.steps li').forEach((li, i) => list[i] && li.classList.toggle('done', list[i].done));
      const head = box.querySelector('.stephead span'), fill = box.querySelector('.steps .bar div'), tb = box.querySelector('.taskbar span');
      if (head) head.textContent = wt('{0} of {1} done', k, list.length);
      if (fill) fill.style.width = Math.round((100 * k) / Math.max(1, list.length)) + '%';
      if (tb) tb.textContent = k < list.length ? wt('{0} of {1} steps done', k, list.length) : wt('All steps done');
    }
  });
  box.addEventListener('close', () => { save(); hud(); });
  document.addEventListener('language', draw);
  return { open, draw, dutyCard, duty, posName, close: () => box.open && box.close(), get isOpen() { return box.open; } };
})();
