// Zynt.OS — servidor dos créditos grátis da Zyntos.
//
// Guarda a chave da Zyntos (nunca vai para o app) e controla o teto por pessoa.
// Fala o formato da OpenAI, então o app usa como uma conexão comum.
// DESLIGADO por padrão: só atende com CREDITOS_LIGADOS=true.
//
// Rotas:
//   GET  /v1/status                 { ligado, modelos }
//   POST /v1/cadastro   {email}     manda um código de 6 números por e-mail
//   POST /v1/confirmar  {email,codigo} → { token, saldoUsd, modelos }
//   GET  /v1/saldo                  (Bearer token) → { saldoUsd, gastoUsd }
//   GET  /v1/models                 (Bearer token) lista de modelos liberados
//   POST /v1/chat/completions       (Bearer token) repassa ao provedor e desconta o custo real
//   GET  /admin/leads.csv           (Bearer ADMIN_TOKEN) cadastros para o comercial
//
// Configuração por variáveis de ambiente (ver .env.example). Sem dependências além do nodemailer.
import { createServer } from 'node:http'
import { randomBytes, randomInt, createHash, timingSafeEqual } from 'node:crypto'
import { readFileSync, writeFileSync, renameSync, existsSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'

const env = process.env
const CONFIG = {
  ligado: env.CREDITOS_LIGADOS === 'true',
  porta: Number(env.PORT || 3000),
  upstreamUrl: env.UPSTREAM_URL || 'https://openrouter.ai/api/v1',
  upstreamKey: env.UPSTREAM_API_KEY || '',
  modelos: (env.MODELOS_LIBERADOS || 'anthropic/claude-sonnet-5.5,google/gemini-3.5-flash').split(',').map((m) => m.trim()).filter(Boolean),
  tetoPessoaUsd: Number(env.TETO_POR_PESSOA_USD || 2),
  ativacoesMes: Number(env.ATIVACOES_POR_MES || 50),
  dados: env.ARQUIVO_DADOS || join(dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), 'dados', 'creditos.json'),
  adminToken: env.ADMIN_TOKEN || '',
  origem: env.CORS_ORIGEM || '*',
}

// ── Armazenamento: um arquivo JSON, gravado de forma atômica ────────────────
function carregar() {
  if (!existsSync(CONFIG.dados)) return { pessoas: {}, codigos: {}, tokens: {} }
  return JSON.parse(readFileSync(CONFIG.dados, 'utf-8'))
}
let db = carregar()
function salvar() {
  mkdirSync(dirname(CONFIG.dados), { recursive: true })
  const tmp = CONFIG.dados + '.tmp'
  writeFileSync(tmp, JSON.stringify(db, null, 1))
  renameSync(tmp, CONFIG.dados)
}
const hash = (s) => createHash('sha256').update(s).digest('hex')
const mesAtual = () => new Date().toISOString().slice(0, 7)

// ── E-mail do código ────────────────────────────────────────────────────────
async function enviarCodigo(email, codigo) {
  if (!env.SMTP_HOST) {
    console.log(`[dev] código para ${email}: ${codigo}`) // sem SMTP (teste local)
    return
  }
  const { default: nodemailer } = await import('nodemailer')
  const t = nodemailer.createTransport({
    host: env.SMTP_HOST, port: Number(env.SMTP_PORT || 465), secure: env.SMTP_PORT !== '587',
    auth: { user: env.SMTP_USUARIO, pass: env.SMTP_SENHA },
  })
  await t.sendMail({
    from: env.SMTP_REMETENTE || env.SMTP_USUARIO,
    to: email,
    subject: `Seu código do Zynt.OS: ${codigo}`,
    text: `Seu código para ativar os créditos do Zynt.OS é ${codigo}.\nEle vale por 15 minutos.\n\nSe não foi você, ignore este e-mail.\n\nZyntos`,
  })
}

