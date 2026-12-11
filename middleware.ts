import { next, rewrite } from '@vercel/functions'
import { resolveAgentRoute } from './src/utils/agent-routing'

const varyHeaders = { Vary: 'Accept, Accept-Encoding' }
const markdownHeaders = {
  ...varyHeaders,
  'Content-Type': 'text/markdown; charset=utf-8',
}

export default function middleware(request: Request) {
  const requestUrl = new URL(request.url)
  const decision = resolveAgentRoute(requestUrl.pathname, request.headers.get('accept') || '')

  if (decision.type === 'redirect') {
    const location = new URL(decision.pathname, requestUrl)
    location.search = requestUrl.search
    return new Response(null, {
      status: 308,
      headers: {
        ...varyHeaders,
        Location: location.href,
      },
    })
  }

  if (decision.type === 'rewrite') {
    requestUrl.pathname = decision.pathname
    return rewrite(requestUrl, { headers: markdownHeaders })
  }

  return next({ headers: varyHeaders })
}

export const config = {
  matcher: ['/', '/posts/:path*', '/columns/:path*'],
  runtime: 'edge',
}
