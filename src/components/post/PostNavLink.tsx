import type { ReactNode } from 'react'
import { GlassLayer } from '@/components/liquid-glass/glass-layer'
import { navigationDropdownGlass } from '@/styles/glass-theme'

type Props = {
  href: string
  direction: 'prev' | 'next'
  title: string
  children: ReactNode
}

export function PostNavLink({ href, direction, title, children }: Props) {
  const previous = direction === 'prev'

  return (
    <a
      href={href}
      rel={direction}
      data-glass-host=""
      className="relative flex min-w-0 flex-col justify-center gap-1 rounded-2xl border border-primary bg-primary/85 px-4 py-3 text-primary backdrop-blur-md [--glass-tint:rgb(var(--color-bg-primary))] hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
    >
      <GlassLayer swell={false} {...navigationDropdownGlass} />
      <span
        className={`flex items-center gap-2 text-sm text-secondary ${previous ? '' : 'flex-row-reverse'}`}
      >
        {children}
        {previous ? '上一篇' : '下一篇'}
      </span>
      <span className={`wrap-anywhere ${previous ? 'text-left' : 'text-right'}`}>{title}</span>
    </a>
  )
}
