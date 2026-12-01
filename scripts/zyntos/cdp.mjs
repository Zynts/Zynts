// Zynt.OS: ferramenta de desenvolvimento para capturar telas do app via Chrome DevTools Protocol.
// O app precisa estar aberto com --remote-debugging-port=9222.
// Uso:
//   node scripts/zyntos/cdp.mjs shot <arquivo.png> [largura altura]
//   node scripts/zyntos/cdp.mjs eval "<expressão JS>"
//   node scripts/zyntos/cdp.mjs text                (texto visível da janela)
import { writeFileSync } from 'node:fs'

const PORT = process.env.CDP_PORT || 9222
const [cmd, arg, w, h] = process.argv.slice(2)

const targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()
const page = targets.find((t) => t.type === 'page' && !t.url.startsWith('devtools://')) ?? targets[0]
const ws = new WebSocket(page.webSocketDebuggerUrl)
await new Promise((r) => ws.addEventListener('open', r, { once: true }))
let id = 0
const pending = new Map()
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data)
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id) }
})
const send = (method, params = {}) => new Promise((resolve) => { const i = ++id; pending.set(i, resolve); ws.send(JSON.stringify({ id: i, method, params })) })

if (cmd === 'shot') {
  if (w && h) await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: 1, mobile: false })
  const res = await send('Page.captureScreenshot', { format: 'png' })
  writeFileSync(arg, Buffer.from(res.result.data, 'base64'))
  if (w && h) await send('Emulation.clearDeviceMetricsOverride')
  console.log('ok', arg, page.url)
} else if (cmd === 'eval') {
  const res = await send('Runtime.evaluate', { expression: arg, awaitPromise: true, returnByValue: true })
  console.log(JSON.stringify(res.result?.result?.value ?? res.result, null, 2))
} else if (cmd === 'text') {
  const res = await send('Runtime.evaluate', { expression: 'document.body.innerText', returnByValue: true })
  console.log(res.result.result.value)
} else if (cmd === 'list') {
  console.log(targets.map((t) => `${t.type} ${t.url}`).join('\n'))
}
ws.close()
