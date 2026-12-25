// ---- SOUND. Short tones made in the browser, no files. The first click wakes it up; the button on the picture turns it off.
const Sound = (() => {
  const KEY = 'itpark-sound';
  let on = true, audio = null, last = {};
  try { on = localStorage.getItem(KEY) !== '0'; } catch {}
  // [start, pitch, length, loudness, wave, pitch at the end]
  const TUNES = {
    click: [[0, 520, 0.05, 0.05, 'sine', 380]],
    bell: [[0, 784, 0.5, 0.09, 'sine'], [0.2, 659, 0.7, 0.09, 'sine']],
    door: [[0, 150, 0.09, 0.12, 'triangle', 90], [0.1, 210, 0.07, 0.07, 'triangle', 150]],
    right: [[0, 587, 0.13, 0.08, 'triangle'], [0.11, 880, 0.24, 0.08, 'triangle']],
    wrong: [[0, 262, 0.16, 0.08, 'triangle', 240], [0.16, 196, 0.28, 0.08, 'triangle', 175]],
    solved: [[0, 523, 0.14, 0.08, 'triangle'], [0.11, 659, 0.14, 0.08, 'triangle'], [0.22, 784, 0.14, 0.08, 'triangle'], [0.33, 1047, 0.5, 0.09, 'triangle']],
    leave: [[0, 330, 0.18, 0.07, 'sine', 300], [0.18, 247, 0.34, 0.07, 'sine', 210]],
  };
  function play(name) {
    if (!on || !audio || audio.state !== 'running' || document.hidden) return;
    const now = audio.currentTime;
    if (now - (last[name] ?? -9) < 0.12) return;
    last[name] = now;
    for (const [at, hz, long, loud, wave, end] of TUNES[name] || []) {
      const o = audio.createOscillator(), v = audio.createGain(), t = now + at + 0.01;
      o.type = wave;
      o.frequency.setValueAtTime(hz, t);
      if (end) o.frequency.exponentialRampToValueAtTime(end, t + long);
      v.gain.setValueAtTime(0.0001, t);
      v.gain.exponentialRampToValueAtTime(loud, t + 0.012);
      v.gain.exponentialRampToValueAtTime(0.0001, t + long);
      o.connect(v).connect(audio.destination);
      o.start(t);
      o.stop(t + long + 0.05);
    }
  }
  function wake() {
    if (!on) return;
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
    } catch {}
  }
  const btn = document.createElement('button');
  btn.id = 'sound';
  function show() {
    btn.innerHTML = `<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8v4h3l4 3.4V4.6L6 8z" fill="currentColor"/>${on ? '<path d="M13 7.4a4 4 0 010 5.2M15.4 5a7.4 7.4 0 010 10"/>' : '<path d="M13 8l4 4M17 8l-4 4"/>'}</svg>`;
    btn.setAttribute('aria-label', tl(on ? 'Sound on' : 'Sound off'));
    btn.title = tl(on ? 'Sound on' : 'Sound off');
    btn.setAttribute('aria-pressed', on);
  }
  btn.onclick = () => {
    on = !on;
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch {}
    if (on) wake();
    else audio?.suspend();
    show();
  };
  $('zoom').prepend(btn);
  document.addEventListener('language', show);
  addEventListener('pointerdown', wake, true);
  addEventListener('keydown', wake, true);
  document.addEventListener('click', (e) => { if (e.target.closest('button') && !e.target.closest('[data-chk]')) play('click'); });
  show();
  return { play, get on() { return on; }, get audio() { return audio; } };
})();
