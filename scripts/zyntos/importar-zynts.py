"""Zynt.OS: copia a biblioteca ABERTA de Zynts para dentro do app.

Uso (na raiz do repositório):
    python scripts/zyntos/importar-zynts.py <pasta-da-biblioteca>

A pasta também pode vir da variável ZYNTOS_BIBLIOTECA.

Regras (decisão de 2026-11-30 e ficha do Zynt v0.2):
- Entra só o que é da biblioteca aberta. Skills marcadas como "membro" ficam FORA
  do repositório (o código do Zynt.OS pode virar público).
- Só entram pastas com uma ficha de verdade (AGENTS.md com `tipo:` no cabeçalho).
  Pastas antigas que viraram aviso e o Zuí (atendimento da Zyntos) ficam de fora.
- Saída: apps/electron/resources/zynts/<nome>/AGENTS.md (+ skills/<skill>/ abertas)
"""
import os
import re
import shutil
import sys

here = os.path.dirname(os.path.abspath(__file__))
repo = os.path.normpath(os.path.join(here, '..', '..'))
origem = sys.argv[1] if len(sys.argv) > 1 else os.environ.get('ZYNTOS_BIBLIOTECA', '')
if not origem or not os.path.isdir(origem):
    sys.exit('Informe a pasta da biblioteca de Zynts (argumento ou ZYNTOS_BIBLIOTECA).')
destino = os.path.join(repo, 'apps', 'electron', 'resources', 'zynts')
FORA = {'zui'}  # atendimento da Zyntos: fora da biblioteca por decisão da Zyntos


def frontmatter(texto: str) -> dict:
    m = re.match(r'^---\n(.*?)\n---\n', texto.replace('\r\n', '\n'), re.S)
    if not m:
        return {}
    campos = {}
    for linha in m.group(1).splitlines():
        if ':' in linha:
            k, v = linha.split(':', 1)
            campos[k.strip()] = v.strip()
    return campos


def skill_e_aberta(pasta_skill: str, nivel_na_ficha: dict) -> bool:
    slug = os.path.basename(pasta_skill)
    arq = os.path.join(pasta_skill, 'SKILL.md')
    if os.path.exists(arq):
        nivel = frontmatter(open(arq, encoding='utf8').read()).get('nivel', '').lower()
        if nivel:
            return nivel == 'aberta'
    return nivel_na_ficha.get(slug) == 'aberta'


if os.path.isdir(destino):
    shutil.rmtree(destino)
os.makedirs(destino)

copiados, pulados, skills_abertas, skills_membro = [], [], 0, 0
for nome in sorted(os.listdir(origem)):
    pasta = os.path.join(origem, nome)
    ficha = os.path.join(pasta, 'AGENTS.md')
    if not os.path.isdir(pasta) or nome.startswith(('_', '.')) or nome in FORA or not os.path.exists(ficha):
        pulados.append(nome)
        continue
    texto = open(ficha, encoding='utf8').read()
    if 'tipo' not in frontmatter(texto):
        pulados.append(nome)
        continue
    alvo = os.path.join(destino, nome)
    os.makedirs(alvo)
    shutil.copyfile(ficha, os.path.join(alvo, 'AGENTS.md'))
    # nível de cada skill como está escrito na ficha: - `slug` (aberta|membro): ...
    nivel_na_ficha = {m.group(1): m.group(2) for m in re.finditer(r'`([\w-]+)`\s*\((aberta|membro)\)', texto)}
    skills_dir = os.path.join(pasta, 'skills')
    if os.path.isdir(skills_dir):
        for s in sorted(os.listdir(skills_dir)):
            p = os.path.join(skills_dir, s)
            if not os.path.isdir(p):
                continue
            if skill_e_aberta(p, nivel_na_ficha):
                shutil.copytree(p, os.path.join(alvo, 'skills', s))
                skills_abertas += 1
            else:
                skills_membro += 1
    copiados.append(nome)

with open(os.path.join(destino, 'LEIA-ME.md'), 'w', encoding='utf8', newline='\n') as f:
    f.write('# Zynts da biblioteca aberta\n\n'
            'Gerado por `scripts/zyntos/importar-zynts.py`. Não edite aqui: edite na biblioteca e importe de novo.\n'
            'Só entram as fichas e as skills abertas. As skills de membro ficam fora deste repositório.\n')

print(f'{len(copiados)} Zynts copiados: {", ".join(copiados)}')
print(f'pulados: {", ".join(pulados)}')
print(f'skills abertas copiadas: {skills_abertas}; skills de membro deixadas de fora: {skills_membro}')
