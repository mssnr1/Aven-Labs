/** Line icons in the family's style: 24 grid, 1.8 stroke, round ends. */
const props = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const

export const PlayIcon = ({ size = 22 }: { size?: number }) => (
  <svg {...props} width={size} height={size}>
    <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
  </svg>
)
export const PauseIcon = ({ size = 22 }: { size?: number }) => (
  <svg {...props} width={size} height={size}>
    <path d="M8.5 5.5v13M15.5 5.5v13" />
  </svg>
)
export const SkipIcon = ({ size = 22 }: { size?: number }) => (
  <svg {...props} width={size} height={size}>
    <path d="M6 6l8 6-8 6zM18 6v12" />
  </svg>
)
export const CloseIcon = ({ size = 22 }: { size?: number }) => (
  <svg {...props} width={size} height={size}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
)
export const CheckIcon = ({ size = 18 }: { size?: number }) => (
  <svg {...props} width={size} height={size}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
)
export const PlusIcon = ({ size = 22 }: { size?: number }) => (
  <svg {...props} width={size} height={size}>
    <path d="M12 5v14M5 12h14" />
  </svg>
)
