import { type ReactNode, useEffect, useState } from 'react'
import { riChat1Line, riRocket2Line } from '@/icons/ri'
import { StaticIcon } from '@/components/header/StaticIcon'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { glassIconButtonClassName } from '@/styles/glass-theme'

function shouldShowFloatingActions(pathname: string) {
  const path = pathname.replace(/\/+$/, '') || '/'
  const segments = path.split('/').filter(Boolean)

  if (path === '/friends') return true
  if (segments[0] === 'posts') return segments.length >= 2
  if (segments[0] === 'columns') return segments.length >= 3
  return false
}

export function BackToTopFAB() {
  const [visible, setVisible] = useState(false)
  const [hasComments, setHasComments] = useState(false)

  useEffect(() => {
    const syncVisibility = () => {
      setVisible(shouldShowFloatingActions(window.location.pathname))
      setHasComments(Boolean(document.getElementById('comments')))
    }

    syncVisibility()
    document.addEventListener('astro:page-load', syncVisibility)
    return () => document.removeEventListener('astro:page-load', syncVisibility)
  }, [])

  return (
    <div className="fixed right-4 bottom-6 z-10" style={{ display: visible ? 'block' : 'none' }}>
      <Buttons hasComments={hasComments} />
    </div>
  )
}

function FabButton({
  children,
  label,
  onClick,
  dataAction,
}: {
  children: ReactNode
  label: string
  onClick: () => void
  dataAction: 'comments' | 'rocket'
}) {
  return (
    <GlassButton
      data-back-to-top-action={dataAction}
      data-back-to-top-rocket={dataAction === 'rocket' ? '' : undefined}
      material="tinted"
      size="md"
      className={glassIconButtonClassName}
      aria-label={label}
      onClick={onClick}
    >
      {children}
    </GlassButton>
  )
}

function Buttons({ hasComments }: { hasComments: boolean }) {
  function scrollTo(top: number) {
    window.scrollTo({
      top,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    })
  }
  const handleScrollToComments = () => {
    const el = document.getElementById('comments')
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY - 72
    scrollTo(top)
  }

  return (
    <div className="flex flex-col gap-3 items-end">
      {hasComments && (
        <FabButton label="Go to comments" onClick={handleScrollToComments} dataAction="comments">
          <StaticIcon icon={riChat1Line} />
        </FabButton>
      )}
      <FabButton label="Back to top" onClick={() => scrollTo(0)} dataAction="rocket">
        <StaticIcon icon={riRocket2Line} />
      </FabButton>
    </div>
  )
}
