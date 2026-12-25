"""Reads the regulations in nizom/ (Word files) without extra packages and writes plain text to nizom/_text/.
Also checks each file against the SHA-256 prefix that js/missions.js cites. The output stays in nizom/,
which is not committed (.gitignore): these are internal documents.
Run: python tools/read_nizom.py"""
import hashlib, re, sys, zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'nizom'
OUT = SRC / '_text'
W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'

def paragraphs(path):
    with zipfile.ZipFile(path) as z:
        xml = z.read('word/document.xml')
    body = ET.fromstring(xml).find(W + 'body')
    out = []
    for p in body.iter(W + 'p'):
        t = ''.join(x.text or '' for x in p.iter(W + 't')).strip()
        num = p.find(f'{W}pPr/{W}numPr') is not None  # a Word list item, its number is not in the text
        if t: out.append(('• ' if num else '') + t)
    return out

cited = dict(re.findall(r'\[\s*"([^"]+\.docx)",\s*"[^"]*",\s*"([0-9a-f]{10})"', (ROOT / 'js/missions.js').read_text(encoding='utf-8')))
OUT.mkdir(exist_ok=True)
for f in sorted(SRC.glob('*.docx')):
    h = hashlib.sha256(f.read_bytes()).hexdigest()[:10]
    want = cited.get(f.name)
    mark = 'same' if want == h else ('CHANGED' if want else 'not cited')
    try:
        ps = paragraphs(f)
    except Exception as e:
        print(f'{mark:9} {h} {f.name}  ERROR {e}'); continue
    (OUT / (f.stem + '.txt')).write_text('\n'.join(ps), encoding='utf-8')
    print(f'{mark:9} {h} {len(ps):4} paragraphs  {f.name}')
missing = [n for n in cited if not (SRC / n).exists()]
if missing: print('cited but not in nizom/:', missing)
