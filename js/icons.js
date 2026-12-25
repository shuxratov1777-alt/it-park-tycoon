// ---- ICONS. Simple line icons drawn for this game (24 px grid, stroke only, they take the colour of the text).
// ico('mail') gives the SVG. Icons.decorate(root, rules) puts icons on buttons by their data attributes after a redraw.
const ICONS = {
  tasks: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5L12 13l8.5-6.5"/>',
  cv: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="9.5" r="2.5"/><path d="M8.5 16.5c.6-1.8 1.9-2.7 3.5-2.7s2.9.9 3.5 2.7"/>',
  firms: '<path d="M4 21V5l8-2v18M12 8h8v13M3 21h18M7.5 8h1M7.5 12h1M7.5 16h1M15.5 12h1M15.5 16h1"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  lib: '<path d="M5 5a2 2 0 012-2h12v15H7a2 2 0 00-2 2zM5 20V5M9 7h6"/>',
  me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  coffee: '<path d="M4 9h13v5a5 5 0 01-5 5H9a5 5 0 01-5-5zM17 10.5h1.5a2.3 2.3 0 010 4.6H17M8 3.5v2.5M12 3.5v2.5"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bolt: '<path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H12z"/>',
  pulse: '<path d="M3 12h4l2.2-5 3.8 10 2.2-5H21"/>',
  send: '<path d="M4 12L20 4l-6 16-3-7z"/><path d="M11 13l9-9"/>',
  wait: '<path d="M7 3h10M7 21h10M8 3v2.5c0 2.5 4 4 4 6.5s-4 4-4 6.5V21M16 3v2.5c0 2.5-4 4-4 6.5s4 4 4 6.5V21"/>',
  ask: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  next: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  warn: '<path d="M12 3.5l9.5 17H2.5zM12 10v4.5M12 17.5v.5"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  law: '<path d="M12 4v16M7 20h10M5 7h14M7.5 7L5 13a2.5 2.5 0 005 0zM16.5 7L14 13a2.5 2.5 0 005 0z"/>',
  work: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 12.5h18"/>',
  tower: '<path d="M7 21V3h10v18M4 21h16M10 7h1M13 7h1M10 11h1M13 11h1M10 15h1M13 15h1"/>',
  learn: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  walk: '<circle cx="13" cy="4.5" r="2"/><path d="M9.5 21l2-6.5-2.5-3 2-5 3.5 3 3 1.2M8.5 13L6.5 16"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  id: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.5-1.4 1.6-2 3-2s2.5.6 3 2M14 10h4M14 13.5h3"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  doc: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',
  chart: '<path d="M4 20V11M10 20V5M16 20v-7M21 20H3"/>',
  coins: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
  shield: '<path d="M12 3l8 3v6c0 4.8-3.4 8-8 9-4.6-1-8-4.2-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20c.5-3.4 2.8-5 6-5s5.5 1.6 6 5M16 5a3 3 0 010 6M18 14.2c2 .6 3.1 2.1 3.5 4.8"/>',
  inbox: '<path d="M4 4h16v10h-5l-1.5 2.5h-3L9 14H4zM4 14v6h16v-6"/>',
  stamp: '<path d="M9.5 3h5l-1 7h3.5l1 4H6l1-4h3.5zM5 18h14v3H5z"/>',
  bell: '<path d="M6 16v-5a6 6 0 0112 0v5l2 2H4zM10 20.5a2 2 0 004 0"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 119.5 4a6.5 6.5 0 0010.5 10.5z"/>',
  water: '<path d="M12 3c3 4 6 7.2 6 11a6 6 0 01-12 0c0-3.8 3-7 6-11z"/>',
  lift: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 10l3-3 3 3M9 14l3 3 3-3"/>',
  pin: '<path d="M12 21s-6-5.6-6-11a6 6 0 0112 0c0 5.4-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>',
};
const ico = (k, cls = '') => (ICONS[k] ? `<svg class="i${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[k]}</svg>` : '');
const Icons = {
  // rules: [[css selector, icon name or function(el) -> name, 'end' to put it after the text], ...]
  decorate(root, rules) {
    for (const [sel, name, end] of rules)
      root.querySelectorAll(sel).forEach((el) => {
        if (el.querySelector(':scope > svg.i')) return;
        const k = typeof name === 'function' ? name(el) : name;
        if (!ICONS[k]) return;
        el.insertAdjacentHTML(end ? 'beforeend' : 'afterbegin', ico(k));
      });
  },
};
