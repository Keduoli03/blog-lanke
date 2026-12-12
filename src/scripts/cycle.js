export function createAvatarFallback(author) {
  const name = String(author || '?').trim() || '?'
  let hash = 0
  for (const char of name) hash = (Math.imul(hash, 31) + char.codePointAt(0)) | 0
  const hue = (hash >>> 0) % 360
  const initial = Array.from(name)[0].replace(/[<>&"']/g, '') || '?'
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="24" fill="hsl(${hue},35%,90%)"/><text x="64" y="68" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif" font-size="58" fill="hsl(${hue},45%,28%)">${initial}</text></svg>`
  return 'data:image/svg+xml,' + encodeURIComponent(svg).replace(/'/g, '%27')
}

export function resolveAvatarUrl(value, baseUrl) {
  const path = String(value || '')
    .trim()
    .replace(/^\/?public\//, '/')
  if (!path) return ''
  try {
    const url = new URL(path, baseUrl)
    return /^https?:$/.test(url.protocol) ? url.href : ''
  } catch {
    return ''
  }
}
