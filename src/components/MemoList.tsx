import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { CardShine, followCardPointer } from './CardShine'
import { sweepFrom, sweepPage } from '@/components/liquid-glass/glass-sweep'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassLayer } from '@/components/liquid-glass/glass-layer'
import { StaticIcon } from '@/components/header/StaticIcon'
import { riArrowUpLine, riChat3Line, riRestartLine } from '@/icons/ri'
import { glassButtonSurfaceClassName, contentCardGlass, memoSweep } from '@/styles/glass-theme'
import {
  formatDate,
  getMemos,
  loadMemoCounts,
  openMemoComments,
  renderMemoContent,
  type Memo,
} from '@/scripts/memos-runtime'

function MemoComments({ id }: { id: string }) {
  const host = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const element = host.current!
    let instance: { destroy(): void } | undefined
    openMemoComments(element, id)
      .then((result) => {
        if (element.isConnected) instance = result
        else result?.destroy()
      })
      .catch(() => setFailed(true))
    return () => instance?.destroy()
  }, [id])
  return (
    <div id="memos-comment-global" className="comment-global">
      {failed && <p role="alert">评论加载失败，请收起后重试</p>}
      <div id="artalk" ref={host} />
    </div>
  )
}

function MemoContent({ memo }: { memo: Memo }) {
  const render = useCallback(
    (el: HTMLDivElement | null) => {
      if (el) renderMemoContent(el, memo)
    },
    [memo],
  )
  return <div ref={render} className="memos-content prose dark:prose-invert" />
}

export function MemoList() {
  const [items, setItems] = useState<Memo[]>([])
  const [open, setOpen] = useState<string | null>(null)
  const [status, setStatus] = useState<'loading' | 'more' | 'error' | 'end'>('loading')
  const token = useRef('')
  const request = useRef<AbortController | null>(null)
  const loadControl = useRef<HTMLDivElement>(null)
  const load = useCallback(() => {
    if (request.current) return
    const controller = new AbortController()
    request.current = controller
    setStatus('loading')
    const work = getMemos(token.current, controller.signal)
    const applyPage = ({ list, next }: Awaited<typeof work>) => {
      if (request.current !== controller) return
      request.current = null
      token.current = next
      flushSync(() => {
        setItems((previous) => previous.concat(list))
        setStatus(next ? 'more' : 'end')
      })
    }
    const fail = () => {
      if (request.current !== controller) return
      request.current = null
      setStatus('error')
    }
    const button = loadControl.current?.querySelector('button')
    const animated =
      button &&
      sweepPage({
        ...sweepFrom(button, token.current ? 'bottom' : 'top'),
        tune: memoSweep,
        work,
        change: () => work.then(applyPage),
      })
    if (animated) void work.catch(fail)
    else void work.then(applyPage, fail)
  }, [])
  useEffect(() => {
    void load()
    return () => {
      request.current?.abort()
      request.current = null
    }
  }, [load])
  useEffect(() => {
    if (!items.length) return
    const controller = new AbortController()
    loadMemoCounts(controller.signal).catch((error) => console.warn('评论数加载失败', error))
    return () => controller.abort()
  }, [items])
  useEffect(() => {
    if (!open) return
    function dismiss(event: MouseEvent) {
      if (
        event.target instanceof Element &&
        !event.target.closest('.memos-comments,#memos-comment-global')
      )
        setOpen(null)
    }
    document.addEventListener('click', dismiss, true)
    return () => document.removeEventListener('click', dismiss, true)
  }, [open])
  return (
    <>
      <section className="memos-list" aria-label="说说列表">
        <div className="memos-grid" id="memo-grid">
          {items.map((memo, index) => {
            const id = String(memo.id ?? memo.name?.split('/').pop() ?? '')
            const time = memo.displayTime || memo.createTime
            const expanded = open === id
            return (
              <Fragment key={id || index}>
                <article
                  className="memos-item"
                  data-id={id}
                  data-glass-host=""
                  onPointerMove={followCardPointer}
                >
                  <GlassLayer material="tinted" swell={false} {...contentCardGlass} />
                  <CardShine />
                  <MemoContent memo={memo} />
                  <div className="memos-footer">
                    {time && (
                      <time className="memos-time" dateTime={time}>
                        {formatDate(new Date(time))}
                      </time>
                    )}
                    {id && (
                      <GlassButton
                        material="tinted"
                        size="sm"
                        className={`memos-comments ml-auto px-3! aria-expanded:bg-accent/15! ${glassButtonSurfaceClassName}`}
                        aria-expanded={expanded}
                        aria-controls={expanded ? 'memos-comment-global' : undefined}
                        onClick={() => setOpen(expanded ? null : id)}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <StaticIcon icon={riChat3Line} className="text-accent size-4!" />
                          {expanded ? '收起' : '评论'}
                          <span
                            className="artalk-count tabular-nums empty:hidden"
                            data-page-key={`/m/${id}`}
                          />
                        </span>
                      </GlassButton>
                    )}
                  </div>
                </article>
                {expanded && <MemoComments id={id} />}
              </Fragment>
            )
          })}
        </div>
      </section>
      <div
        ref={loadControl}
        className="bb-load text-center"
        id="load-more-container"
        aria-live="polite"
      >
        {status === 'end' && !items.length && <p>暂无说说</p>}
        {status !== 'end' && (
          <GlassButton
            material="tinted"
            size="md"
            className={`max-w-full min-w-32 px-3! whitespace-normal! ${glassButtonSurfaceClassName}`}
            disabled={status === 'loading'}
            aria-busy={status === 'loading'}
            onClick={load}
            icon={
              <StaticIcon
                icon={status === 'more' ? riArrowUpLine : riRestartLine}
                className={status === 'more' ? 'rotate-180' : ''}
              />
            }
          >
            {status === 'loading' ? '加载中…' : status === 'error' ? '加载失败，重试' : '加载更多'}
          </GlassButton>
        )}
      </div>
    </>
  )
}
