import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  cloneElement,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from 'react'
import { GlassLayer } from '@/components/liquid-glass/glass-layer'
import { navigationDropdownGlass } from '@/styles/glass-theme'

export const hoverDropdownLinkClassName =
  'flex items-center gap-2 rounded-lg px-3 py-2 text-primary wrap-anywhere hover:bg-accent/10 hover:text-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current'

export function HoverDropdown({
  trigger,
  panel,
}: {
  trigger: ReactElement<ComponentProps<'a'>>
  panel: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const keyboardEntry = useRef(false)
  const closeTimer = useRef<number | undefined>(undefined)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const close = () => setOpen(false)
    document.addEventListener('swup:content:replace', close)
    return () => {
      window.clearTimeout(closeTimer.current)
      document.removeEventListener('swup:content:replace', close)
    }
  }, [])

  function focusPanel(panel: HTMLDivElement) {
    const firstLink = panel.querySelector<HTMLAnchorElement>('a[href]')
    const target = firstLink ?? panel
    target.focus()
  }

  useEffect(() => {
    if (open && keyboardEntry.current && panelRef.current) {
      keyboardEntry.current = false
      focusPanel(panelRef.current)
    }
  }, [open])

  return (
    <div
      className="relative"
      onPointerEnter={(event) => {
        if (event.pointerType !== 'mouse') return
        window.clearTimeout(closeTimer.current)
        setOpen(true)
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'mouse' || event.currentTarget.contains(document.activeElement))
          return
        window.clearTimeout(closeTimer.current)
        closeTimer.current = window.setTimeout(() => setOpen(false), 200)
      }}
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget)) return
        window.clearTimeout(closeTimer.current)
        setOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return
        event.preventDefault()
        window.clearTimeout(closeTimer.current)
        event.currentTarget.querySelector<HTMLAnchorElement>('a[href]')?.focus()
        setOpen(false)
      }}
    >
      {cloneElement(trigger, {
        'aria-expanded': open,
        'aria-controls': open ? panelId : undefined,
        onKeyDown(event) {
          if (
            event.key !== 'ArrowDown' ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey
          )
            return
          event.preventDefault()
          window.clearTimeout(closeTimer.current)
          if (open && panelRef.current) {
            focusPanel(panelRef.current)
          } else {
            keyboardEntry.current = true
            setOpen(true)
          }
        },
      })}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            id={panelId}
            tabIndex={-1}
            data-glass-host=""
            initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.18 }}
            className="absolute top-full left-1/2 z-50 mt-2 w-max min-w-28 max-w-[min(18rem,85vw)] -translate-x-1/2 rounded-2xl border border-primary bg-primary/85 text-primary backdrop-blur-md [--glass-tint:rgb(var(--color-bg-primary))]"
          >
            <GlassLayer swell={false} {...navigationDropdownGlass} />
            <div className="relative max-h-[50dvh] overflow-x-hidden overflow-y-auto overscroll-contain rounded-[inherit] p-1 text-sm">
              {panel}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
