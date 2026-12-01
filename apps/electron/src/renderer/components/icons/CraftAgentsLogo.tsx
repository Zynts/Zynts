// Zynt.OS: logo do produto (cubo da Zyntos + nome). Substitui o logo do Craft Agents.
import { CraftAgentsSymbol } from './CraftAgentsSymbol'

interface CraftAgentsLogoProps {
  className?: string
}

export function CraftAgentsLogo({ className }: CraftAgentsLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2 ${className ?? ''}`}>
      <CraftAgentsSymbol className="h-[1em] w-auto" />
      <span className="font-display font-extrabold tracking-tight text-foreground">Zynt.OS</span>
    </span>
  )
}
