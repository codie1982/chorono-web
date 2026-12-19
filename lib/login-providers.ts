import 'server-only'

import type { NextRequest } from 'next/server'
import { loginDestination } from './account-lifecycle'
import { redirectAccount } from './web-account'

const providers = ['google', 'github', 'microsoft'] as const
export type LoginProvider = typeof providers[number]

export function enabledProviders() {
  if (!process.env.CHORONO_WEB_PROXY_SECRET) return []
  const enabled = process.env.CHORONO_WEB_LOGIN_PROVIDERS?.split(',').map(id => id.trim())
  return providers.filter(id => enabled?.includes(id))
}

export function providerNotice(reason: unknown) {
  switch (reason) {
    case 'cancelled': return 'Sign-in was cancelled. Choose a sign-in method to try again.'
    case 'expired': return 'Your sign-in request expired. Please start again.'
    case 'sign-in': return 'We couldn’t verify your account. Try again or use a different sign-in method.'
    case 'unavailable': return 'This sign-in method is temporarily unavailable. Try again later or use email.'
  }
}

const validKey = /^[A-Za-z0-9_-]{43}$/
const production = process.env.NODE_ENV === 'production'
const returnCookie = (state: string) => (production ? '__Host-' : '') + 'chorono.web.return-' + state
const cookieOptions = '; Path=/; HttpOnly; SameSite=Lax' + (production ? '; Secure' : '')

// Only these local destinations are supported. Never redirect to a user-supplied URL.
function retry(intent: string, reason: string) {
  const query = new URLSearchParams({ providerError: reason })
  if (validKey.test(intent)) query.set('desktop', intent)
  if (intent === 'account') query.set('confirm', 'account')
  return (intent === 'register' ? '/register?' : '/login?') + query
}

export async function startProviderLogin(request: Request) {
  const query = new URL(request.url).searchParams
  const intent = query.get('intent') ?? 'login'
  const provider = enabledProviders().find(id => id === query.get('provider'))
  if (!provider || (!validKey.test(intent) && !['login', 'register', 'account'].includes(intent))) {
    return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } })
  }

  // Use the server's OIDC attempt, nonce and PKCE challenge for first-time users too.
  const response = await redirectAccount('start/login?stepUp=1', request.headers.get('cookie'))
  const location = response.headers.get('location')
  const url = location && URL.canParse(location) ? new URL(location) : null
  const state = url?.searchParams.get('state')
  if (!url || url.protocol !== 'https:' || !url.pathname.endsWith('/protocol/openid-connect/auth') ||
      !state || !validKey.test(state)) {
    response.headers.set('Location', retry(intent, 'unavailable'))
    return response
  }
  url.searchParams.set('kc_idp_hint', provider === 'google' ? 'chorono-google' : provider)
  // The broker forwards the Web attempt to Chorono API for cancellation.
  if (provider === 'google') url.searchParams.set('chorono_state', state)
  response.headers.set('Location', url.href)
  if (intent !== 'login') {
    // Keep simultaneous editor, registration and settings attempts independent.
    response.headers.append('Set-Cookie', returnCookie(state) + '=' + intent + '; Max-Age=600' + cookieOptions)
  }
  return response
}

export async function finishProviderLogin(request: NextRequest) {
  const { search, searchParams } = new URL(request.url)
  const state = searchParams.get('state')
  const name = state && validKey.test(state) ? returnCookie(state) : null
  const intent = name && request.cookies.get(name)?.value
  const response = await redirectAccount('callback' + search, request.headers.get('cookie'))
  if (name && intent) response.headers.append('Set-Cookie', name + '=; Max-Age=0' + cookieOptions)

  const result = new URL(response.headers.get('location')!, request.url)
  if (result.pathname === '/dashboard' || result.pathname === '/account/recovery') {
    response.headers.set('Location', loginDestination(result.pathname === '/account/recovery',
      intent && validKey.test(intent) ? intent : undefined, intent === 'account'))
  } else {
    const reason = result.searchParams.get('error')
    response.headers.set('Location', retry(intent || 'login', reason && providerNotice(reason) ? reason : 'unavailable'))
  }
  return response
}
