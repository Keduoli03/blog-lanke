import { useState } from 'react'
import { menus } from '@/config.json'
import { useEffect, useId, useRef, type PointerEvent } from 'react'
import { clsx } from 'clsx'
import { AnimatePresence, LayoutGroup, motion, useMotionValue } from 'framer-motion'
import { GlassLayer } from '@/components/liquid-glass/glass-layer'
import {
  floatingNavigationGlass,
  navigationGlass,
  navigationSlide,
  navigationDrag,
} from '@/styles/glass-theme'
import { usePathName, useShouldAccessibleMenuShow, useShouldHeaderMetaShow } from './hooks'
import { RootPortal } from '@/components/RootPortal'
import { StaticIcon } from './StaticIcon'
import {
  riArchiveLine,
  riChat1Line,
  riFilmLine,
  riFlaskLine,
  riGhostLine,
  riHeart2Line,
  riLinksLine,
  riPantoneLine,
} from '@/icons/ri'
import ColumnHover from './ColumnHover'
import AboutHover from './AboutHover'

let headerNavigationFallbackTimer: number | null = null

function clearHeaderNavigationGuard() {
  document.documentElement.removeAttribute('data-header-navigating')
  if (headerNavigationFallbackTimer !== null) {
    window.clearTimeout(headerNavigationFallbackTimer)
    headerNavigationFallbackTimer = null
  }
}

export function HeaderContent({ initialPathName = '/' }: { initialPathName?: string }) {
  return (
    <>
      <AnimatedMenu initialPathName={initialPathName} />
      <AccessibleMenu initialPathName={initialPathName} />
    </>
  )
}

function AnimatedMenu({ initialPathName }: { initialPathName: string }) {
  const shouldHeaderMetaShow = useShouldHeaderMetaShow()

  return (
    <div
      data-header-menu
      className={clsx('', shouldHeaderMetaShow ? 'opacity-0 pointer-events-none' : 'opacity-100')}
      aria-hidden={shouldHeaderMetaShow}
      inert={shouldHeaderMetaShow}
    >
      <HeaderMenu initialPathName={initialPathName} />
    </div>
  )
}

function AccessibleMenu({ initialPathName }: { initialPathName: string }) {
  const shouldShow = useShouldAccessibleMenuShow()

  return (
    <RootPortal>
      <AnimatePresence initial={false} onExitComplete={clearHeaderNavigationGuard}>
        {shouldShow && (
          <motion.div
            data-header-accessible-menu
            className="fixed z-[100] top-[64px] inset-x-0 hidden md:flex justify-center pointer-events-none @container/header [&_nav]:pointer-events-auto"
            initial={{ y: '-50%', opacity: 0 }}
            animate={{ y: '-50%', opacity: 1 }}
            exit={{ y: '-50%', opacity: 0 }}
          >
            <HeaderMenu floating initialPathName={initialPathName} />
          </motion.div>
        )}
      </AnimatePresence>
    </RootPortal>
  )
}

