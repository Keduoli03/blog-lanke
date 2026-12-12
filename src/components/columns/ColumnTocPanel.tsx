import type { ReactNode } from 'react'
import { GlassLayer } from '@/components/liquid-glass/glass-layer'
import { sharePanelGlass } from '@/styles/glass-theme'

export function ColumnTocPanel({ children }: { children: ReactNode }) {
  return (
    <nav
      aria-label="专栏目录"
      data-column-toc=""
      data-glass-host=""
      className="fixed top-20 w-65 rounded-2xl border border-primary bg-primary/85 text-primary backdrop-blur-md [--glass-tint:rgb(var(--color-bg-primary))]"
    >
      <GlassLayer swell={false} {...sharePanelGlass} />
      <div className="relative flex max-h-[calc(100dvh-var(--spacing)*24)] flex-col gap-4 p-4">
        <h2 className="font-bold text-accent">专栏目录</h2>
        <div className="min-h-0 overflow-x-hidden overflow-y-auto overscroll-y-contain text-sm wrap-anywhere [scrollbar-width:none]!">
          {children}
        </div>
      </div>
    </nav>
  )
}
