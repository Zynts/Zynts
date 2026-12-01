/**
 * Zynt.OS — entrada com os créditos grátis da Zyntos.
 * Pede o e-mail, envia um código de 6 dígitos e, confirmado, cria a conexão
 * "Créditos Zyntos" com o token pessoal (a chave da Zyntos fica no servidor).
 */
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { CraftAgentsSymbol } from "@/components/icons/CraftAgentsSymbol"
import { StepFormLayout, BackButton, ContinueButton } from "./primitives"
import { requestCreditsCode, confirmCreditsCode, type CreditsConfirmResult } from "@/lib/zyntos/credits-client"

interface ZyntosCreditsStepProps {
  onBack: () => void
  /** Chamado com o token pessoal e os modelos liberados; o wizard cria a conexão */
  onConfirmed: (result: CreditsConfirmResult) => void
  status: 'idle' | 'validating' | 'success' | 'error'
  errorMessage?: string
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function ZyntosCreditsStep({ onBack, onConfirmed, status, errorMessage }: ZyntosCreditsStepProps) {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [codigo, setCodigo] = useState('')
  const [fase, setFase] = useState<'email' | 'codigo'>('email')
  const [busy, setBusy] = useState(false)
  const [erro, setErro] = useState<string | undefined>()

  const enviar = async () => {
    if (!EMAIL_RE.test(email.trim())) { setErro(t("zyntos.credits.invalidEmail")); return }
    setBusy(true); setErro(undefined)
    try { await requestCreditsCode(email.trim()); setFase('codigo') }
    catch (e) { setErro(e instanceof Error ? e.message : String(e)) }
    finally { setBusy(false) }
  }

  const confirmar = async () => {
    if (!/^\d{6}$/.test(codigo.trim())) { setErro(t("zyntos.credits.invalidCode")); return }
    setBusy(true); setErro(undefined)
    try { onConfirmed(await confirmCreditsCode(email.trim(), codigo.trim())) }
    catch (e) { setErro(e instanceof Error ? e.message : String(e)) }
    finally { setBusy(false) }
  }

  const shownError = erro ?? (status === 'error' ? errorMessage : undefined)
  const loading = busy || status === 'validating'

  return (
    <StepFormLayout
      iconElement={<CraftAgentsSymbol className="h-7" />}
      title={t("zyntos.credits.title")}
      description={t("zyntos.credits.description")}
      actions={
        <>
          <BackButton onClick={fase === 'codigo' ? () => setFase('email') : onBack} disabled={loading}>
            {t("common.back")}
          </BackButton>
          <ContinueButton
            onClick={fase === 'email' ? enviar : confirmar}
            loading={loading}
            loadingText={t("zyntos.credits.wait")}
          >
            {fase === 'email' ? t("zyntos.credits.sendCode") : t("zyntos.credits.confirm")}
          </ContinueButton>
        </>
      }
    >
      <div className="space-y-3">
        {fase === 'email' ? (
          <label className="block space-y-1.5">
            <span className="text-label font-medium text-foreground">{t("zyntos.credits.emailLabel")}</span>
            <input
              type="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') enviar() }}
              placeholder="voce@empresa.com.br"
              className="w-full h-9 rounded-md bg-background px-3 text-label ring-1 ring-inset ring-border focus:ring-accent outline-none"
            />
          </label>
        ) : (
          <label className="block space-y-1.5">
            <span className="text-label font-medium text-foreground">{t("zyntos.credits.codeLabel", { email })}</span>
            <input
              inputMode="numeric"
              autoFocus
              maxLength={6}
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))}
              onKeyDown={(e) => { if (e.key === 'Enter') confirmar() }}
              placeholder="000000"
              className="w-full h-9 rounded-md bg-background px-3 text-label tracking-[0.3em] font-mono ring-1 ring-inset ring-border focus:ring-accent outline-none"
            />
          </label>
        )}
        <p className="text-label-sm text-secondary">{t("zyntos.credits.privacy")}</p>
        {shownError && (
          <div className="rounded-md bg-destructive-tint text-destructive text-label p-3">{shownError}</div>
        )}
      </div>
    </StepFormLayout>
  )
}
