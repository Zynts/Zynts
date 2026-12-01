/**
 * Zynt.OS — assinatura de código do Windows, configurável por variável de ambiente.
 *
 * O electron-builder chama esta função para cada .exe/.dll a assinar
 * (win.signtoolOptions.sign em electron-builder.yml). O modo vem de
 * ZYNTOS_ASSINATURA:
 *
 *   nenhuma   (padrão) não assina. O alfa sai assim; o Windows mostra o aviso
 *             do SmartScreen.
 *   signpath  não assina aqui. O instalador é assinado depois, pelo SignPath
 *             Foundation, no GitHub Actions (projeto de código aberto). Ver
 *             docs/zyntos/assinatura-windows.md.
 *   pfx       certificado da própria Zyntos em arquivo .pfx/.p12
 *             (ZYNTOS_CERT_ARQUIVO + ZYNTOS_CERT_SENHA), assinado com signtool.
 *   loja      certificado instalado no Windows ou em token/nuvem (Certum
 *             SimplySign, Sectigo etc.), escolhido pela impressão digital
 *             (ZYNTOS_CERT_SHA1), assinado com signtool.
 *
 * Trocar de SignPath para um certificado da Zyntos é só mudar as variáveis:
 * nenhum arquivo do app muda.
 */
const { execFileSync } = require('node:child_process')

const TIMESTAMP_URL = process.env.ZYNTOS_TIMESTAMP_URL || 'http://timestamp.digicert.com'

function signtool() {
  return process.env.ZYNTOS_SIGNTOOL || 'signtool.exe'
}

/** @param {{ path: string, hash?: string }} configuration */
module.exports = async function assinarWindows(configuration) {
  const modo = (process.env.ZYNTOS_ASSINATURA || 'nenhuma').toLowerCase()
  const arquivo = configuration.path

  if (modo === 'nenhuma' || modo === 'signpath') {
    // signpath: a assinatura acontece fora desta máquina, depois do build.
    return
  }

  // Só sha256: o sha1 não é mais aceito para código novo.
  if (configuration.hash && configuration.hash !== 'sha256') return

  const base = ['sign', '/fd', 'sha256', '/tr', TIMESTAMP_URL, '/td', 'sha256', '/d', 'Zynt.OS', '/du', 'https://zyntos.com']

  if (modo === 'pfx') {
    const cert = process.env.ZYNTOS_CERT_ARQUIVO
    const senha = process.env.ZYNTOS_CERT_SENHA
    if (!cert) throw new Error('ZYNTOS_ASSINATURA=pfx precisa de ZYNTOS_CERT_ARQUIVO')
    execFileSync(signtool(), [...base, '/f', cert, ...(senha ? ['/p', senha] : []), arquivo], { stdio: 'inherit' })
    return
  }

  if (modo === 'loja') {
    const sha1 = process.env.ZYNTOS_CERT_SHA1
    if (!sha1) throw new Error('ZYNTOS_ASSINATURA=loja precisa de ZYNTOS_CERT_SHA1 (impressão digital do certificado)')
    execFileSync(signtool(), [...base, '/sha1', sha1, arquivo], { stdio: 'inherit' })
    return
  }

  throw new Error(`ZYNTOS_ASSINATURA="${modo}" não é um modo conhecido (use nenhuma, signpath, pfx ou loja)`)
}
