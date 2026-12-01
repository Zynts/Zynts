/**
 * Zynt.OS — prepara o espaço de trabalho de uma empresa.
 *
 * O espaço de trabalho do Zynt.OS É a pasta da empresa. Dentro dela:
 *   memoria/   a memória da empresa, em texto simples (é do cliente, sempre)
 *   zynts/     os Zynts no padrão aberto (AGENTS.md + skills/SKILL.md)
 *   skills/    o índice que o app lê: uma skill por Zynt (gerada a partir de
 *              zynts/<nome>/AGENTS.md), as skills de cada Zynt e o Diagnóstico
 *
 * Regras:
 * - Nunca sobrescreve o que o cliente escreveu. Copia só o que falta.
 * - A skill de cada Zynt é regenerada a partir da ficha (marcada com
 *   `gerado-pelo-zynt-os: true`). Para mudar um Zynt, edite zynts/<nome>/AGENTS.md.
 * - Escrever na memória não pede aprovação; mandar, publicar, pagar e apagar
 *   continuam pedindo (modo "Pedir aprovação").
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'fs'
import { join } from 'path'
import matter from 'gray-matter'
import { getBundledAssetsDir } from '../utils/paths.ts'
import { debug } from '../utils/debug.ts'

export const MEMORIA_DIR = 'memoria'
export const ZYNTS_DIR = 'zynts'
const SKILLS_DIR = 'skills'
const GENERATED_FLAG = 'gerado-pelo-zynt-os'

export type ZyntTipo = 'area' | 'setor' | 'rotina'

export interface ZyntInfo {
  /** Nome da pasta (ex.: "zeca") — também é o slug da skill e o @menção */
  slug: string
  /** Nome próprio (ex.: "Zeca") */
  nome: string
  /** Título completo (ex.: "Zeca, o Zynt do dono") */
  titulo: string
  /** Função depois do "o Zynt" (ex.: "do dono") */
  funcao: string
  /** A promessa em uma frase de dono */
  promessa: string
  /** Frase curta usada para decidir quando chamar */
  descricao: string
  tipo: ZyntTipo
  /** Área ou setor ("Vendas", "Agro"…) */
  grupo: string
  /** Exemplos de pedido ("Peça assim") */
  exemplos: string[]
  /** Caminho absoluto da pasta do Zynt */
  path: string
}

/** Lê a ficha AGENTS.md de um Zynt. Devolve null se a pasta não for um Zynt. */
export function readZynt(dir: string): ZyntInfo | null {
  const file = join(dir, 'AGENTS.md')
  if (!existsSync(file)) return null
  let parsed: matter.GrayMatterFile<string>
  try {
    parsed = matter(readFileSync(file, 'utf-8'))
  } catch {
    return null
  }
  const fm = parsed.data as Record<string, unknown>
  const tipo = String(fm.tipo ?? '') as ZyntTipo
  if (!['area', 'setor', 'rotina'].includes(tipo)) return null
  const body = parsed.content
  const titulo = body.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? String(fm.name ?? '')
  const [nome, funcaoRaw] = titulo.split(/,\s*o Zynt\s*/i)
  const promessa = body.match(/^>\s*(.+)$/m)?.[1]?.trim() ?? ''
  const pecaLinha = body.match(/^Peça assim:\s*(.+)$/m)?.[1] ?? ''
  const exemplos = [...pecaLinha.matchAll(/"([^"]+)"/g)].map((m) => m[1]!)
  const slug = dir.replace(/[\\/]+$/, '').split(/[\\/]/).pop()!
  return {
    slug,
    nome: (nome ?? slug).trim(),
    titulo,
    funcao: (funcaoRaw ?? '').trim(),
    promessa,
    descricao: String(fm.description ?? promessa),
    tipo,
    grupo: String(fm.area ?? fm.setor ?? ''),
    exemplos,
    path: dir,
  }
}

/** Lista os Zynts instalados na pasta da empresa, na ordem: área, setor, rotina. */
export function listZynts(workspaceRoot: string): ZyntInfo[] {
  const base = join(workspaceRoot, ZYNTS_DIR)
  if (!existsSync(base)) return []
  const order: Record<ZyntTipo, number> = { area: 0, setor: 1, rotina: 2 }
  return readdirSync(base, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => readZynt(join(base, e.name)))
    .filter((z): z is ZyntInfo => z !== null)
    .sort((a, b) => order[a.tipo] - order[b.tipo] || a.grupo.localeCompare(b.grupo, 'pt-BR') || a.nome.localeCompare(b.nome, 'pt-BR'))
}

// ── Memória da empresa ─────────────────────────────────────────────────────

