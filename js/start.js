// ---- START. A new player sees one thing at a time: the first founder, then Build, then the work day, then everything.
// S.intro is 1, 2 or 3 for a new game; without it everything is open. What each step hides is in css/studio.css (body.g1, g2, g3).
const Guide = (() => {
  const box = document.createElement('section');
  box.id = 'firstSteps';
  box.setAttribute('aria-live', 'polite');
  document.querySelector('aside').prepend(box);
  const step = () => S?.intro || 0;
  function finish(quiet) {
    if (!step()) return;
    delete S.intro;
    if (!quiet) toast(tl('Everything is open now. Look around!'));
    makeWalkers();
    after();
  }
  function did(what) {
    if (what === 'room' && step() === 2) S.intro = 3;
  }
  function check() {
    if (step() === 1 && (S.story.ph === 'result' || S.story.stars.some(Boolean))) S.intro = 2;
    if (step() === 3 && S.shift?.over) { delete S.intro; toast(tl('Everything is open now. Look around!')); }
  }
  function text() {
    const s = S.story, n = SIT[s.i].n;
    if (step() === 1)
      return {
        ask: !s.asked.length ? tl('Ask {0} one of the two questions.', n) : tl('Now choose: A, B or C.'),
        go: tl('Walk with {0} to the door.', n),
        sent: tl('This did not help. Try the next way.'),
        plan: tl('Read the three steps.'),
        check: tl('Answer the quick check.'),
      }[s.ph];
    if (step() === 2) return tab === 'build' ? tl('Choose a room and press the green button.') : tl('Well done! Now make the tower bigger: open one room.');
    if (!Day.on()) return tl('Your room is open. Now help the founders in the lobby.');
    return s.ph === 'day' ? tl('Choose who goes first. The green line shows how long they can wait.') : tl('Every question and every door takes time.');
  }
  function paint() {
    const k = step();
    for (let i = 1; i < 4; i++) document.body.classList.toggle('g' + i, k === i);
    box.hidden = !k;
    if (!k) return put(box, '');
    const go = k === 2 && tab !== 'build' ? `<button class="go" data-guide="build">${tl('Open a room')}</button>` : k === 3 && !Day.on() ? `<button class="go" data-day="open">${tl('Start work day {0}', 1)}</button>` : '';
    put(box, `<div><small>${tl('Step {0} of 3', k)} · ${tl(['', 'Help the first founder', 'Open a room', 'The first work day'][k])}</small><button class="lnk" data-guide="all">${tl('Show everything')}</button></div><p>${text() || ''}</p>${go}`);
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-guide]');
    if (!b) return;
    if (b.dataset.guide === 'all') finish(true);
    else $('tbuild').click();
  });
  return { step, did, check, paint, finish };
})();
