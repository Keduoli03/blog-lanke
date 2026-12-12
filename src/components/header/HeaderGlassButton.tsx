import type { ComponentProps } from 'react'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { glassIconButtonClassName } from '@/styles/glass-theme'

type Props = Pick<
  ComponentProps<typeof GlassButton>,
  | 'aria-label'
  | 'aria-haspopup'
  | 'aria-keyshortcuts'
  | 'aria-expanded'
  | 'aria-controls'
  | 'icon'
  | 'onClick'
  | 'ref'
>

export function HeaderGlassButton(props: Props) {
  return <GlassButton material="tinted" size="md" className={glassIconButtonClassName} {...props} />
}
