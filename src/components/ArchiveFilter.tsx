import { useEffect, useState } from 'react'
import { riCalendar2Line, riFolder2Line, riPriceTag3Line, riRestartLine } from '@/icons/ri'
import { StaticIcon } from '@/components/header/StaticIcon'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassLayer } from '@/components/liquid-glass/glass-layer'
import { glassButtonSurfaceClassName, sharePanelGlass } from '@/styles/glass-theme'

type Props = {
  categories: string[]
  tags: string[]
  years: number[]
}

type Filters = { category: string; tags: string[]; year: string }
const emptyFilters: Filters = { category: '', tags: [], year: '' }

export default function ArchiveFilter({ categories, tags, years }: Props) {
  const [filters, setFilters] = useState<Filters | null>(null)
  const { category, tags: selectedTags, year } = filters ?? emptyFilters

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const category = params.get('category') ?? ''
    const year = params.get('year') ?? ''
    const requestedTags = (params.get('tags') ?? '').split(',')
    setFilters({
      category: categories.includes(category) ? category : '',
      tags: tags.filter((tag) => requestedTags.includes(tag)),
      year: years.some((option) => String(option) === year) ? year : '',
    })
  }, [categories, tags, years])

  useEffect(() => {
    if (!filters) return

    const url = new URL(location.href)
    for (const [key, value] of [
      ['category', filters.category],
      ['tags', filters.tags.join(',')],
      ['year', filters.year],
    ]) {
      if (value) url.searchParams.set(key, value)
      else url.searchParams.delete(key)
    }
    if (url.href !== location.href) history.replaceState(history.state, '', url)
    filterTimeline(filters)
  }, [filters])

  const hasFilter = Boolean(category || selectedTags.length || year)

  const groups = [
    {
      label: '分类',
      icon: riFolder2Line,
      options: [...new Set(categories)].sort(),
      isSelected: (value: string) => category === value,
      toggle: (value: string) =>
        setFilters(
          (previous) =>
            previous && {
              ...previous,
              category: previous.category === value ? '' : value,
            },
        ),
    },
    {
      label: '标签',
      icon: riPriceTag3Line,
      prefix: '#',
      options: [...new Set(tags)].sort(),
      isSelected: (value: string) => selectedTags.includes(value),
      toggle: (value: string) =>
        setFilters(
          (previous) =>
            previous && {
              ...previous,
              tags: previous.tags.includes(value)
                ? previous.tags.filter((tag) => tag !== value)
                : [...previous.tags, value],
            },
        ),
    },
    {
      label: '年份',
      icon: riCalendar2Line,
      options: [...new Set(years)].sort((a, b) => b - a).map(String),
      isSelected: (value: string) => year === value,
      toggle: (value: string) =>
        setFilters(
          (previous) =>
            previous && {
              ...previous,
              year: previous.year === value ? '' : value,
            },
        ),
    },
  ]

  return (
    <section
      aria-label="归档筛选"
      data-glass-host=""
      className="relative min-w-0 rounded-2xl border border-primary bg-primary/85 text-primary backdrop-blur-md [--glass-tint:rgb(var(--color-bg-primary))]"
    >
      <GlassLayer swell={false} {...sharePanelGlass} />
      <div className="relative grid max-h-[60dvh] gap-4 overflow-x-hidden overflow-y-auto overscroll-y-contain rounded-[inherit] p-4 [scrollbar-width:none]! xl:max-h-[calc(100dvh-var(--spacing)*24)] [&::-webkit-scrollbar]:hidden">
        {groups
          .filter(({ options }) => options.length > 0)
          .map((group) => (
            <fieldset key={group.label} className="min-w-0">
              <legend className="mb-2">
                <span className="inline-flex items-center gap-2 font-bold">
                  <StaticIcon icon={group.icon} className="size-5 shrink-0 text-accent" />
                  <span className="relative isolate">
                    <span
                      aria-hidden="true"
                      className="absolute top-[30%] left-0 -z-1 h-[40%] w-full -rotate-3 bg-accent/30"
                    />
                    {group.label}
                  </span>
                </span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {group.options.map((value) => (
                  <GlassButton
                    key={value}
                    material="tinted"
                    size="sm"
                    pull={false}
                    aria-pressed={group.isSelected(value)}
                    disabled={!filters}
                    className={`${glassButtonSurfaceClassName} h-auto! min-h-8 max-w-full wrap-anywhere whitespace-normal! px-3! py-1 text-start aria-pressed:bg-accent/20! aria-pressed:inset-ring-2 aria-pressed:inset-ring-current dark:aria-pressed:bg-accent/20!`}
                    onClick={() => group.toggle(value)}
                  >
                    {group.prefix}
                    {value}
                  </GlassButton>
                ))}
              </div>
            </fieldset>
          ))}
        {hasFilter && (
          <div>
            <GlassButton
              material="tinted"
              size="sm"
              className={glassButtonSurfaceClassName}
              icon={<StaticIcon icon={riRestartLine} />}
              iconPosition="start"
              onClick={() => setFilters(emptyFilters)}
            >
              清空筛选
            </GlassButton>
          </div>
        )}
      </div>
    </section>
  )
}

function filterTimeline({ category, tags, year }: Filters) {
  const container = document.getElementById('archives-timeline')
  if (!container) return

  let anyVisible = false
  for (const group of container.querySelectorAll<HTMLElement>('[data-year]')) {
    let groupVisible = false
    for (const item of group.querySelectorAll<HTMLLIElement>('li[data-category]')) {
      const itemTags = (item.dataset.tags || '').split(',')
      const matches =
        (!category || item.dataset.category === category) &&
        (!year || group.dataset.year === year) &&
        tags.every((tag) => itemTags.includes(tag))
      item.hidden = !matches
      groupVisible ||= matches
    }
    group.hidden = !groupVisible
    anyVisible ||= groupVisible
  }
  const empty = document.getElementById('archives-empty')
  if (empty) empty.hidden = anyVisible
}
