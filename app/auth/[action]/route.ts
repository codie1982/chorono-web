import type { NextRequest } from 'next/server'
import { enabledProviders, finishProviderLogin, startProviderLogin } from '@/lib/login-providers'
import { accountRequest, activityBinding, readWebAccount, redirectAccount } from '@/lib/web-account'

export const dynamic = 'force-dynamic'

type Context = { params: { action: string } }
const responseHeaders = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' }

export async function GET(request: NextRequest, { params }: Context) {
  const cookies = request.headers.get('cookie')
  if (params.action === 'callback') return finishProviderLogin(request)
  if (params.action === 'providers') return Response.json(enabledProviders(), { headers: responseHeaders })
  if (params.action === 'session') {
    const account = await readWebAccount(cookies)
    const signedIn = account.kind === 'signed-in'
    return Response.json({ signedIn, activity: signedIn ? activityBinding(cookies) : null }, { headers: responseHeaders })
  }
  return new Response(null, { status: 404, headers: responseHeaders })
}


const formActions = new Set(['desktop', 'login', 'register', 'forgot-password', 'verify-email', 'reset-password'])

export async function POST(request: Request, { params }: Context) {
  const action = params.action
  if (action !== 'provider' && action !== 'logout' && action !== 'activity' && !formActions.has(action)) return new Response(null, { status: 404, headers: responseHeaders })
  const origin = process.env.CHORONO_WEB_ORIGIN || new URL(request.url).origin
  if (request.headers.get('origin') !== origin) return new Response(null, { status: 403, headers: responseHeaders })
  if (action === 'provider') return startProviderLogin(request)
  const cookies = request.headers.get('cookie')
  if (action === 'activity') {
    // An old tab must not mark a newly signed-in account as active.
    const binding = activityBinding(cookies)
    if (!binding || request.headers.get('x-activity-session') !== binding) {
      return new Response(null, { status: 401, headers: responseHeaders })
    }
    // Next.js can provide a stream even for an empty POST.
    if (new URL(request.url).search || request.headers.has('transfer-encoding') ||
        Number(request.headers.get('content-length') ?? 0) !== 0) {
      return new Response(null, { status: 400, headers: responseHeaders })
    }
    try {
      const upstream = await accountRequest('activity', cookies, 'POST')
      await upstream.body?.cancel()
      return new Response(null, { status: upstream.status, headers: responseHeaders })
    } catch {
      return new Response(null, { status: 503, headers: responseHeaders })
    }
  }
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
