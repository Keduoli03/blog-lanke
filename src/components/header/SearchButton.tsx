import * as Dialog from '@radix-ui/react-dialog'
import { useAtomValue } from 'jotai'
import { useEffect, useRef, useState } from 'react'
import { GlassSearch, type GlassSearchItem } from '@/components/liquid-glass/glass-search'
import { useCurrentModal, useModal } from '@/components/ui/modal'
import { riSearchLine } from '@/icons/ri'
import { modalStackAtom } from '@/store/modalStack'
import { HeaderGlassButton } from './HeaderGlassButton'
import { StaticIcon } from './StaticIcon'

type Pagefind = {
  search(query: string): Promise<{
    results: {
      data(): Promise<{ url: string; meta: { title?: string }; excerpt: string }>
    }[]
  }>
}

const SEARCH_ID = 'site-search'
const SEARCH_LIMIT = 20
let pagefind: Promise<Pagefind> | undefined

function loadPagefind() {
  const url = '/pagefind/pagefind.js'
  pagefind ??= import(/* @vite-ignore */ url).catch((error: unknown) => {
    pagefind = undefined
    throw error
  })
  return pagefind
}

export function SearchButton() {
  const { present } = useModal()
  const modals = useAtomValue(modalStackAtom)

  const openModal = () => {
    if (!modals.some(({ id }) => id === SEARCH_ID)) {
      present({ id: SEARCH_ID, content: <SearchPanel /> })
    }
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        if (!event.repeat) openModal()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [openModal])

  return (
    <HeaderGlassButton
      aria-label="Search"
      aria-haspopup="dialog"
      aria-keyshortcuts="Control+K Meta+K"
      icon={<StaticIcon icon={riSearchLine} />}
      onClick={openModal}
    />
  )
}

function SearchPanel() {
  const [failed, setFailed] = useState(false)
  const link = useRef<HTMLAnchorElement>(null)
  const { dismiss } = useCurrentModal()

  async function search(query: string, signal: AbortSignal): Promise<GlassSearchItem[]> {
    if (!query.trim() || import.meta.env.DEV) return []

    try {
      const index = await loadPagefind()
      signal.throwIfAborted()
      const { results } = await index.search(query.trim())
      signal.throwIfAborted()

      const matches = await Promise.all(results.slice(0, SEARCH_LIMIT).map((entry) => entry.data()))
      signal.throwIfAborted()
      const excerpt = document.createElement('template')
      return matches.map(({ url, meta, excerpt: html }) => {
        excerpt.innerHTML = html
        return {
          value: url,
          label: meta.title || url,
          description: excerpt.content.textContent?.trim(),
        }
      })
    } catch {
      if (!signal.aborted) setFailed(true)
      return []
    }
  }

  function openResult(item: GlassSearchItem) {
    const target = link.current
    if (!target) return
    target.href = item.value
    target.click()
    dismiss()
  }

  const empty = import.meta.env.DEV
    ? '请在构建预览中使用搜索。'
    : failed
      ? '搜索暂时不可用，请修改关键词重试。'
      : '没有找到相关文章。'

  return (
    <div className="mx-4 mt-12 w-full max-w-md self-start sm:mt-24">
      <Dialog.Title className="sr-only">站内搜索</Dialog.Title>
      <Dialog.Description className="sr-only">
        输入关键词，使用方向键浏览结果，按回车打开文章。
      </Dialog.Description>
      <GlassSearch
        arrive
        label="搜索文章"
        placeholder="搜索文章…"
        className="w-full! max-sm:[&_[data-glass-item]>span:first-child]:hidden max-sm:[&_[data-glass-item]>span:last-child]:hidden max-sm:[&_[data-glass-item]>span:nth-child(2)>span:first-child]:line-clamp-2 max-sm:[&_[data-glass-item]>span:nth-child(2)>span:first-child]:whitespace-normal max-sm:[&_[data-glass-item]>span:nth-child(2)>span:first-child]:wrap-anywhere"
        empty={empty}
        limit={SEARCH_LIMIT}
        onQueryChange={() => setFailed(false)}
        onAction={openResult}
        layers={[
          {
            value: 'articles',
            label: '文章',
            icon: <StaticIcon icon={riSearchLine} />,
            search,
          },
        ]}
      />
      <a ref={link} hidden aria-hidden="true" />
    </div>
  )
}
