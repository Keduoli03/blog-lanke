import { useEffect, useState } from 'react'
import { hoverDropdownLinkClassName } from './HoverDropdown'

type ColumnMeta = { slug: string; title: string; count: number }

export default function ColumnQuickMenu() {
  const [cols, setCols] = useState<ColumnMeta[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    fetch('/columns.json', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Unable to load columns')
        return response.json() as Promise<ColumnMeta[]>
      })
      .then((columns) => {
        if (!controller.signal.aborted) setCols(columns)
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })

    return () => controller.abort()
  }, [])

  if (failed || cols === null || cols.length === 0) {
    const message = failed ? '专栏加载失败' : cols === null ? '加载中…' : '暂无专栏'
    return (
      <p role="status" className="px-3 py-2 text-secondary">
        {message}
      </p>
    )
  }

  return (
    <ul>
      {cols.map(({ slug, title }) => (
        <li key={slug}>
          <a className={hoverDropdownLinkClassName} href={`/columns/${slug}`}>
            {title}
          </a>
        </li>
      ))}
    </ul>
  )
}