function normalizePath(value: string) {
  if (!value) return '/'
  const cleaned = value.replace(/[?#].*$/, '').replace(/\/+$/, '')
  return cleaned === '' ? '/' : cleaned
}

function markHeaderNavigation(event: React.MouseEvent<HTMLAnchorElement>) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return

  const root = document.documentElement
  if (headerNavigationFallbackTimer !== null) window.clearTimeout(headerNavigationFallbackTimer)
  root.setAttribute('data-header-navigating', '')
  headerNavigationFallbackTimer = window.setTimeout(() => {
    root.removeAttribute('data-header-navigating')
    headerNavigationFallbackTimer = null
  }, 2000)
}

function navigationBounds(event: PointerEvent<HTMLElement>) {
  const bounds = event.currentTarget.getBoundingClientRect()
  const tolerance = bounds.height * navigationDrag.verticalTolerance
  if (
    event.clientX < bounds.left ||
    event.clientX > bounds.right ||
    event.clientY < bounds.top - tolerance ||
    event.clientY > bounds.bottom + tolerance
  )
    return null

  return bounds
}

function navigationDropTarget(event: PointerEvent<HTMLElement>) {
  const bounds = navigationBounds(event)
  if (!bounds) return null
  const links = event.currentTarget.querySelectorAll<HTMLAnchorElement>('[data-navigation-link]')
  for (const link of links) {
    const rect = link.getBoundingClientRect()
    if (event.clientX < rect.right || link === links[links.length - 1]) {
      return { link, left: rect.left - bounds.left, width: rect.width }
    }
  }
  return null
}

function HeaderMenu({
  initialPathName,
  floating = false,
}: {
  initialPathName: string
  floating?: boolean
}) {
  const pathName = usePathName()
  const groupId = useId()
  const [hasHydrated, setHasHydrated] = useState(false)
  const [dragging, setDragging] = useState(false)
  const pointer = useRef<{ id: number; start: number; offset: number; moved: boolean } | null>(null)
  const lensX = useMotionValue(0)
  const lensWidth = useMotionValue(0)

  function startDrag(event: PointerEvent<HTMLElement>) {
    if (
      !event.isPrimary ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    )
      return
    const nav = event.currentTarget
    const bounds = nav.getBoundingClientRect()
    // Dropdowns are descendants of the nav but have their own interactions.
    if (event.clientY < bounds.top || event.clientY > bounds.bottom) return
    const target = navigationDropTarget(event)
    if (!target) return
    if (event.pointerType === 'mouse') event.preventDefault()
    pointer.current = {
      id: event.pointerId,
      start: event.clientX,
      offset: event.clientX - bounds.left - target.left,
      moved: false,
    }
    lensWidth.set(target.width)
    const origin = target.link.contains(event.target as Node) ? target.link : nav
    origin.setPointerCapture(event.pointerId)
  }

  function moveDrag(event: PointerEvent<HTMLElement>) {
    const drag = pointer.current
    if (!drag || drag.id !== event.pointerId) return
    if (!drag.moved && Math.abs(event.clientX - drag.start) < navigationDrag.threshold) return
    if (!drag.moved) {
      drag.moved = true
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    const bounds = navigationBounds(event)
    setDragging(!!bounds)
    if (!bounds) return
    const left = event.clientX - bounds.left - drag.offset
    lensX.set(Math.max(0, Math.min(left, bounds.width - lensWidth.get())))
  }

  function finishDrag(event: PointerEvent<HTMLElement>) {
    const drag = pointer.current
    if (!drag || drag.id !== event.pointerId) return
    pointer.current = null
    if (!drag.moved) return
    setDragging(false)
    if (event.type !== 'pointerup') return
    const target = navigationDropTarget(event)
    if (target && !target.link.hasAttribute('aria-current')) target.link.click()
  }

  useEffect(() => setHasHydrated(true), [])
  const isMenuActive = (href: string) => {
    const target = normalizePath(href)
    const currentPath = normalizePath(hasHydrated ? pathName || initialPathName : initialPathName)
    if (target === '/') return currentPath === '/'
    return currentPath === target || currentPath.startsWith(`${target}/`)
  }

  return (
    <nav
      data-header-pill
      data-glass-host=""
      data-dragging={dragging || undefined}
      onPointerDown={startDrag}
      onDragStart={(event) => {
        if (pointer.current) event.preventDefault()
      }}
      onPointerMove={moveDrag}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onLostPointerCapture={(event) => {
        if (event.target === event.currentTarget || !pointer.current?.moved) finishDrag(event)
      }}
      aria-label="主导航"
      className="relative isolate w-max rounded-full p-1 text-primary backdrop-blur-md @max-nav/header:hidden"
    >
      <GlassLayer swell={false} {...(floating ? floatingNavigationGlass : navigationGlass)} />
      {dragging && (
        <motion.span
          data-navigation-drag=""
          data-glass-host=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-30 rounded-full"
          style={{ x: lensX, width: lensWidth }}
        >
          <GlassLayer swell={false} live {...navigationDrag.glass} />
        </motion.span>
      )}
      <LayoutGroup id={groupId}>
        <div className="relative flex items-center whitespace-nowrap text-sm">
          {menus.map((menu) => (
            <HeaderMenuItem
              key={menu.name}
              href={menu.link}
              title={menu.name}
              icon={menu.icon}
              isActive={isMenuActive(menu.link)}
            />
          ))}
        </div>
      </LayoutGroup>
    </nav>
  )
}

function HeaderMenuItem({
  href,
  isActive,
  title,
  icon,
}: {
  href: string
  isActive: boolean
  title: string
  icon: string
}) {
  const menuIconMap = {
    'icon-pantone': riPantoneLine,
    'icon-archive': riArchiveLine,
    'icon-flask': riFlaskLine,
    'icon-ghost': riGhostLine,
    'icon-hearts': riHeart2Line,
    'icon-film': riFilmLine,
    'icon-chat': riChat1Line,
  }

  const hasMounted = useRef(false)

  useEffect(() => {
    hasMounted.current = true
  }, [])

  const Link = (
    <a
      data-navigation-link=""
      draggable={false}
      className={clsx(
        'relative block cursor-pointer rounded-full px-4 py-1.5 focus-visible:outline-2 focus-visible:outline-current',
        isActive ? 'text-accent' : 'motion-safe:transition-colors',
      )}
      href={href}
      aria-current={isActive ? 'page' : undefined}
      onClick={markHeaderNavigation}
    >
      {isActive && (
        <motion.span
          aria-hidden="true"
          layoutId="current-page"
          transition={navigationSlide}
          data-navigation-lens=""
          className="pointer-events-none absolute inset-0 rounded-full after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-linear-to-r after:from-transparent after:via-accent/70 after:to-transparent"
        />
      )}
      <div className="relative flex items-center space-x-2">
        {isActive && (
          <motion.span
            initial={hasMounted.current ? { y: 8, opacity: 0, scale: 0.92 } : false}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          >
            <StaticIcon
              icon={menuIconMap[icon as keyof typeof menuIconMap] ?? riLinksLine}
              className="size-4 shrink-0"
            />
          </motion.span>
        )}
        <span>{title}</span>
      </div>
    </a>
  )

  if (href === '/columns') return <ColumnHover>{Link}</ColumnHover>
  if (href === '/about') return <AboutHover>{Link}</AboutHover>
  return Link
}
