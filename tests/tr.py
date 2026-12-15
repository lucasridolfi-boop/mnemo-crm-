#!/usr/bin/env python3
"""Add translations to index.html. Usage: python3 tests/tr.py file.json
file.json = {"fr": {"English key": "French"}, "ar": {"English key": "Arabic"}}.
Keys already present in a language are skipped (no duplicates)."""
import json, re, sys
p = __file__.rsplit('/', 2)[0] + '/index.html'
s = open(p, encoding='utf-8').read()
d = json.load(open(sys.argv[1], encoding='utf-8'))
q = lambda v: "'" + v.replace('\\', '\\\\').replace("'", "\\'").replace('\n', '\\n') + "'"
a, b, e = s.index('const L={fr:{'), s.index('\n},ar:{'), s.index('\n}};', s.index('\n},ar:{'))
n = 0
for lang, start, end in (('fr', a, b), ('ar', b, e)):
    block = s[start:end]
    add = [f"{q(k)}:{q(v)}," for k, v in d.get(lang, {}).items() if f"{q(k)}:" not in block]
    n += len(add)
    if add:
        ins = s.index('\n', start) + 1 if lang == 'fr' else start + len('\n},ar:{\n')
        s = s[:ins] + ''.join(add) + '\n' + s[ins:]
        a, b = s.index('const L={fr:{'), s.index('\n},ar:{')
        e = s.index('\n}};', b)
open(p, 'w', encoding='utf-8').write(s)
print('translations added:', n)
