// Zynt.OS: gera os ícones do app a partir de apps/electron/resources/icon.svg.
// Uso (na raiz do repositório): bun scripts/zyntos/gerar-icones.mjs
// Saídas: icon.png (512, Linux), source.png (2048), icon.ico (Windows), icon.icns (macOS).
import sharp from 'sharp'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = join(import.meta.dirname, '..', '..', 'apps', 'electron', 'resources')
const svg = readFileSync(join(dir, 'icon.svg'))
const png = (size) => sharp(svg, { density: Math.max(72, (72 * size) / 1024) * 1.5 }).resize(size, size).png().toBuffer()

writeFileSync(join(dir, 'source.png'), await png(2048))
writeFileSync(join(dir, 'icon.png'), await png(512))

// ICO com PNGs embutidos (aceito pelo Windows Vista em diante).
const icoSizes = [16, 24, 32, 48, 64, 128, 256]
const icoImgs = await Promise.all(icoSizes.map(png))
const header = Buffer.alloc(6); header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(icoSizes.length, 4)
let offset = 6 + 16 * icoSizes.length
const entries = icoSizes.map((s, i) => {
  const e = Buffer.alloc(16)
  e.writeUInt8(s >= 256 ? 0 : s, 0); e.writeUInt8(s >= 256 ? 0 : s, 1)
  e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6)
  e.writeUInt32LE(icoImgs[i].length, 8); e.writeUInt32LE(offset, 12)
  offset += icoImgs[i].length
  return e
})
writeFileSync(join(dir, 'icon.ico'), Buffer.concat([header, ...entries, ...icoImgs]))

// ICNS com PNGs (ic07=128, ic08=256, ic09=512, ic10=1024).
const icns = [['ic07', 128], ['ic08', 256], ['ic09', 512], ['ic10', 1024]]
const parts = await Promise.all(icns.map(async ([type, s]) => {
  const data = await png(s)
  const h = Buffer.alloc(8); h.write(type, 0, 'ascii'); h.writeUInt32BE(data.length + 8, 4)
  return Buffer.concat([h, data])
}))
const body = Buffer.concat(parts)
const icnsHeader = Buffer.alloc(8); icnsHeader.write('icns', 0, 'ascii'); icnsHeader.writeUInt32BE(body.length + 8, 4)
writeFileSync(join(dir, 'icon.icns'), Buffer.concat([icnsHeader, body]))
console.log('Ícones gerados em', dir)
