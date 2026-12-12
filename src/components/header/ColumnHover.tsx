import ColumnQuickMenu from './ColumnQuickMenu'
import { HoverDropdown } from './HoverDropdown'
import type { ComponentProps, ReactElement } from 'react'

export default function ColumnHover({ children }: { children: ReactElement<ComponentProps<'a'>> }) {
  return <HoverDropdown trigger={children} panel={<ColumnQuickMenu />} />
}