const MEMORIA_ARQUIVOS: Record<string, string> = {
  'LEIA-ME.md': `# Memória da empresa

Esta pasta é da empresa. Tudo aqui é texto simples: abre no Bloco de Notas, no Word ou em qualquer editor.
Os Zynts leem esta pasta antes de trabalhar e anotam aqui o que aprendem. Se um dia a empresa sair do Zynt.OS, leva a pasta inteira.

- \`empresa.md\`: quem é a empresa, o que vende, como fala, quem vê o quê
- \`pessoas.md\`: quem é quem e quem decide o quê
- \`indicadores.md\`: os números que a empresa acompanha
- \`processos/\`: um arquivo por processo mapeado
- \`clientes/\`: um arquivo por cliente importante
- \`decisoes/\`: o que foi decidido, quando e por quê
`,
  'empresa.md': `# A empresa

_Preenchido no Diagnóstico AI-Ready. Pode editar à vontade._

## Quem somos

## O que vendemos e para quem

## Como falamos com o cliente

## Quem vê o quê
_Regra de transparência: todo funcionário sabe quem pode ver as conversas dele com um Zynt._
`,
  'pessoas.md': `# Pessoas

| Nome | Papel | Decide sobre | Contato preferido |
|---|---|---|---|
`,
  'indicadores.md': `# Indicadores

| Indicador | Como medimos | Fonte | Valor atual | Meta |
|---|---|---|---|---|
`,
}
const MEMORIA_PASTAS = ['processos', 'clientes', 'decisoes']

function ensureMemoria(root: string): void {
  const dir = join(root, MEMORIA_DIR)
  mkdirSync(dir, { recursive: true })
  for (const [nome, texto] of Object.entries(MEMORIA_ARQUIVOS)) {
    const f = join(dir, nome)
    if (!existsSync(f)) writeFileSync(f, texto, 'utf-8')
  }
  for (const p of MEMORIA_PASTAS) mkdirSync(join(dir, p), { recursive: true })
}

// ── Zynts ──────────────────────────────────────────────────────────────────

