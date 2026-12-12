import AboutQuickMenu from './AboutQuickMenu'
import { HoverDropdown } from './HoverDropdown'
import type { ComponentProps, ReactElement } from 'react'

export default function AboutHover({ children }: { children: ReactElement<ComponentProps<'a'>> }) {
  return <HoverDropdown trigger={children} panel={<AboutQuickMenu />} />
}
