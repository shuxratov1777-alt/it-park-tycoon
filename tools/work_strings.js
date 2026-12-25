// Lists the English strings that the career screens pass through wt() and that have no row in WORK_ROWS.
// Run: node tools/work_strings.js        (prints missing rows; nothing printed = complete)
//      node tools/work_strings.js all    (prints every string)
const fs = require('fs');
const root = __dirname + '/..';
const set = new Set();
const Q = "'((?:[^'\\\\]|\\\\.)*)'";
for (const f of ['js/career.js', 'js/workos.js', 'js/walk.js']) {
  const s = fs.readFileSync(root + '/' + f, 'utf8');
  for (const m of s.matchAll(new RegExp('wt\\(\\s*' + Q, 'g'))) set.add(m[1]);
}
const s = fs.readFileSync(root + '/js/workos.js', 'utf8') + fs.readFileSync(root + '/js/career.js', 'utf8');
// strings inside a condition, like wt(x ? 'One' : 'Other'): every literal of the first argument that is not compared
for (const src of [s, fs.readFileSync(root + '/js/walk.js', 'utf8')]) {
  for (let at = src.indexOf('wt('); at >= 0; at = src.indexOf('wt(', at + 3)) {
    let depth = 0, i = at + 2, q = null, arg = '';
    for (; i < src.length; i++) {
      const c = src[i];
      if (q) { if (c === '\\') { arg += c + src[++i]; continue; } if (c === q) q = null; arg += c; continue; }
      if (c === "'" || c === '`') q = c;
      if (c === '(' || c === '[' || c === '{') depth++;
      if (c === ')' || c === ']' || c === '}') { depth--; if (depth === 0) break; }
      if (c === ',' && depth === 1) break;
      if (depth >= 1 && !(depth === 1 && c === '(')) arg += c;
    }
    if (!/\?/.test(arg)) continue;
    for (const m of arg.matchAll(new RegExp('(===|!==)?\\s*' + Q, 'g'))) if (!m[1]) set.add(m[2]);
  }
}
for (const name of ['TITLE', 'STATUS', 'BRIEF', 'NOTE', 'SUBJ', 'FSTATUS', 'FLOG']) {
  const m = s.match(new RegExp('const ' + name + ' = \\{([\\s\\S]*?)\\};'));
  if (m) for (const x of m[1].matchAll(new RegExp(':\\s*' + Q, 'g'))) set.add(x[1]);
}
for (const m of s.matchAll(/wt\(\{([^}]*)\}\[/g)) for (const x of m[1].matchAll(new RegExp(':\\s*' + Q, 'g'))) set.add(x[1]);
for (const m of s.matchAll(/wt\(\[([^\]]*)\]\[/g)) for (const x of m[1].matchAll(new RegExp(Q, 'g'))) set.add(x[1]);
for (const m of s.matchAll(/\[\['(?:send|ok)'[\s\S]*?\]\]/g)) for (const x of m[0].matchAll(/, '([^']*)'\]/g)) set.add(x[1]);
// words that the rules write in English and the screen translates
['edtech', 'fintech', 'ai', 'games', 'logistics', 'health', 'agritech', 'cloud', 'Tashkent city', 'Samarkand', 'Fergana', 'Namangan', 'Bukhara', 'Andijan', 'Khorezm',
 'Exports rose against the previous month in {0} of 7 regions.', '{0} has the largest exports.', 'Exports fell in every region.', '{0} exports more than all other regions together.'].forEach((x) => set.add(x));
const all = [...set].map((x) => x.replace(/\\'/g, "'"));
let have = new Map();
try {
  const t = fs.readFileSync(root + '/js/text-work.js', 'utf8').match(/WORK_ROWS = `([\s\S]*?)`/)[1];
  have = new Map(t.split('\n').map((l) => [l.split('|')[0], l.split('|').length]));
} catch {}
const bad = all.filter((x) => have.get(x) !== 3);
console.log((process.argv[2] === 'all' ? all : bad).join('\n'));
if (process.argv[2] !== 'all' && bad.length) process.exitCode = 1;