// ── Utilidades HTTP ─────────────────────────────────────────────────────────
function responder(res, status, corpo) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': CONFIG.origem,
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  })
  res.end(JSON.stringify(corpo))
}
async function lerJson(req, limite = 2_000_000) {
  let total = 0
  const partes = []
  for await (const p of req) {
    total += p.length
    if (total > limite) throw Object.assign(new Error('pedido grande demais'), { status: 413 })
    partes.push(p)
  }
  return partes.length ? JSON.parse(Buffer.concat(partes).toString('utf-8')) : {}
}
function pessoaDoToken(req) {
  const m = (req.headers.authorization || '').match(/^Bearer\s+(.+)$/)
  if (!m) return null
  const email = db.tokens[hash(m[1])]
  return email ? db.pessoas[email] : null
}
const limiteIp = new Map()
function muitoRapido(ip) {
  const agora = Date.now()
  const lista = (limiteIp.get(ip) || []).filter((t) => agora - t < 60 * 60_000)
  lista.push(agora)
  limiteIp.set(ip, lista)
  return lista.length > 10 // no máximo 10 pedidos de código por hora por IP
}
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// ── Rotas ───────────────────────────────────────────────────────────────────
async function rota(req, res) {
  const url = new URL(req.url, 'http://x')
  if (req.method === 'OPTIONS') return responder(res, 204, {})

  if (url.pathname === '/v1/status') {
    return responder(res, 200, { ligado: CONFIG.ligado && !!CONFIG.upstreamKey, modelos: CONFIG.ligado ? CONFIG.modelos : [] })
  }
  if (url.pathname === '/admin/leads.csv') {
    const tok = (req.headers.authorization || '').replace(/^Bearer\s+/, '')
    if (!CONFIG.adminToken || tok.length !== CONFIG.adminToken.length || !timingSafeEqual(Buffer.from(tok), Buffer.from(CONFIG.adminToken))) {
      return responder(res, 401, { erro: 'não autorizado' })
    }
    const linhas = ['email,cadastro,gasto_usd', ...Object.values(db.pessoas).map((p) => `${p.email},${p.criadoEm},${p.gastoUsd.toFixed(4)}`)]
    res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8' })
    return res.end(linhas.join('\n'))
  }
  if (!CONFIG.ligado || !CONFIG.upstreamKey) {
    return responder(res, 503, { erro: 'Os créditos da Zyntos ainda não estão disponíveis. Use o OpenRouter ou a sua chave de API.' })
  }

  if (url.pathname === '/v1/cadastro' && req.method === 'POST') {
    if (muitoRapido(req.socket.remoteAddress || '')) return responder(res, 429, { erro: 'Muitos pedidos. Tente de novo mais tarde.' })
    const email = String((await lerJson(req)).email || '').trim().toLowerCase()
    if (!EMAIL_RE.test(email)) return responder(res, 400, { erro: 'E-mail inválido.' })
    const codigo = String(randomInt(0, 1_000_000)).padStart(6, '0')
    db.codigos[email] = { hash: hash(codigo + email), expira: Date.now() + 15 * 60_000, tentativas: 0 }
    salvar()
    await enviarCodigo(email, codigo)
    return responder(res, 200, { ok: true })
  }

  if (url.pathname === '/v1/confirmar' && req.method === 'POST') {
    const corpo = await lerJson(req)
    const email = String(corpo.email || '').trim().toLowerCase()
    const pendente = db.codigos[email]
    if (!pendente || pendente.expira < Date.now()) return responder(res, 400, { erro: 'Código vencido. Peça outro.' })
    if (++pendente.tentativas > 5) { delete db.codigos[email]; salvar(); return responder(res, 429, { erro: 'Tentativas demais. Peça outro código.' }) }
    if (hash(String(corpo.codigo || '') + email) !== pendente.hash) { salvar(); return responder(res, 400, { erro: 'Código errado.' }) }
    delete db.codigos[email]

    let pessoa = db.pessoas[email]
    if (!pessoa) {
      const mes = mesAtual()
      const ativacoes = Object.values(db.pessoas).filter((p) => p.criadoEm.startsWith(mes)).length
      if (ativacoes >= CONFIG.ativacoesMes) {
        salvar()
        return responder(res, 503, { erro: 'Os créditos deste mês acabaram. Use o OpenRouter ou a sua chave de API.' })
      }
      pessoa = db.pessoas[email] = { email, criadoEm: new Date().toISOString(), gastoUsd: 0, tetoUsd: CONFIG.tetoPessoaUsd }
    }
    const token = randomBytes(32).toString('base64url')
    db.tokens[hash(token)] = email
    salvar()
    return responder(res, 200, { token, saldoUsd: Math.max(0, pessoa.tetoUsd - pessoa.gastoUsd), modelos: CONFIG.modelos })
  }

  const pessoa = pessoaDoToken(req)
  if (!pessoa) return responder(res, 401, { erro: 'Token inválido. Ative os créditos de novo.' })

  if (url.pathname === '/v1/saldo') return responder(res, 200, { saldoUsd: Math.max(0, pessoa.tetoUsd - pessoa.gastoUsd), gastoUsd: pessoa.gastoUsd })
  if (url.pathname === '/v1/models') {
    return responder(res, 200, { object: 'list', data: CONFIG.modelos.map((id) => ({ id, object: 'model', owned_by: 'zyntos' })) })
  }

  if (url.pathname === '/v1/chat/completions' && req.method === 'POST') {
    if (pessoa.gastoUsd >= pessoa.tetoUsd) {
      return responder(res, 402, { erro: 'Seus créditos da Zyntos acabaram. Entre com o OpenRouter ou use a sua chave de API para continuar.' })
    }
    const corpo = await lerJson(req)
    if (!CONFIG.modelos.includes(corpo.model)) return responder(res, 400, { erro: `Modelo não liberado nos créditos: ${corpo.model}` })
    corpo.usage = { include: true } // o OpenRouter devolve o custo real no fim da resposta
    if (corpo.stream) corpo.stream_options = { ...(corpo.stream_options || {}), include_usage: true }

    const up = await fetch(`${CONFIG.upstreamUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${CONFIG.upstreamKey}`, 'X-Title': 'Zynt.OS (créditos Zyntos)' },
      body: JSON.stringify(corpo),
    })
    res.writeHead(up.status, {
      'Content-Type': up.headers.get('content-type') || 'application/json',
      'Access-Control-Allow-Origin': CONFIG.origem,
      'Cache-Control': 'no-cache',
    })
    let custo = 0
    let resto = ''
    const decoder = new TextDecoder()
    for await (const pedaco of up.body) {
      res.write(pedaco)
      resto += decoder.decode(pedaco, { stream: true })
      // Procura o custo no JSON final (sem stream) ou no último evento SSE (com stream)
      const linhas = resto.split('\n')
      resto = linhas.pop() || ''
      for (const l of linhas) custo = Math.max(custo, extrairCusto(l.replace(/^data:\s*/, '')))
    }
    custo = Math.max(custo, extrairCusto(resto.replace(/^data:\s*/, '')))
    res.end()
    if (custo > 0) {
      pessoa.gastoUsd += custo
      salvar()
    }
    return
  }
  return responder(res, 404, { erro: 'rota não encontrada' })
}

function extrairCusto(texto) {
  if (!texto || !texto.includes('"cost"')) return 0
  try {
    const j = JSON.parse(texto)
    return Number(j?.usage?.cost) || 0
  } catch {
    return 0
  }
}

createServer((req, res) => {
  rota(req, res).catch((e) => {
    console.error('[creditos]', e.message)
    if (!res.headersSent) responder(res, e.status || 500, { erro: 'Erro no servidor de créditos.' })
    else res.end()
  })
}).listen(CONFIG.porta, () => {
  console.log(`[creditos] porta ${CONFIG.porta} · ${CONFIG.ligado ? 'LIGADO' : 'desligado'} · teto US$ ${CONFIG.tetoPessoaUsd}/pessoa · ${CONFIG.ativacoesMes} ativações/mês`)
})
