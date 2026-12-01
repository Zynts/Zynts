// Zynt.OS: recalcula os valores estáticos do tema padrão em packages/ui/src/styles/tokens.css
// a partir de apps/electron/resources/themes/default.json (mesmo motor usado em tempo de execução).
// Uso: bun scripts/zyntos/gerar-tokens-tema.ts
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { deriveThemeRoles, DERIVED_ROLE_VARS } from '../../packages/shared/src/config/theme-roles.ts'
import { resolveThemeRoleInput } from '../../packages/shared/src/config/theme.ts'

const root = join(import.meta.dir, '..', '..')
const theme = JSON.parse(readFileSync(join(root, 'apps/electron/resources/themes/default.json'), 'utf-8'))
const cssPath = join(root, 'packages/ui/src/styles/tokens.css')
let css = readFileSync(cssPath, 'utf-8')

function patchBlock(selector: string, mode: 'light' | 'dark') {
  const input = resolveThemeRoleInput(theme, mode === 'dark')
  const { vars, report } = deriveThemeRoles(input, mode)
  const start = css.indexOf(`\n${selector} {\n`)
  const end = css.indexOf('\n}', start)
  let body = css.slice(start, end)
  const base = { '--background': input.background, '--foreground': input.foreground, '--accent': input.accent, '--info': input.info, '--success': input.success, '--destructive': input.destructive }
  for (const [name, value] of [...Object.entries(base), ...DERIVED_ROLE_VARS.map((n) => [n, vars[n]!] as const)]) {
    const re = new RegExp('(\\n\\s*' + name + ':\\s*)([^;]+)(;)')
    if (!re.test(body)) throw new Error(`${name} não encontrado em ${selector}`)
    body = body.replace(re, `$1${value}$3`)
  }
  css = css.slice(0, start) + body + css.slice(end)
  console.log(mode, 'texto', report.text.toFixed(2), 'destaque', report.accentText.toFixed(2), 'superfícies', report.surfaces)
}
patchBlock(':root', 'light')
patchBlock('.dark', 'dark')
writeFileSync(cssPath, css)
