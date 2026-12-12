export type Memo = {
  id?: string | number
  name?: string
  displayTime?: string
  createTime?: string
  content?: string
  attachments?: Array<{ name?: string; type?: string; externalLink?: string; filename?: string }>
}

const CONFIG = {
  memos: {
    baseUrl: 'https://memos.blueke.top/',
    limit: 10,
    creatorId: '1',
  },
  artalk: {
    site: 'Memos',
    server: 'https://artalk.blueke.top',
  },
}

export async function getMemos(token: string, signal: AbortSignal) {
  const { baseUrl, creatorId, limit } = CONFIG.memos
  const url = new URL('api/v1/memos', baseUrl)
  url.search = new URLSearchParams({
    creatorId,
    rowStatus: 'NORMAL',
    limit: String(limit),
  }).toString()
  if (token) url.searchParams.set('pageToken', token)
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`Memos ${response.status}`)
  const data = await response.json()
  const list: Memo[] = Array.isArray(data) ? data : (data.memos ?? [])
  const next = data.nextPageToken || ''
  return { list, next: list.length && next !== token ? next : '' }
}

export function formatDate(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hour = String(date.getHours()).padStart(2, '0')
  const minute = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hour}:${minute}`
}

function renderMarkdownBasic(text: string) {
  if (!text) return ''
  let s = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  s = s.replace(
    /```([\s\S]*?)```/g,
    (_, code) => `<pre><code>${code.replace(/&/g, '&amp;')}</code></pre>`,
  )
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>')
  s = s
    .replace(/^###\s+(.*)$/gm, '<h3>$1</h3>')
    .replace(/^##\s+(.*)$/gm, '<h2>$1</h2>')
    .replace(/^#\s+(.*)$/gm, '<h1>$1</h1>')
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>')
  s = s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img alt="$1" src="$2" class="memo-img" />')
  s = s.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer" class="memo-link">$1</a>',
  )
  s = s.replace(/^>\s+(.*)$/gm, '<blockquote>$1</blockquote>')
  s = s.replace(/^(?:-\s.*(?:\r?\n|$))+?/gm, (block) => {
    const items = block
      .trim()
      .split(/\r?\n/)
      .map((l) => l.replace(/^-+\s?/, '').trim())
    const li = items
      .filter(Boolean)
      .map((i) => `<li>${i}</li>`)
      .join('')
    return `<ul>${li}</ul>`
  })
  s = s
    .split(/\n{2,}/)
    .map((chunk) => {
      if (/^\s*(<h\d|<ul|<pre|<blockquote|<img|<p)/.test(chunk)) return chunk
      const lines = chunk
        .split(/\n/)
        .map((l) => l.trim())
        .filter(Boolean)
      if (!lines.length) return ''
      return `<p>${lines.join('<br/>')}</p>`
    })
    .join('\n')
  return s
}

export function renderMemoContent(contentEl: HTMLElement, memo: Memo) {
  contentEl.innerHTML = renderMarkdownBasic(memo.content || '')
  contentEl.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src') || ''
    if (/^\/(attachments|resources|o)\//.test(src)) {
      ;(img as HTMLImageElement).src = `${CONFIG.memos.baseUrl}${src.slice(1)}`
    } else if (/^(attachments|resources|o)\//.test(src)) {
      ;(img as HTMLImageElement).src = `${CONFIG.memos.baseUrl}${src}`
    }
  })
  if (Array.isArray(memo.attachments) && memo.attachments.length) {
    const wrap = document.createElement('div')
    wrap.className = 'memos-attachments'
    memo.attachments.forEach((att) => {
      const id = (att.name || '').split('/').pop()
      const isImg = (att.type || '').startsWith('image/')
      if (isImg) {
        const candidates: string[] = []
        if (att.externalLink) candidates.push(att.externalLink)
        if (id) {
          candidates.push(`${CONFIG.memos.baseUrl}api/v1/attachments/${id}/raw`)
          candidates.push(`${CONFIG.memos.baseUrl}o/${id}`)
        }
        const img = document.createElement('img')
        img.className = 'memo-img'
        let i = 0
        const tryNext = () => {
          if (i >= candidates.length) return
          img.src = candidates[i++]
        }
        img.addEventListener('error', tryNext)
        tryNext()
        wrap.appendChild(img)
      } else {
        const a = document.createElement('a')
        a.href =
          att.externalLink || (id ? `${CONFIG.memos.baseUrl}api/v1/attachments/${id}/raw` : '#')
        a.textContent = att.filename || '附件'
        a.target = '_blank'
        a.rel = 'noopener noreferrer'
        a.className = 'memo-link'
        wrap.appendChild(a)
      }
    })
    contentEl.appendChild(wrap)
  }
}

async function ensureArtalk(): Promise<any> {
  if (!document.querySelector('link[href="https://unpkg.com/artalk@2.10.0/dist/Artalk.css"]')) {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = 'https://unpkg.com/artalk@2.10.0/dist/Artalk.css'
    document.head.appendChild(link)
  }
  if ((window as any).__Artalk) return (window as any).__Artalk
  if ((window as any).Artalk) {
    ;(window as any).__Artalk = (window as any).Artalk
    return (window as any).Artalk
  }
  await new Promise<void>((resolve, reject) => {
    const existing = document.getElementById('artalk-js')
    const script = existing ?? document.createElement('script')
    script.addEventListener('load', () => resolve(), { once: true })
    script.addEventListener(
      'error',
      () => {
        script.remove()
        reject(new Error('Artalk unavailable'))
      },
      { once: true },
    )
    if (!existing && script instanceof HTMLScriptElement) {
      script.id = 'artalk-js'
      script.src = 'https://unpkg.com/artalk@2.10.0/dist/Artalk.js'
      document.head.appendChild(script)
    }
  })
  ;(window as any).__Artalk = (window as any).Artalk
  return (window as any).Artalk
}

export async function loadMemoCounts(signal: AbortSignal) {
  const Artalk = await ensureArtalk()
  if (!signal.aborted) await Artalk.loadCountWidget({ ...CONFIG.artalk, countEl: '.artalk-count' })
}

export async function openMemoComments(el: HTMLElement, id: string) {
  const Artalk = await ensureArtalk()
  if (!el.isConnected) return
  return Artalk.init({
    el,
    pageKey: `/m/${id}`,
    pageTitle: '',
    ...CONFIG.artalk,
    sendBtn: '发送',
    emoticons: false,
  })
}
