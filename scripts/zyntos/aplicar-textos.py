"""Zynt.OS: aplica scripts/zyntos/textos-zyntos.json nos arquivos de idioma.

Uso: python scripts/zyntos/aplicar-textos.py
Mantém as chaves em ordem alfabética (como o check de i18n do projeto pede).
"""
import json
import os

here = os.path.dirname(os.path.abspath(__file__))
loc = os.path.join(here, '..', '..', 'packages', 'shared', 'src', 'i18n', 'locales')
textos = json.load(open(os.path.join(here, 'textos-zyntos.json'), encoding='utf8'))

for lang, kv in textos.items():
    p = os.path.join(loc, f'{lang}.json')
    d = json.load(open(p, encoding='utf8'))
    d.update(kv)
    d = dict(sorted(d.items()))
    with open(p, 'w', encoding='utf8', newline='\n') as f:
        json.dump(d, f, ensure_ascii=False, indent=2)
        f.write('\n')

en = json.load(open(os.path.join(loc, 'en.json'), encoding='utf8'))
for lang in ['pt-BR', 'es']:
    d = json.load(open(os.path.join(loc, f'{lang}.json'), encoding='utf8'))
    missing = [k for k in en if k not in d]
    if missing:
        print(lang, 'faltando', len(missing), missing[:8])
print('ok')
