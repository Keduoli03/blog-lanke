import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import { StaticIcon } from '@/components/header/StaticIcon'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { riArrowUpLine } from '@/icons/ri'
import { glassIconButtonClassName } from '@/styles/glass-theme'

type Page = { page: number; href: string }

const buttonClass = `${glassIconButtonClassName} @max-3xs:size-8!`

export function PaginationControls({ current, pages }: { current: number; pages: Page[] }) {
  const row = useRef<HTMLDivElement>(null)
  const [count, setCount] = useState(0)
  const [highlight, setHighlight] = useState(current)
  const total = pages[pages.length - 1].page
  const mobileStart = Math.max(1, Math.min(current - 1, total - 2))
  useEffect(() => {
    const element = row.current!
    const observer = new ResizeObserver(() => {
      setCount(Number(getComputedStyle(element).getPropertyValue('--page-count')))
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const options = pages
    .filter(({ page }) =>
      count === 1
        ? page === current
        : count === 3
          ? page >= mobileStart && page < mobileStart + 3
          : true,
    )
    .map(({ page }) => ({
      value: String(page),
      label: String(page),
      'aria-label': `第 ${page} 页`,
    }))

  function select(event: MouseEvent<HTMLAnchorElement>, page: number) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented)
      return
    setHighlight(page)
  }

  function arrow(direction: 'prev' | 'next') {
    const previous = direction === 'prev'
    const target = pages.find(({ page }) => page === current + (previous ? -1 : 1))
    const label = previous ? '上一页' : '下一页'
    const icon = (
      <StaticIcon icon={riArrowUpLine} className={previous ? '-rotate-90' : 'rotate-90'} />
    )
    return (
      <GlassButton asChild material="tinted" size="md" className={buttonClass}>
        {target ? (
          <a
            href={target.href}
            rel={direction}
            aria-label={label}
            title={label}
            onClick={(event) => select(event, target.page)}
          >
            {icon}
          </a>
        ) : (
          <button type="button" disabled aria-label={label}>
            {icon}
          </button>
        )}
      </GlassButton>
    )
  }

  return (
    <nav id="pagination" aria-label="文章分页" className="@container mt-12">
      <div
        ref={row}
        className="flex flex-wrap items-center justify-center gap-1 @3xs:gap-2 [--page-count:1] @3xs:[--page-count:3] @lg:[--page-count:8]"
      >
        {arrow('prev')}
        <div
          className={
            count ? 'hidden' : 'flex h-12 items-center overflow-x-auto rounded-full bg-accent/5 p-1'
          }
        >
          {pages.map(({ page, href }) => (
            <a
              key={page}
              data-page={page}
              href={href}
              aria-current={page === current ? 'page' : undefined}
              className={`min-w-10 text-center aria-[current]:font-semibold ${page === current ? '' : page >= mobileStart && page < mobileStart + 3 ? 'hidden @3xs:block' : 'hidden @lg:block'}`}
            >
              {page}
            </a>
          ))}
        </div>
        {count > 0 && (
          <GlassTabs
            aria-label="选择页码"
            size="lg"
            options={options}
            value={String(count === 1 ? current : highlight)}
            onValueChange={(value) => {
              setHighlight(Number(value))
              row.current?.querySelector<HTMLAnchorElement>(`[data-page="${value}"]`)?.click()
            }}
            className="tabular-nums bg-accent/5! dark:bg-accent/10! ring-1 ring-inset ring-accent/10 [&_[role=radio]]:min-w-10 [&_[role=radio]]:px-2!"
            highlightClassName="bg-accent/20 ring-1 ring-inset ring-accent/30"
          />
        )}
        {arrow('next')}
      </div>
    </nav>
  )
}
