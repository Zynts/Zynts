import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { Key, Monitor, Waypoints } from "lucide-react"
import { CraftAgentsSymbol } from "@/components/icons/CraftAgentsSymbol"
import { StepFormLayout } from "./primitives"


/**
 * The high-level provider choice the user makes on first launch.
 * Zynt.OS: sem logins de assinatura (Claude, ChatGPT, Copilot). Entradas:
 * créditos da Zyntos (só quando o servidor estiver ligado), OpenRouter num
 * clique, chave própria e modelo local.
 */
export type ProviderChoice = 'zyntos_credits' | 'openrouter' | 'api_key' | 'local'

interface ProviderOption {
  id: ProviderChoice
  name: string
  description: string
  icon: React.ReactNode
}

const PROVIDER_ICONS: Record<ProviderChoice, React.ReactNode> = {
  zyntos_credits: <CraftAgentsSymbol className="size-6" />,
  openrouter: <Waypoints className="size-6 p-0.5" strokeWidth={1.75} />,
  api_key: <Key className="size-6 p-0.5" strokeWidth={1.75} />,
  local: <Monitor className="size-6 p-0.5" strokeWidth={1.75} />,
}

interface ProviderSelectStepProps {
  /** Called when the user selects a provider */
  onSelect: (choice: ProviderChoice) => void
  /** Called when the user chooses to skip setup */
  onSkip?: () => void
  /** Zynt.OS: mostra os créditos da Zyntos só quando o servidor de créditos estiver ligado */
  creditsAvailable?: boolean
}

/**
 * ProviderSelectStep — First screen after install.
 *
 * Welcomes the user and asks them to pick their subscription / auth method.
 * Selecting a card immediately advances to the next step.
 */
export function ProviderSelectStep({ onSelect, onSkip, creditsAvailable = false }: ProviderSelectStepProps) {
  const { t } = useTranslation()

  const PROVIDER_OPTIONS: ProviderOption[] = [
    ...(creditsAvailable ? [{
      id: 'zyntos_credits' as const,
      name: t("zyntos.providerSelect.credits"),
      description: t("zyntos.providerSelect.creditsDesc"),
      icon: PROVIDER_ICONS.zyntos_credits,
    }] : []),
    {
      id: 'openrouter',
      name: t("zyntos.providerSelect.openrouter"),
      description: t("zyntos.providerSelect.openrouterDesc"),
      icon: PROVIDER_ICONS.openrouter,
    },
    {
      id: 'api_key',
      name: t("zyntos.providerSelect.apiKey"),
      description: t("zyntos.providerSelect.apiKeyDesc"),
      icon: PROVIDER_ICONS.api_key,
    },
    {
      id: 'local',
      name: t("zyntos.providerSelect.local"),
      description: t("zyntos.providerSelect.localDesc"),
      icon: PROVIDER_ICONS.local,
    },
  ]

  return (
    <StepFormLayout
      iconElement={<CraftAgentsSymbol className="h-7 text-accent" />}
      title={t("zyntos.providerSelect.title")}
      description={t("zyntos.providerSelect.description")}
    >
      {/* Provider tiles (mockup .prov-opt): hairline ring, mark in the text color, name + one-line
          description. Choosing one still advances immediately. */}
      <div className="flex flex-col gap-1.5">
        {PROVIDER_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => onSelect(option.id)}
            className={cn(
              "motion-press flex w-full min-h-[52px] items-center gap-3 rounded-md px-3 py-2 text-left",
              "ring-1 ring-inset ring-border hover:bg-fill-hover active:bg-fill-pressed",
            )}
          >
            <span className="flex size-6 shrink-0 items-center justify-center text-foreground">
              {option.icon}
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-label font-medium text-foreground">{option.name}</span>
              <span className="block text-label-sm text-secondary">
                {option.description}
              </span>
            </span>
          </button>
        ))}
      </div>

      {onSkip && (
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={onSkip}
            className="min-h-6 text-label text-accent underline underline-offset-2 decoration-accent/40 hover:decoration-accent"
          >
            {t("onboarding.providerSelect.setupLater")}
          </button>
        </div>
      )}
    </StepFormLayout>
  )
}
