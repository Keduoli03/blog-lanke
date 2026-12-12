import { createMenuController, MenuItem } from '@ui-sdk/react/menu'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import config from '@/config.json'
import { riBallPenLine, riLinkM, riLinksLine, riRocket2Line, riTrainLine } from '@/icons/ri'
import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuTrigger,
} from '@/components/liquid-glass/glass-dropdown-menu'
import { glassIconButtonClassName } from '@/styles/glass-theme'
import { StaticIcon } from './StaticIcon'

const { socialLinks } = config
const HOVER_CLOSE_DELAY = 200
const iconMap = {
  'ri:train-line': riTrainLine,
  'ri:ball-pen-line': riBallPenLine,
  'ri:link-m': riLinkM,
}

export function SocialLinks() {
  const [controller] = useState(() => createMenuController())
  const openedByHover = useRef(false)
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  function cancelClose() {
    clearTimeout(closeTimer.current)
  }

  useEffect(() => cancelClose, [])

  function openOnHover(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse') return
    cancelClose()
    if (controller.isOpen()) return

    void controller.open({
      anchor: event.currentTarget,
      reason: 'trigger-hover',
      event: event.nativeEvent,
      focus: 'none',
    })
  }

  function scheduleClose(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse' || !openedByHover.current) return
    cancelClose()
    closeTimer.current = setTimeout(
      () => controller.close({ reason: 'trigger-hover' }),
      HOVER_CLOSE_DELAY,
    )
  }

  function keepOpenForKeyboard() {
    cancelClose()
    openedByHover.current = false
  }

  if (!socialLinks || socialLinks.length === 0) return null

  return (
    <GlassDropdownMenu
      tempo="quick"
      controller={controller}
      onOpenChange={(open, { reason }) => {
        cancelClose()
        openedByHover.current = open && reason === 'trigger-hover'
      }}
    >
      <GlassDropdownMenuTrigger
        aria-label="Social Links"
        className={glassIconButtonClassName}
        onPointerEnter={openOnHover}
        onPointerLeave={scheduleClose}
        onKeyDown={keepOpenForKeyboard}
      >
        <StaticIcon icon={riRocket2Line} />
      </GlassDropdownMenuTrigger>
      <GlassDropdownMenuContent
        side="bottom"
        align="center"
        className="data-[glass-off]:text-primary!"
        onPointerEnter={cancelClose}
        onPointerLeave={scheduleClose}
        onKeyDown={keepOpenForKeyboard}
      >
        {socialLinks.map((link) => (
          <MenuItem
            key={link.url}
            value={link.url}
            label={link.name}
            render={<a href={link.url} target="_blank" rel="noopener noreferrer" />}
            className="flex min-h-10 items-center gap-2 rounded-2xl px-3 py-2 text-sm font-medium outline-none data-[highlighted]:bg-current/10"
          >
            <StaticIcon
              icon={iconMap[link.icon as keyof typeof iconMap] ?? riLinksLine}
              className="size-4 shrink-0"
            />
            <span>{link.name}</span>
          </MenuItem>
        ))}
      </GlassDropdownMenuContent>
    </GlassDropdownMenu>
  )
}
