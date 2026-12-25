"""Builds nizom/nizom-data.js from the regulations in nizom/ (run tools/read_nizom.py first).
For each file: official title, kind of unit, reporting line (1.4), staff sentence (1.5), positions with counts,
the duties of the tasks-and-functions section and the rights, verbatim in Uzbek, and problems found in the text.
Positions are copied by hand from the staff sentence (POS below), because the wording differs too much to parse.
The output is js/nizom-data.js (not committed, see .gitignore). index.html loads it when it exists; without it the game uses
the short summaries. Run: python tools/build_nizom.py"""
import hashlib, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'nizom'
TXT = SRC / '_text'

# Staff of each unit, word for word from its staff sentence (1.5, or 2.1 in Compliance and Audit): [title, count].
# The first row is the head. A department made of sections lists only its head. These lists and the notes on
# problems are internal too, so they live in nizom/posts.json, not in this file.
_extra = json.loads((SRC / 'posts.json').read_text(encoding='utf-8')) if (SRC / 'posts.json').exists() else {}
POS = _extra.get('posts', {})
NOTES = _extra.get('notes', {})

def rank(t, first):
    l = t.lower()
    if first: return 4
    if 'boshlig' in l or 'o‘rinbosar' in l: return 3
    if l.startswith('bosh ') or ' bosh ' in l or l.startswith('(') and ' bosh ' in l: return 2
    if 'toifali' in l: return 0
    if 'yetakchi' in l or 'yuriskonsult' in l or 'iqtisodchi' in l or 'hisobchi' in l: return 1
    return 0  # support staff (drivers, operators)

def title_of(lines):
    head = []
    for l in lines[:4]:
        if l.strip().upper() == 'NIZOM': break
        head.append(l)
    t = ' '.join(head)
    t = re.sub(r'^.*?(MChJ|MCHJ)\s*(ning)?\s*', '', t)
    t = re.sub(r'\s*to\S{1,3}g\S{1,3}risida(gi)?\s*$', '', t).strip(' “”"')
    return re.sub(r'\s+', ' ', t).replace('bo‘limi bo‘limi', 'bo‘limi')

def kind_of(title):
    words = title.lower().replace('”', '').split()
    last = words[-1] if words else ''
    for k, stems in (('m', ('boshqarmasi',)), ('x', ('xizmati',)), ('c', ('markazi',)), ('o', ('ofisi',)), ('f', ('filiallar', 'filiali'))):
        if last.startswith(stems): return k
    return 'b'

def sections(lines):
    """duties of the tasks-and-functions section and the rights, with their clause numbers where the file has them"""
    fun, rights, where = [], [], None
    for l in lines:
        s = l.lstrip('-• ').strip()
        low = s.lower()
        short = len(s) < 95
        if short and re.search(r'vazifa(lari)?,?\s*(va|hamda)\s*funksiya', low): where = 'f'; continue
        if short and re.search(r'huquq(lari)?,?\s*(va|hamda)?\s*(majburiyat|javobgarlig)', low): where = 'r'; continue
        if short and re.search(r'(majburiyatlari|javobgarligi)\s*:?$', low) and 'huquq' not in low: where = None; continue
        if short and re.search(r'faoliyatini tashkil etish\.?$|tugatish va qayta tashkil', low): where = None; continue
        if short and (low.endswith(':') and re.search(r'quyidagi|vazifalari|huquqlar', low)): continue
        if where == 'f': fun.append(s)
        elif where == 'r': rights.append(s)
    return fun, rights

data, report = {}, []
for f in sorted(TXT.glob('*.txt')):
    if f.name.startswith('Буйрук'): continue
    lines = f.read_text(encoding='utf-8').split('\n')
    docx = SRC / (f.stem + '.docx')
    h = hashlib.sha256(docx.read_bytes()).hexdigest()[:10]
    title = title_of(lines)
    reports = next((l.lstrip('• ') for l in lines if re.search('bo.ysun', l)), '')
    staff = next((l.lstrip('• ') for l in lines if 'nafar mutaxassis' in l or 'shtat jadvaliga' in l), '')
    m = re.search(r'(\d+)\s*nafar', staff)
    total = int(m.group(1)) if m else None
    pos = POS.get(f.stem)
    req = next((l.lstrip('• ') for l in lines if re.search(r'xodimlari oliy ma\S+lumotli', l)), '')
    fun, rights = sections(lines)
    issues = []
    if pos is None: issues.append('positions not copied yet'); pos = []
    whole = len(pos) > 1  # a department made of sections lists only its head
    if whole and total and abs(sum(n for _, n in pos) - total) > 0.01: issues.append(f'The staff sentence says {total} people, its list adds up to {sum(n for _, n in pos):g}.')
    if f.stem in NOTES: issues.append(NOTES[f.stem])
    if not fun: issues.append('Section of tasks and functions not found by the script.')
    data[f.stem + '.docx'] = {'hash': h, 'title': title, 'kind': kind_of(title), 'reports': reports, 'staff': staff, 'total': total,
        'positions': [{'t': t, 'n': n, 'rank': rank(t, i == 0)} for i, (t, n) in enumerate(pos)], 'duties': fun, 'rights': rights, 'req': req, 'issues': issues}
    report.append(f'{len(fun):3} duties {len(rights):3} rights {len(pos):2} posts {kind_of(title)}  {title[:60]}' + (f'\n      ! {" | ".join(issues)}' if issues else ''))

out = ROOT / 'js' / 'nizom-data.js'  # in the game folder, so the game keeps it when nizom/ is deleted (not committed)
out.write_text('// Made by tools/build_nizom.py from the internal regulations. Do not commit or share.\n'
               'const NIZOM = ' + json.dumps(data, ensure_ascii=False) + ';\n', encoding='utf-8')
print('\n'.join(report)); print('written', out.relative_to(ROOT), len(data), 'units')
