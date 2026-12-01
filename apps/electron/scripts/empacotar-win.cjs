/**
 * Zynt.OS — gera o instalador do Windows sem executar programas sem assinatura.
 *
 * Para embutir o desinstalador, o electron-builder roda um .exe recém-criado e
 * sem assinatura. Com o Controle Inteligente de Aplicativos do Windows 11 ligado,
 * o Windows bloqueia essa execução ("spawn UNKNOWN") e o build falha.
 *
 * O próprio electron-builder tem outro caminho (usado no macOS Catalina) que
 * extrai o desinstalador do arquivo, sem executar nada (UninstallerReader).
 * Este script liga esse caminho e chama o electron-builder normalmente.
 *
 * Uso (em apps/electron): node scripts/empacotar-win.cjs [--prepackaged release/win-unpacked]
 */
const path = require('node:path')

const macosVersion = require('app-builder-lib/out/util/macosVersion')
macosVersion.isMacOsCatalina = () => true // só decide o modo de extrair o desinstalador

const { build, Platform } = require('electron-builder')

const args = process.argv.slice(2)
const i = args.indexOf('--prepackaged')
const prepackaged = i >= 0 ? path.resolve(args[i + 1]) : undefined

build({
  targets: Platform.WINDOWS.createTarget(['nsis'], require('builder-util').Arch.x64),
  config: path.join(__dirname, '..', 'electron-builder.yml'),
  ...(prepackaged ? { prepackaged } : {}),
})
  .then((files) => {
    console.log('Instalador gerado:', files.filter((f) => f.endsWith('.exe')).join(', '))
  })
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
