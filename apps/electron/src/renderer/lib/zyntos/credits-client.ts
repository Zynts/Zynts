/**
 * Zynt.OS — cliente do servidor de créditos grátis da Zyntos.
 *
 * O servidor (pasta `servidor-creditos/` na raiz do repositório) guarda a chave
 * da Zyntos e controla o teto por pessoa. A chave nunca vem para o app: o app
 * recebe só um token pessoal e conversa com o servidor no formato da OpenAI.
 * Enquanto o servidor estiver desligado, `status()` devolve `ligado: false` e
 * o app esconde a opção.
 */
import { ZYNTOS_CREDITS_URL } from '@craft-agent/shared/branding'

export interface CreditsStatus {
  ligado: boolean
  /** Modelos liberados nos créditos, o primeiro é o padrão */
  modelos?: string[]
}

export interface CreditsConfirmResult {
  token: string
  saldoUsd: number
  modelos: string[]
}

const TIMEOUT_MS = 8000

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(`${ZYNTOS_CREDITS_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
      signal: controller.signal,
    })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error((body as { erro?: string }).erro || `Erro ${res.status} no servidor de créditos`)
    }
    return body as T
  } finally {
    clearTimeout(timer)
  }
}

/** Nunca lança: sem servidor ou sem rede, os créditos ficam escondidos. */
export async function getCreditsStatus(): Promise<CreditsStatus> {
  try {
    return await call<CreditsStatus>('/v1/status')
  } catch {
    return { ligado: false }
  }
}

export function requestCreditsCode(email: string): Promise<{ ok: true }> {
  return call('/v1/cadastro', { method: 'POST', body: JSON.stringify({ email }) })
}

export function confirmCreditsCode(email: string, codigo: string): Promise<CreditsConfirmResult> {
  return call('/v1/confirmar', { method: 'POST', body: JSON.stringify({ email, codigo }) })
}

/** Endereço compatível com a OpenAI usado pela conexão "Créditos Zyntos". */
export const CREDITS_OPENAI_BASE_URL = `${ZYNTOS_CREDITS_URL}/v1`
