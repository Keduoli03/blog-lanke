// @vitest-environment jsdom
import { afterEach, expect, test, vi } from 'vitest'
import { createElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { FriendFeed } from '@/components/FriendFeed'

let root: Root
function renderFeed(avatars: Record<string, string> = {}) {
  root = createRoot(document.getElementById('friend-circle-lite-root')!)
  root.render(createElement(FriendFeed, { avatars }))
}

afterEach(() => {
  root?.unmount()
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

test('local public assets resolve against the blog rather than the API', async () => {
  const { resolveAvatarUrl } = await import('./cycle.js')
  const expected = 'https://blueke.top/images/friends/081fe612c98ff538.webp'
  for (const path of [
    '/images/friends/081fe612c98ff538.webp',
    'public/images/friends/081fe612c98ff538.webp',
    '/public/images/friends/081fe612c98ff538.webp',
  ]) {
    expect(resolveAvatarUrl(path, 'https://blueke.top/')).toBe(expected)
  }
  expect(resolveAvatarUrl('https://example.com/avatar.png', 'https://blueke.top/')).toBe(
    'https://example.com/avatar.png',
  )
  expect(resolveAvatarUrl('javascript:alert(1)', 'https://blueke.top/')).toBe('')
  expect(resolveAvatarUrl('', 'https://blueke.top/')).toBe('')
})

test('the current local friend avatar replaces an old API avatar', async () => {
  document.body.innerHTML = '<div><div id="friend-circle-lite-root"></div></div>'
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      json: async () => ({
        article_data: [
          {
            author: 'Alice',
            title: 'Post',
            link: 'https://example.com/post/',
            avatar: 'https://broken.example/avatar.png',
            created: '2026-10-27',
          },
        ],
      }),
    }),
  )
  renderFeed({ 'https://example.com': '/images/friends/local.webp' })
  await vi.waitFor(() => expect(document.querySelectorAll('.card')).toHaveLength(1))
  for (const image of document.querySelectorAll<HTMLImageElement>('.card img')) {
    expect(image.src).toBe(window.location.origin + '/images/friends/local.webp')
  }
})

test('avatar failures use a local, author-specific placeholder', async () => {
  const { createAvatarFallback } = await import('./cycle.js')
  const first = createAvatarFallback('Alice')
  expect(first).toBe(createAvatarFallback('Alice'))
  expect(first).not.toBe(createAvatarFallback('Bob'))
  expect(decodeURIComponent(createAvatarFallback('<'))).not.toContain('><</text>')

  document.body.innerHTML = '<div><div id="friend-circle-lite-root"></div></div>'
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      json: async () => ({
        article_data: [
          {
            author: 'Alice',
            title: 'Post',
            link: 'https://example.com/1',
            avatar: '',
            created: '2026-10-26',
          },
          {
            author: 'Bob',
            title: 'Post',
            link: 'https://example.com/2',
            avatar: 'https://example.com/avatar.png',
            created: '2026-10-25',
          },
        ],
      }),
    }),
  )
  renderFeed()
  await vi.waitFor(() => expect(document.querySelectorAll('.card')).toHaveLength(2))
  const images = document.querySelectorAll<HTMLImageElement>('.card-author img')
  expect(images[0].src).toBe(first)
  expect(images[1].src).toBe('https://example.com/avatar.png')
  expect(images[1].dataset.fallback).not.toBe(first)
  expect(images[1].getAttribute('referrerpolicy')).toBe('no-referrer')
  images[1].dispatchEvent(new Event('error'))
  expect(images[1].src).toBe(createAvatarFallback('Bob'))
  expect(document.body.innerHTML).not.toContain('Friend-Circle-Frontend/logo.png')
})