function copyMissingZynts(root: string): void {
  const bundled = getBundledAssetsDir('zynts')
  if (!bundled) return
  const dest = join(root, ZYNTS_DIR)
  mkdirSync(dest, { recursive: true })
  for (const entry of readdirSync(bundled, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    const target = join(dest, entry.name)
    if (existsSync(target)) continue // nunca sobrescreve o Zynt da empresa
    cpSync(join(bundled, entry.name), target, { recursive: true })
  }
}

function yamlString(value: string): string {
  return JSON.stringify(value)
}

function zyntIconSvg(z: ZyntInfo): string {
  const cor = z.tipo === 'area' ? '#0294B4' : z.tipo === 'setor' ? '#1F5FAF' : '#5B6B82'
  const inicial = z.nome.charAt(0).toUpperCase()
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${cor}"/><text x="32" y="43" text-anchor="middle" font-family="Inter Tight, Segoe UI, sans-serif" font-weight="800" font-size="30" fill="#ffffff">${inicial}</text></svg>\n`
}

function zyntSkillMarkdown(z: ZyntInfo): string {
  const ficha = matter(readFileSync(join(z.path, 'AGENTS.md'), 'utf-8')).content.trim()
  return `---
name: ${yamlString(z.titulo)}
description: ${yamlString(z.descricao)}
zynt: ${z.slug}
tipo: ${z.tipo}
${GENERATED_FLAG}: true
---
<!-- Gerado pelo Zynt.OS a partir de zynts/${z.slug}/AGENTS.md. Para mudar este Zynt, edite a ficha lá. -->

A partir de agora você trabalha como **${z.titulo}**, um Zynt da Zyntos. Siga a ficha abaixo à risca.

- A memória da empresa fica na pasta \`memoria/\` do espaço de trabalho. Leia o que a ficha pede antes de agir e anote lá o que aprender, sempre com a ferramenta de escrever ou editar arquivo (nunca terminal ou script).
- As skills deste Zynt ficam em \`zynts/${z.slug}/skills/\` (quando existirem).
- Responda em português do Brasil, frase curta, número com fonte.

${ficha}
`
}

const TIPO_TITULO: Record<ZyntTipo, string> = { area: 'Por área', setor: 'Por setor', rotina: 'De rotina' }

/** zynts/INDICE.md: um arquivo só com todos os Zynts, para o agente ler sem varrer pastas. */
function writeZyntsIndex(root: string, zynts: ZyntInfo[]): void {
  const linhas = ['# Zynts desta empresa', '', '_Gerado pelo Zynt.OS a cada abertura. Para mudar um Zynt, edite a ficha dele em zynts/<nome>/AGENTS.md._', '']
  for (const tipo of ['area', 'setor', 'rotina'] as const) {
    const grupo = zynts.filter((z) => z.tipo === tipo)
    if (grupo.length === 0) continue
    linhas.push(`## ${TIPO_TITULO[tipo]}`, '', '| Zynt | Grupo | Quando chamar | Skill |', '|---|---|---|---|')
    for (const z of grupo) linhas.push(`| ${z.titulo} | ${z.grupo} | ${z.descricao.replace(/\|/g, '/')} | [skill:${z.slug}] |`)
    linhas.push('')
  }
  writeFileSync(join(root, ZYNTS_DIR, 'INDICE.md'), linhas.join('\n'), 'utf-8')
}

function syncZyntSkills(root: string): void {
  const skillsDir = join(root, SKILLS_DIR)
  mkdirSync(skillsDir, { recursive: true })
  const zynts = listZynts(root)
  if (zynts.length > 0) writeZyntsIndex(root, zynts)
  for (const z of zynts) {
    const dir = join(skillsDir, z.slug)
    const file = join(dir, 'SKILL.md')
    if (existsSync(file)) {
      // Só regenera o que o próprio Zynt.OS gerou; uma skill escrita à mão com o mesmo nome fica.
      try {
        if (matter(readFileSync(file, 'utf-8')).data?.[GENERATED_FLAG] !== true) continue
      } catch {
        continue
      }
    }
    mkdirSync(dir, { recursive: true })
    writeFileSync(file, zyntSkillMarkdown(z), 'utf-8')
    const icon = join(dir, 'icon.svg')
    if (!existsSync(icon)) writeFileSync(icon, zyntIconSvg(z), 'utf-8')

    // Skills do próprio Zynt (padrão aberto) entram no índice do app se ainda não existirem.
    const own = join(z.path, 'skills')
    if (existsSync(own) && statSync(own).isDirectory()) {
      for (const s of readdirSync(own, { withFileTypes: true })) {
        if (!s.isDirectory() || existsSync(join(skillsDir, s.name))) continue
        cpSync(join(own, s.name), join(skillsDir, s.name), { recursive: true })
      }
    }
  }
}

const MANAGED_FLAG = 'gerenciado-pelo-zynt-os'

/**
 * Skills da Zyntos que vêm com o app (o Diagnóstico). Ficam atualizadas: a cada
 * abertura, a versão do app substitui a instalada, desde que a instalada ainda
 * tenha `gerenciado-pelo-zynt-os: true`. Quem quiser a própria versão apaga essa
 * linha e o app não mexe mais.
 */
function syncZyntosSkills(root: string): void {
  const bundled = getBundledAssetsDir('zyntos-skills')
  if (!bundled) return
  for (const entry of readdirSync(bundled, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    const target = join(root, SKILLS_DIR, entry.name)
    const targetFile = join(target, 'SKILL.md')
    if (existsSync(targetFile)) {
      try {
        const local = readFileSync(targetFile, 'utf-8')
        if (matter(local).data?.[MANAGED_FLAG] !== true) continue // a empresa assumiu esta skill
        if (local === readFileSync(join(bundled, entry.name, 'SKILL.md'), 'utf-8')) continue
      } catch {
        continue
      }
    }
    cpSync(join(bundled, entry.name), target, { recursive: true, force: true })
  }
}

// ── Permissões: escrever na memória não pede OK ────────────────────────────

function memoriaWriteGlob(root: string): string {
  const p = join(root, MEMORIA_DIR).replace(/\\/g, '/')
  return `${process.platform === 'win32' ? p.toLowerCase() : p}/**`
}

function ensureMemoriaWritable(root: string): void {
  const file = join(root, 'permissions.json')
  let data: Record<string, unknown> = {}
  if (existsSync(file)) {
    try {
      data = JSON.parse(readFileSync(file, 'utf-8'))
    } catch {
      return // arquivo do cliente com erro: não mexe
    }
  }
  const glob = memoriaWriteGlob(root)
  const atual = Array.isArray(data.allowedWritePaths) ? (data.allowedWritePaths as string[]) : []
  if (atual.includes(glob)) return
  data.allowedWritePaths = [...atual, glob]
  writeFileSync(file, JSON.stringify(data, null, 2) + '\n', 'utf-8')
}

// ── Atalhos da conversa nova ───────────────────────────────────────────────

/** Atalhos que aparecem numa conversa vazia. Um clique envia o pedido. */
export const ZYNTOS_CHAT_STARTERS = [
  { label: 'Fazer o Diagnóstico AI-Ready', prompt: '[skill:diagnostico-ai-ready] Vamos começar o diagnóstico da minha empresa.' },
  { label: 'Zeca: o que precisa de mim hoje?', prompt: '[skill:zeca] O que precisa de mim hoje?' },
  { label: 'O que a memória da empresa já sabe?', prompt: 'Leia a memória da empresa e me diga, em poucas linhas, o que já está anotado e o que ainda falta.' },
]

// ── Entrada ────────────────────────────────────────────────────────────────

const prepared = new Set<string>()

/**
 * Deixa a pasta da empresa pronta: memória, Zynts, skills e permissão de anotar
 * na memória. Idempotente e barato; roda uma vez por pasta a cada abertura do app.
 */
export function ensureZyntOsWorkspace(root: string): void {
  if (prepared.has(root)) return
  prepared.add(root)
  try {
    ensureMemoria(root)
    copyMissingZynts(root)
    syncZyntosSkills(root)
    syncZyntSkills(root)
    ensureMemoriaWritable(root)
  } catch (error) {
    debug('[zynt-os] Falha ao preparar a pasta da empresa:', error)
  }
}

/** Para testes. */
export function _resetPreparedForTests(): void {
  prepared.clear()
}

