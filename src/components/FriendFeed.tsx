import { useEffect, useState, type ReactNode } from 'react'
import { GlassLayer } from '@/components/liquid-glass/glass-layer'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { contentCardGlass, glassButtonSurfaceClassName } from '@/styles/glass-theme'
import { createAvatarFallback, resolveAvatarUrl } from '@/scripts/cycle.js'
import { StaticIcon } from '@/components/header/StaticIcon'
import { riRestartLine } from '@/icons/ri'

const endpoint = 'https://api.friend.blueke.top/'
const pageSize = 12
type Article = { title: string; author: string; created: string; avatar?: string; link: string }

export function FriendFeed({
  avatars,
  children,
}: {
  avatars: Record<string, string>
  children?: ReactNode
}) {
  const [articles, setArticles] = useState<Article[]>([])
  const [limit, setLimit] = useState(pageSize)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  useEffect(() => {
    if (status !== 'loading') return
    const controller = new AbortController()
    async function load() {
      const response = await fetch(endpoint + 'all', { signal: controller.signal })
      if (response.ok === false) throw new Error('朋友圈加载失败')
      const json = await response.json()
      const data: Article[] = json.article_data ?? json
      if (controller.signal.aborted) return
      const posts = data.filter(
        (item) => item?.title && /^https?:\/\//i.test(item.link) && URL.canParse(item.link),
      )
      setArticles(posts.sort((a, b) => Date.parse(b.created) - Date.parse(a.created)))
      setStatus('ready')
    }
    load().catch(() => {
      if (!controller.signal.aborted) setStatus('error')
    })
    return () => controller.abort()
  }, [status])

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        {children}
        <GlassButton asChild material="tinted" size="sm" className={glassButtonSurfaceClassName}>
          <a href={endpoint} target="_blank" rel="noopener noreferrer external">
            查看全部朋友圈 <span aria-hidden="true">↗</span>
          </a>
        </GlassButton>
      </div>
      <div
        id="friend-circle-lite-root"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {articles.slice(0, limit).map((item, index) => {
          const origin = new URL(item.link).origin
          const fallback = createAvatarFallback(item.author)
          const avatar =
            resolveAvatarUrl(avatars[origin] || item.avatar, window.location.origin) || fallback
          return (
            <article
              key={item.link}
              data-appended={index >= pageSize || undefined}
              className="card friend-update group relative isolate flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-accent/10 p-4 text-primary shadow-sm backdrop-blur-md hover:border-accent/30 focus-within:border-accent/30 motion-safe:transition-colors"
              data-glass-host=""
            >
              <GlassLayer material="tinted" swell={false} {...contentCardGlass} />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-1 overflow-hidden rounded-[inherit]"
              >
                <img
                  className="card-bg no-lightbox absolute -right-4 -bottom-5 size-36 rounded-full object-cover opacity-25 mask-radial-from-40% mask-radial-to-75% motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:scale-110 motion-safe:group-hover:-translate-x-2 motion-safe:group-hover:-translate-y-2 motion-safe:group-focus-within:scale-110"
                  src={avatar}
                  alt=""
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.hidden = true
                  }}
                />
              </span>
              <a
                className="font-semibold hover:text-accent after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-accent"
                href={item.link}
                target="_blank"
                rel="noopener noreferrer external"
                title={item.title}
              >
                <span className="line-clamp-2 wrap-anywhere">{item.title}</span>
              </a>
              <div className="flex flex-wrap items-center gap-2 pr-10 text-sm text-secondary sm:justify-between sm:pr-0">
                <a
                  className="card-author relative flex min-w-0 max-w-full items-center gap-2 hover:text-accent focus-visible:outline-accent"
                  href={origin}
                  target="_blank"
                  rel="noopener noreferrer external"
                >
                  <img
                    className="no-lightbox size-7 shrink-0 rounded-full object-cover ring-1 ring-accent/20"
                    src={avatar}
                    alt=""
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    data-fallback={fallback}
                    onError={(event) => {
                      if (event.currentTarget.src !== fallback) event.currentTarget.src = fallback
                    }}
                  />
                  <span className="truncate">{item.author || origin}</span>
                </a>
                {item.created && (
                  <time className="text-xs tabular-nums" dateTime={item.created}>
                    {item.created.slice(0, 10)}
                  </time>
                )}
              </div>
            </article>
          )
        })}
      </div>
      <div className="mt-6 text-center text-secondary" aria-live="polite">
        {status === 'loading' && '正在加载朋友圈…'}
        {status === 'ready' && !articles.length && '暂无动态'}
        {status === 'error' && (
          <GlassButton
            material="tinted"
            className={glassButtonSurfaceClassName}
            icon={<StaticIcon icon={riRestartLine} />}
            onClick={() => setStatus('loading')}
          >
            加载失败，重试
          </GlassButton>
        )}
        {limit < articles.length && (
          <GlassButton
            id="load-more-btn"
            material="tinted"
            className={glassButtonSurfaceClassName}
            onClick={() => setLimit((previous) => previous + pageSize)}
          >
            加载更多
          </GlassButton>
        )}
      </div>
    </>
  )
}
