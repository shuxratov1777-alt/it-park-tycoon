// ---- CAREER. The player as an employee of IT-Park: main menu, registration, avatar, ID card.
// The rules are in js/work-rules.js (Work), the computer is js/workos.js (WorkOS). The career is
// saved in S.career, so it is saved and loaded with the rest of the game.
const Career = (() => {
  const box = document.createElement('dialog');
  box.id = 'career';
  box.setAttribute('aria-label', 'IT-Park career');
  document.body.append(box);
  const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const nm = (row) => byLang(row);
  const st = () => S.career || null;
  const on = () => !!st();
  // ---- the avatar: the same 3D people as everybody else (js/folk.js), with the player's choices
  const HAIRS = { f: ['l', 'w', 'k', 'b', 'u', 'r'], m: ['s', 'c'] };
  const HAIR_COL = ['#2a1f1b', '#3d2b22', '#6b4a32', '#a77b52', '#d8c9b8'];
  const SKIN = ['#f2cfb4', '#f0c8aa', '#e6b897', '#deae8a', '#c99572', '#9c6b4e'];
  const CLOTH = ['#2d3f56', '#2b3138', '#4a4f57', '#33524c', '#7a3b47', '#8b7460', '#dfe6ec', '#7f8fa0'];
  const WEAR = ['jacket', 'shirt', 'knit'];
  const defLook = () => ({ female: false, hair: 's', hc: 0, skin: 1, glasses: false, beard: false, wear: 'jacket', cloth: 0 });
  function style(l) {
    const look = l.hair + (l.glasses ? 'g' : '') + (!l.female && l.beard ? 'd' : '') + (l.hc === 4 ? 'y' : l.hc === 3 ? 'f' : '');
    return { look, hair: HAIR_COL[l.hc], tone: SKIN[l.skin], wear: l.wear, cloth: CLOTH[l.cloth], pin: 'badge', key: JSON.stringify(l) };
  }
  const portrait = (l) => Crew.shot(900, !!l.female, 'employee', style(l)) || '<span class="noface" aria-hidden="true">' + esc((draft.first || '?')[0]) + '</span>';
  // ---- registration form state (not saved until the card is made)
  let draft = null, step = 0;
  function startDraft() {
    const list = Work.positionsOf('u0');
    draft = { first: '', last: '', display: '', look: defLook(), dept: 'u0', pos: (list.filter((p) => !p.exclusive).sort((a, b) => (b.count || 0) - (a.count || 0))[0] || list[0]).id, mode: 'casual' };
    step = 0;
  }
  // ---- screens
  function page(h) {
    box.innerHTML = '<div class="cv">' + h + '</div>';
    Icons.decorate(box, [
      ['[data-cv=continue] b', 'work'], ['[data-cv=new] b', 'id'], ['[data-cv=tower] b', 'tower'], ['[data-cv=training] b', 'learn'],
      ['.cvmenu details > summary', 'gear'], ['[data-cv=next]', 'next', 'end'], ['[data-cv=back]', 'back'], ['[data-cv=menu]', 'back'],
      ['[data-cv=walk]', 'walk'], ['[data-cv=os]', 'monitor'],
    ]);
    if (!box.open) box.showModal();
    box.querySelector('[autofocus]')?.focus();
  }
  function menu() {
    const c = st();
    page(
      `<header class="cvtop"><img src="assets/logo-light.svg" alt="IT Park Uzbekistan"><h2>${wt('IT-Park Simulator')}</h2><p>${wt('Work inside the IT-Park tower as an employee, or run the tower as before.')}</p></header>
      <div class="cvmenu">
      ${c ? `<button class="go" data-cv="continue" autofocus><b>${wt('Continue career')}</b><span>${esc(c.display)} · ${nm(Work.unit(c.dept).name)} · ${wt('Day {0}', c.clock.day)}</span></button>` : ''}
      <button class="${c ? 'opt' : 'go'}" data-cv="new"${c ? '' : ' autofocus'}><b>${wt('New career')}</b><span>${wt('Register, choose your unit and position, get your ID card')}</span></button>
      <button class="opt" data-cv="tower"><b>${wt('Founder desk and tower')}</b><span>${wt('The classic game: 65 founders, five floors, building')}</span></button>
      <button class="opt" data-cv="training"><b>${wt('Training')}</b><span>${wt('Learn the duties of the units from their regulations')}</span></button>
      <details class="fold"><summary>${wt('Settings and credits')}</summary>
        <label class="cvrow"${ENGLISH_ONLY ? ' hidden' : ''}>${wt('Language')} <select data-cvlang>${[[0, 'English'], [1, 'O‘zbekcha'], [3, 'Ўзбекча'], [2, 'Русский']].map(([v, n]) => `<option value="${v}"${v === LANG ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <p class="note">${wt('Multiplayer is planned, not built yet: see MULTIPLAYER.md. Positions in the career are game titles, not the official staff list. Companies, colleagues and numbers in tasks are invented. Duties come from the unit regulations listed in SOURCES.md. This is not legal advice.')}</p>
      </details>
      </div>`,
    );
  }
  const pick = (name, list, cur, label) =>
    `<fieldset class="pick"><legend>${label}</legend>${list.map(([v, t, sw]) => `<label${sw ? ` style="--sw:${sw}"` : ''}${sw ? ' class="sw"' : ''}><input type="radio" name="${name}" value="${v}"${String(v) === String(cur) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`;
  function register() {
    const d = draft, l = d.look, steps = [wt('About you'), wt('Appearance'), wt('Your work'), wt('ID card')];
    const head = `<ol class="cvsteps">${steps.map((s, i) => `<li${i === step ? ' aria-current="step"' : ''}${i < step ? ' class="done"' : ''}>${s}</li>`).join('')}</ol>`;
    let body = '';
    if (step === 0)
      body = `<h2>${wt('About you')}</h2>
        <label class="cvrow">${wt('First name')}<input data-f="first" maxlength="30" value="${esc(d.first)}" autocomplete="given-name" autofocus required></label>
        <label class="cvrow">${wt('Last name')}<input data-f="last" maxlength="30" value="${esc(d.last)}" autocomplete="family-name"></label>
        <label class="cvrow">${wt('Name on your card and in chat')}<input data-f="display" maxlength="30" value="${esc(d.display)}" placeholder="${esc(d.first)}"></label>
        <label class="cvrow"${ENGLISH_ONLY ? ' hidden' : ''}>${wt('Language')} <select data-cvlang>${[[0, 'English'], [1, 'O‘zbekcha'], [3, 'Ўзбекча'], [2, 'Русский']].map(([v, n]) => `<option value="${v}"${v === LANG ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <p class="note">${wt('Use any name. It stays in this browser.')}</p>`;
    if (step === 1)
      body = `<h2>${wt('Appearance')}</h2><div class="avatar"><div class="face" id="cvFace">${portrait(l)}</div><div class="picks">
        ${pick('female', [[0, wt('Figure A')], [1, wt('Figure B')]], +l.female, wt('Figure'))}
        ${pick('hair', HAIRS[l.female ? 'f' : 'm'].map((h) => [h, wt({ s: 'Short', c: 'Curls', l: 'Long', w: 'Wavy', k: 'Long curls', b: 'Bob', u: 'Tied up', r: 'Headscarf' }[h])]), l.hair, wt('Hairstyle'))}
        ${pick('hc', HAIR_COL.map((c, i) => [i, wt(['Black', 'Dark brown', 'Brown', 'Fair', 'Grey'][i]), c]), l.hc, wt('Hair colour'))}
        ${pick('skin', SKIN.map((c, i) => [i, wt('Tone {0}', i + 1), c]), l.skin, wt('Skin tone'))}
        ${pick('wear', WEAR.map((w) => [w, wt({ jacket: 'Business suit', shirt: 'Shirt', knit: 'Business casual' }[w])]), l.wear, wt('Clothes'))}
        ${pick('cloth', CLOTH.map((c, i) => [i, wt('Colour {0}', i + 1), c]), l.cloth, wt('Colour'))}
        <label class="cvchk"><input type="checkbox" data-l="glasses"${l.glasses ? ' checked' : ''}> ${wt('Glasses')}</label>
        ${l.female ? '' : `<label class="cvchk"><input type="checkbox" data-l="beard"${l.beard ? ' checked' : ''}> ${wt('Beard')}</label>`}
        </div></div>`;
    if (step === 2) {
      const u = Work.unit(d.dept), byFloor = {};
      Work.UNITS.forEach((x) => (byFloor[x.floor] ||= []).push(x));
      body = `<h2>${wt('Your work')}</h2>
        <label class="cvrow">${wt('Unit')}<select data-f="dept">${Object.entries(byFloor).map(([f, list]) => `<optgroup label="${wt('Floor {0}', f)}">${list.map((x) => `<option value="${x.id}"${x.id === d.dept ? ' selected' : ''}>${esc(nm(x.name))}${x.deep !== 'triage' ? ' ★' : ''}</option>`).join('')}</optgroup>`).join('')}</select></label>
        <div class="duty">${WorkOS.dutyCard(u, { open: false })}</div>
        <p class="note">★ ${wt('Units with a full professional task. Other units start with request triage.')}</p>
        ${pick('pos', Work.positionsOf(d.dept).map((p) => [p.id, esc(WorkOS.posName(p)) + (p.count ? ` <small>× ${p.count}</small>` : '')]), d.pos, wt('Position'))}
        <p class="note">${u.pos ? wt('The posts of this unit from its regulation. In a single game every post is open; in multiplayer a head needs approval.') : wt('Game titles, not checked against the IT-Park staff list. In a single game every position is open; in multiplayer a head needs approval.')}</p>
        ${pick('mode', [['casual', wt('Casual: hints on the screen')], ['pro', wt('Professional: raw documents, no hints')]], d.mode, wt('Difficulty'))}`;
    }
    if (step === 3) body = `<h2>${wt('Your ID card')}</h2>${card({ ...d, display: d.display || d.first, id: d.id || (d.id = 'IP-' + String(Math.floor(100000 + Math.random() * 899999))), hired: 1 })}<p class="note">${wt('Your desk is on floor {0}. Take the lift from the lobby.', Work.unit(d.dept).floor)}</p>`;
    page(
      head + `<form class="cvform" data-step="${step}" novalidate>${body}<p class="err" id="cvErr" role="alert"></p>
      <div class="act">${step ? `<button type="button" class="txt" data-cv="back">${wt('Back')}</button>` : `<button type="button" class="txt" data-cv="menu">${wt('Menu')}</button>`}
      ${step < 3 ? `<button class="go" data-cv="next">${wt('Next')}</button>` : `<button type="button" class="go" data-cv="walk">${wt('Walk to my desk in 3D')}</button><button type="button" class="opt" data-cv="os">${wt('Open Workplace OS')}</button>`}</div></form>`,
    );
  }
  // ---- the ID card, also shown in the profile
  function card(c) {
    const u = Work.unit(c.dept), p = Work.position(c.pos, c.dept);
    return `<figure class="idcard" aria-label="${wt('Employee ID card')}"><div class="idtop"><img src="assets/logo-dark.svg" alt="IT Park Uzbekistan"><small>${wt('Employee')}</small></div>
      <div class="idbody"><div class="idface">${portrait(c.look)}</div><div><b>${esc(c.display || c.first)}</b><span>${esc(c.first)} ${esc(c.last)}</span><span>${esc(WorkOS.posName(p))}</span><span>${esc(nm(u.name))}</span><span>${wt('Floor {0}', u.floor)}</span></div></div>
      <div class="idfoot"><code>${esc(c.id)}</code><span>${wt('Since day {0}', c.hired)}</span></div></figure>`;
  }
  // ---- what the player does in the form
  function readForm() {
    const f = box.querySelector('form');
    if (!f) return;
    f.querySelectorAll('[data-f]').forEach((i) => (draft[i.dataset.f] = i.value));
    f.querySelectorAll('[data-l]').forEach((i) => (draft.look[i.dataset.l] = i.checked));
    f.querySelectorAll('input[type=radio]:checked').forEach((i) => {
      const k = i.name, v = i.value;
      if (k === 'pos' || k === 'mode') draft[k] = v;
      else if (k === 'female') {
        draft.look.female = v === '1';
        if (!HAIRS[draft.look.female ? 'f' : 'm'].includes(draft.look.hair)) draft.look.hair = draft.look.female ? 'l' : 's';
      } else if (k === 'hair' || k === 'wear') draft.look[k] = v;
      else draft.look[k] = +v;
    });
  }
  function hire() {
    const d = draft;
    S.career = Work.fresh({ ...d, display: d.display.trim() || d.first.trim(), first: d.first.trim(), last: d.last.trim() });
    S.menu = 1;
    if (S.intro) Guide.finish(true); // the employee sees the whole tower
    save();
    draft = null;
    hud();
  }
  function go(where) {
    box.close();
    if (where === 'walk') {
      // the first day starts in the lift lobby of floor 6; the desk is on the unit's floor
      S.walkPoint = { px: 0, pz: 2.65, yaw: 0, pitch: -0.04, level: 6, plan: 2 };
      $('walkStart').click();
    } else WorkOS.open();
  }
  box.addEventListener('input', (e) => {
    if (!draft) return;
    readForm();
    if (e.target.dataset.f === 'dept') {
      // the usual post of the new unit: the most common one that is not the head
      const list = Work.positionsOf(draft.dept);
      draft.pos = (list.filter((p) => !p.exclusive).sort((a, b) => (b.count || 0) - (a.count || 0))[0] || list[0]).id;
      return register();
    }
    if (step === 1 && (e.target.name === 'female')) return register();
    if (step === 1) $('cvFace').innerHTML = portrait(draft.look);
  });
  box.addEventListener('change', (e) => {
    if (e.target.matches('[data-cvlang]')) {
      readForm();
      $('gameLanguage').value = e.target.value;
      $('gameLanguage').dispatchEvent(new Event('change', { bubbles: true }));
      draft ? register() : menu();
    }
  });
  box.addEventListener('submit', (e) => e.preventDefault());
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cv]');
    if (!b) return;
    e.preventDefault();
    const k = b.dataset.cv;
    if (k === 'continue') return go(S.walkPoint ? 'os' : 'os');
    if (k === 'new') {
      if (st() && !b.dataset.sure) {
        b.dataset.sure = 1;
        b.querySelector('span').textContent = wt('Tap again: the current career will be replaced');
        return;
      }
      startDraft();
      return register();
    }
    if (k === 'tower') {
      S.menu = 1;
      save();
      return box.close();
    }
    if (k === 'training') {
      S.menu = 1;
      box.close();
      return $('learn').click();
    }
    if (k === 'menu') return menu();
    if (k === 'back') {
      readForm();
      step--;
      return register();
    }
    if (k === 'next') {
      readForm();
      if (step === 0 && !draft.first.trim()) return ($('cvErr').textContent = wt('Write your first name.'));
      step++;
      return register();
    }
    if (k === 'walk' || k === 'os') {
      hire();
      return go(k);
    }
  });
  // ---- header button and the first visit
  const btn = document.createElement('button');
  btn.id = 'careerBtn';
  btn.setAttribute('aria-haspopup', 'dialog');
  btn.onclick = () => (on() ? WorkOS.open() : menu());
  $('learn').before(btn);
  const label = () => (btn.innerHTML = ico(on() ? 'work' : 'id') + (on() ? wt('My work') : wt('Career')));
  // the verified data of the regulations, when nizom/nizom-data.js is on this computer
  if (typeof NIZOM !== 'undefined') Work.useNizom(NIZOM, dutySources.map((x) => x[0]));
  // a broken or older career is put aside, not deleted, so that nothing is lost
  if (S.career && !Work.migrate(S.career)) {
    S.careerOld = S.career;
    delete S.career;
  }
  label();
  document.addEventListener('language', label);
  const skip = /[?&]play=tower/.test(location.search);
  if (!skip && S.intro === 1 && !S.menu) requestAnimationFrame(menu);
  return { on, st, menu, card, portrait, label, esc, nm };
})();
