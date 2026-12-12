import { riComputerLine } from '@/icons/ri'
import { StaticIcon } from './StaticIcon'
import { hoverDropdownLinkClassName } from './HoverDropdown'

export default function AboutQuickMenu() {
  return (
    <ul>
      <li>
        <a className={hoverDropdownLinkClassName} href="/services">
          <StaticIcon className="size-4 shrink-0 text-secondary" icon={riComputerLine} />
          <span>服务</span>
        </a>
      </li>
    </ul>
  )
}
