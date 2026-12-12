import { accountRequest, readWebAccount, redirectAccount } from '@/lib/web-account'

export const dynamic = 'force-dynamic'

type Context = { params: { action: string } }
const responseHeaders = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' }

export async function GET(request: Request, { params }: Context) {
  const cookies = request.headers.get('cookie')
  if (params.action === 'callback') return redirectAccount('callback' + new URL(request.url).search, cookies)
  if (params.action === 'session') {
    const account = await readWebAccount(cookies)
    return Response.json({ signedIn: account.kind === 'signed-in' }, { headers: responseHeaders })
  }
  return new Response(null, { status: 404, headers: responseHeaders })
}


const formActions = new Set(['desktop', 'login', 'register', 'forgot-password', 'verify-email', 'reset-password'])

export async function POST(request: Request, { params }: Context) {
  const action = params.action
  if (action !== 'logout' && !formActions.has(action)) return new Response(null, { status: 404, headers: responseHeaders })
  const origin = process.env.CHORONO_WEB_ORIGIN || new URL(request.url).origin
  if (request.headers.get('origin') !== origin) return new Response(null, { status: 403, headers: responseHeaders })
  const cookies = request.headers.get('cookie')
  if (action === 'logout') return redirectAccount('logout', cookies, 'POST')

  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return new Response(null, { status: 415, headers: responseHeaders })
  }
  if (Number(request.headers.get('content-length')) > 8192) return new Response(null, { status: 413, headers: responseHeaders })
  try {
    const body = await request.text()
    if (body.length > 8192) return new Response(null, { status: 413, headers: responseHeaders })
    const ip = process.env.VERCEL ? request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() : null
    const upstream = await accountRequest(action, cookies, 'POST', body, ip)
    const data = await upstream.json().catch(() => null)
    const headers = new Headers(responseHeaders)
    for (const cookie of upstream.headers.getSetCookie()) headers.append('Set-Cookie', cookie)
    const retry = upstream.headers.get('retry-after')
    if (retry) headers.set('Retry-After', retry)
    return data ? Response.json(data, { status: upstream.status, headers })
      : new Response(null, { status: upstream.status, headers })
  } catch {
    return Response.json({ message: 'Account services are temporarily unavailable.' }, { status: 503, headers: responseHeaders })
  }
}
