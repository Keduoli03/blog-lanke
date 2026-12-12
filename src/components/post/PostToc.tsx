import type { MarkdownHeading } from 'astro'
import clsx from 'clsx'
import { startTransition, useLayoutEffect, useRef, useState } from 'react'
import { GlassLayer } from '@/components/liquid-glass/glass-layer'
import { sharePanelGlass } from '@/styles/glass-theme'
import { getMarkdownAnchorOffset } from '@/utils/markdown-anchor'
import { ReadingProgress } from './ReadingProgress'

function useActiveItem() {
  const [isReady, setIsReady] = useState(false)
  const [activeItem, setActiveItem] = useState('')

  useLayoutEffect(() => {
    let headingOffsets: Array<{ id: string; offset: number }> = []
    let frameId: number | null = null
    let shouldMeasure = true
    let fixedNavigation: NodeListOf<Element>

    const updateActiveItem = (currentScrollY: number, deferUpdate = true) => {
      const readingOffset = fixedNavigation.length
        ? getMarkdownAnchorOffset(fixedNavigation) + 2
        : 80
      const readingPosition = currentScrollY + readingOffset
      let low = 0
      let high = headingOffsets.length - 1
      let activeIndex = -1

      while (low <= high) {
        const middle = Math.floor((low + high) / 2)
        if (headingOffsets[middle].offset <= readingPosition) {
          activeIndex = middle
          low = middle + 1
        } else {
          high = middle - 1
        }
      }

      const nextActiveItem = activeIndex >= 0 ? headingOffsets[activeIndex].id : ''
      const commit = () => {
        setActiveItem((current) => (current === nextActiveItem ? current : nextActiveItem))
      }
      if (deferUpdate) {
        startTransition(commit)
      } else {
        commit()
      }
    }

    const runFrame = (deferUpdate = true) => {
      frameId = null
      const currentScrollY = window.scrollY

      if (shouldMeasure) {
        shouldMeasure = false
        fixedNavigation = document.querySelectorAll('[data-site-header], [data-header-pill]')
        const $article = document.querySelector('#markdown-wrapper')
        const $headings = $article
          ? Array.from($article.querySelectorAll<HTMLElement>('h1,h2,h3,h4,h5,h6'))
          : []
        headingOffsets = $headings
          .map((heading) => ({
            id: heading.id,
            offset: heading.getBoundingClientRect().top + currentScrollY,
          }))
          .sort((a, b) => a.offset - b.offset)
      }

      updateActiveItem(currentScrollY, deferUpdate)
    }

    const scheduleFrame = (remeasure = false) => {
      shouldMeasure ||= remeasure
      if (frameId !== null) return
      frameId = requestAnimationFrame(() => runFrame())
    }

    const scheduleMeasure = () => scheduleFrame(true)
    const scheduleScrollUpdate = () => scheduleFrame()

    window.addEventListener('scroll', scheduleScrollUpdate, { passive: true })
    window.addEventListener('resize', scheduleMeasure)
    document.addEventListener('astro:page-load', scheduleMeasure)
    document.addEventListener('swup:contentReplaced', scheduleMeasure)
    const article = document.getElementById('markdown-wrapper')
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(scheduleMeasure)
    if (article) observer?.observe(article)
    runFrame(false)
    const readyTimer = window.setTimeout(() => setIsReady(true), 0)

    return () => {
      window.removeEventListener('scroll', scheduleScrollUpdate)
      window.removeEventListener('resize', scheduleMeasure)
      document.removeEventListener('astro:page-load', scheduleMeasure)
      document.removeEventListener('swup:contentReplaced', scheduleMeasure)
      observer?.disconnect()
      if (frameId !== null) cancelAnimationFrame(frameId)
      window.clearTimeout(readyTimer)
    }
  }, [])

  return { activeItem, isReady }
}

export function PostTocPanel({ headings }: { headings: MarkdownHeading[] }) {
  return (
    <section
      data-glass-host=""
      className="relative min-w-0 rounded-2xl border border-primary bg-primary/85 text-primary backdrop-blur-md [--glass-tint:rgb(var(--color-bg-primary))]"
    >
      <GlassLayer swell={false} {...sharePanelGlass} />
      <div className="relative p-4">
        {headings.length > 0 && (
          <nav aria-label="文章目录">
            <h2 className="mb-4 font-bold uppercase tracking-widest text-accent">目录</h2>
            <PostToc headings={headings} />
            <hr className="my-2 max-w-25 border-primary" />
          </nav>
        )}
        <ReadingProgress />
      </div>
    </section>
  )
}

export function PostToc({ headings }: { headings: MarkdownHeading[] }) {
  const { activeItem, isReady } = useActiveItem()

  return (
    <ul className="relative max-h-[min(calc(var(--spacing)*95),max(30dvh,calc(100dvh-var(--spacing)*63)))] space-y-2 overflow-x-hidden overflow-y-auto overscroll-y-contain text-sm [scrollbar-width:none]!">
      {headings.map((item) => (
        <TocItem
          key={item.slug}
          slug={item.slug}
          text={item.text}
          depth={item.depth}
          isActive={item.slug === activeItem}
          animate={isReady}
        />
      ))}
    </ul>
  )
}

export function TocItem({
  slug,
  text,
  depth,
  isActive,
  animate,
}: {
  slug: string
  text: string
  depth: number
  isActive: boolean
  animate: boolean
}) {
  const itemRef = useRef<HTMLLIElement>(null)

  useLayoutEffect(() => {
    if (!isActive) return
    const $item = itemRef.current
    if (!$item) return
    const $container = $item.parentElement
    if (!$container) return

    const containerHeight = $container.clientHeight
    const itemHeight = $item.clientHeight
    const itemOffsetTop = $item.offsetTop
    const scrollTop = $container.scrollTop

    const itemTop = itemOffsetTop - scrollTop
    const itemBottom = itemTop + itemHeight

    if (itemTop < 0) {
      $container.scrollTop = itemOffsetTop
    } else if (itemBottom > containerHeight) {
      $container.scrollTop = itemOffsetTop - containerHeight + itemHeight
    }
  }, [isActive])

  return (
    <li className="relative" ref={itemRef}>
      <span
        className={clsx(
          'absolute left-0 top-2 h-1 rounded-full',
          isActive ? 'bg-accent' : 'bg-zinc-300 dark:bg-zinc-700',
        )}
        style={{ width: `${4 * (7 - depth)}px` }}
      ></span>
      <a
        className={clsx(
          'block rounded-lg py-1 pr-2 pl-8 wrap-anywhere focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current',
          animate && 'motion-safe:transition-colors motion-safe:duration-300',
          isActive ? 'text-primary' : 'text-secondary hover:text-primary',
        )}
        href={`#${slug}`}
        aria-current={isActive ? 'location' : undefined}
      >
        <span>{text}</span>
      </a>
    </li>
  )
}
