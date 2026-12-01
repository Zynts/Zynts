import { describe, it, expect, beforeAll } from 'bun:test'
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'fs'
import { join, resolve } from 'path'
import { tmpdir } from 'os'
import matter from 'gray-matter'
import { setBundledAssetsRoot } from '../../utils/paths.ts'
import { ensureZyntOsWorkspace, listZynts, _resetPreparedForTests } from '../workspace.ts'

const ELECTRON_APP = resolve(import.meta.dir, '../../../../../apps/electron')

function novaPasta(): string {
  _resetPreparedForTests()
  const root = mkdtempSync(join(tmpdir(), 'zynt-os-'))
  ensureZyntOsWorkspace(root)
  return root
}

describe('pasta da empresa do Zynt.OS', () => {
  beforeAll(() => setBundledAssetsRoot(ELECTRON_APP))

  it('cria a memória em texto simples', () => {
    const root = novaPasta()
    for (const f of ['LEIA-ME.md', 'empresa.md', 'pessoas.md', 'indicadores.md']) {
      expect(existsSync(join(root, 'memoria', f))).toBe(true)
    }
    for (const d of ['processos', 'clientes', 'decisoes']) expect(existsSync(join(root, 'memoria', d))).toBe(true)
  })

  it('instala os 30 Zynts da biblioteca aberta, sem o Zuí', () => {
    const root = novaPasta()
    const zynts = listZynts(root)
    expect(zynts.length).toBe(30)
    expect(zynts.find((z) => z.slug === 'zui')).toBeUndefined()
    const zeca = zynts.find((z) => z.slug === 'zeca')!
    expect(zeca.titulo).toBe('Zeca, o Zynt do dono')
    expect(zeca.nome).toBe('Zeca')
    expect(zeca.tipo).toBe('area')
    expect(zeca.exemplos.length).toBeGreaterThan(0)
  })

  it('gera uma skill por Zynt, o índice e o Diagnóstico', () => {
    const root = novaPasta()
    const skill = matter(readFileSync(join(root, 'skills', 'zeca', 'SKILL.md'), 'utf-8'))
    expect(skill.data.name).toBe('Zeca, o Zynt do dono')
    expect(skill.data['gerado-pelo-zynt-os']).toBe(true)
    expect(existsSync(join(root, 'skills', 'zeca', 'icon.svg'))).toBe(true)
    expect(readFileSync(join(root, 'zynts', 'INDICE.md'), 'utf-8')).toContain('[skill:rita]')
    expect(existsSync(join(root, 'skills', 'diagnostico-ai-ready', 'SKILL.md'))).toBe(true)
  })

  it('libera escrever só na memória', () => {
    const root = novaPasta()
    const perm = JSON.parse(readFileSync(join(root, 'permissions.json'), 'utf-8'))
    expect(perm.allowedWritePaths).toHaveLength(1)
    expect(perm.allowedWritePaths[0]).toEndWith('/memoria/**')
  })

  it('não sobrescreve o que a empresa escreveu', () => {
    const root = novaPasta()
    writeFileSync(join(root, 'memoria', 'empresa.md'), '# Vale Verde\n')
    writeFileSync(join(root, 'zynts', 'zeca', 'AGENTS.md'), readFileSync(join(root, 'zynts', 'zeca', 'AGENTS.md'), 'utf-8').replace('Zeca, o Zynt do dono', 'Zeca, o Zynt do Marcos'))
    _resetPreparedForTests()
    ensureZyntOsWorkspace(root)
    expect(readFileSync(join(root, 'memoria', 'empresa.md'), 'utf-8')).toBe('# Vale Verde\n')
    // a skill acompanha a ficha editada
    expect(readFileSync(join(root, 'skills', 'zeca', 'SKILL.md'), 'utf-8')).toContain('Zeca, o Zynt do Marcos')
  })

  it('atualiza o Diagnóstico gerenciado, mas respeita uma versão própria', () => {
    const root = novaPasta()
    const arq = join(root, 'skills', 'diagnostico-ai-ready', 'SKILL.md')
    writeFileSync(arq, readFileSync(arq, 'utf-8') + '\nlinha antiga\n')
    _resetPreparedForTests()
    ensureZyntOsWorkspace(root)
    expect(readFileSync(arq, 'utf-8')).not.toContain('linha antiga')

    writeFileSync(arq, readFileSync(arq, 'utf-8').replace('gerenciado-pelo-zynt-os: true\n', '') + '\nminha versão\n')
    _resetPreparedForTests()
    ensureZyntOsWorkspace(root)
    expect(readFileSync(arq, 'utf-8')).toContain('minha versão')
  })
})
