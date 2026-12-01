// Zynt.OS: símbolo do cubo da Zyntos (substitui o símbolo do Craft Agents).
interface CraftAgentsSymbolProps {
  className?: string
}

/**
 * Cubo da Zyntos, desenhado a partir do vetor original da marca.
 * As três faces mantêm as cores da marca. A face esquerda usa
 * `--zyntos-cube-left` para não sumir no fundo navy do tema escuro.
 */
export function CraftAgentsSymbol({ className }: CraftAgentsSymbolProps) {
  return (
    <svg
      viewBox="40 104 148 126"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Zynt.OS"
    >
      <path
        transform="matrix(1,0,0,-1,73.8692,107.57561)"
        d="M0 0C.652-1.023 1.176-1.747 1.597-2.529 10.903-19.709 20.171-36.908 29.523-54.061 30.442-55.749 30.54-57.04 29.588-58.773 20.171-76.025 10.851-93.328 1.492-110.612 1.121-111.297 .642-111.922 0-112.9-.71-111.681-1.297-110.736-1.825-109.758-10.91-92.983-19.953-76.175-29.129-59.445-30.319-57.281-30.312-55.665-29.133-53.507-19.963-36.777-10.92-19.976-1.832-3.194-1.297-2.203-.71-1.238 0 0"
        style={{ fill: 'var(--zyntos-cube-left, #040b3d)' }}
        fillRule="evenodd"
      />
      <path
        transform="matrix(1,0,0,-1,181.3968,156.8387)"
        d="M0 0C-8.489 .196-16.365 .339-24.235 .554-36.575 .9-48.913 1.33-61.25 1.629-63.237 1.675-64.567 2.144-65.691 3.989-75.973 20.868-86.355 37.69-96.704 54.531-96.997 55.006-97.229 55.521-97.649 56.329-96.733 56.453-96.017 56.649-95.303 56.629-75.653 56.114-56.003 55.567-36.354 55.065-34.516 55.013-33.212 54.557-32.153 52.817-21.81 35.832-11.366 18.92-.958 1.975-.678 1.519-.489 1.01 0 0"
        fill="#084082"
        fillRule="evenodd"
      />
      <path
        transform="matrix(1,0,0,-1,183.7578,169.21)"
        d="M0 0C-11.379-18.509-22.478-36.569-33.649-54.746-54.961-55.339-76.181-55.925-97.858-56.531-97.297-55.378-96.985-54.583-96.541-53.859-86.381-37.305-76.174-20.777-66.06-4.191-64.945-2.36-63.762-1.415-61.494-1.362-42.069-.926-22.648-.365-3.226 .143-2.359 .169-1.489 .071 0 0"
        fill="#0b8eb2"
        fillRule="evenodd"
      />
    </svg>
  )
}
