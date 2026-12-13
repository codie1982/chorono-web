import 'server-only'

import { createHmac } from 'node:crypto'
import type { AccountStatus } from './account-lifecycle'
import { headers } from 'next/headers'

type Profile = { email: string; displayName: string }
type Result = { kind: 'signed-in'; profile: Profile } | { kind: 'signed-out' | 'unavailable' }
const sessionNames = new Set(['__Host-chorono.web.sid', 'chorono.web.sid'])
const authCookieName = /^(?:__Host-)?chorono\.web\.login-[A-Za-z0-9_-]{16}$/

function sessionCookieHeader(raw: string | null) {
  return (raw ?? '').split(';').map(part => part.trim()).filter(part => {
    const name = part.split('=', 1)[0]
    return sessionNames.has(name) || authCookieName.test(name)
  }).join('; ')
}

export async function accountRequest(path: string, rawCookies: string | null, method = 'GET', body?: string | ArrayBuffer, ip?: string | null, contentType = 'application/json') {
  const secret = process.env.CHORONO_WEB_PROXY_SECRET
  if (!secret) throw new Error('Chorono Web account proxy is unavailable')
  const base = process.env.CHORONO_SERVER_URL
    || (process.env.NODE_ENV === 'development' ? 'http://localhost:6001' : 'https://api.chorono.com')
  const clientIp = ip || (process.env.VERCEL ? headers().get('x-vercel-forwarded-for')?.split(',')[0]?.trim() : null)
  const asset = method === 'GET' && /^hub\/projects\/[^/]+\/assets\//.test(path)
  return fetch(new URL('/api/v1/web-account/' + path, base), {
    method, body, redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(path === 'editor-download' ? 2500 : 12_000),
    headers: {
      'x-chorono-web-proxy': secret,
      Cookie: sessionCookieHeader(rawCookies),
      ...(asset && { 'Accept-Encoding': 'identity' }),
      ...(body !== undefined && { 'Content-Type': contentType }),
      ...(clientIp && { 'x-chorono-client-ip': clientIp }),
    },
  })
}

export async function readWebAccount(rawCookies = headers().get('cookie')): Promise<Result> {
  if (!sessionCookieHeader(rawCookies).split('; ').some(value => sessionNames.has(value.split('=', 1)[0])))
    return { kind: 'signed-out' }
  try {
    const response = await accountRequest('me', rawCookies)
    if (response.status === 401) return { kind: 'signed-out' }
    if (!response.ok) return { kind: 'unavailable' }
    const { data } = await response.json()
    return { kind: 'signed-in', profile: data }
  } catch {
    return { kind: 'unavailable' }
  }
}

// A confirmation opened in one tab cannot be used after switching accounts in another.
function sessionBinding(raw: string | null, purpose: 'lifecycle' | 'hub-delete' | 'activity') {
  const secret = process.env.CHORONO_WEB_PROXY_SECRET
  const session = sessionCookieHeader(raw).split('; ').filter(value => sessionNames.has(value.split('=', 1)[0]))
  if (!secret || !session.length) return null
  return createHmac('sha256', secret).update('web-' + purpose + ':' + session.join('; ')).digest('base64url')
}

export const lifecycleBinding = (raw: string | null) => sessionBinding(raw, 'lifecycle')
export const activityBinding = (raw: string | null) => sessionBinding(raw, 'activity')
export const hubDeleteBinding = (raw: string | null) => sessionBinding(raw, 'hub-delete')

export async function readLifecycle() {
  const cookies = headers().get('cookie')
  const binding = lifecycleBinding(cookies)
  if (!binding) return { kind: 'signed-out' } as const
  try {
    const response = await accountRequest('lifecycle', cookies)
    if (response.status === 401) return { kind: 'signed-out' } as const
    if (!response.ok) return { kind: 'unavailable' } as const
    const { data }: { data: AccountStatus } = await response.json()
    if (!data?.state || typeof data.recoveryOnly !== 'boolean') return { kind: 'unavailable' } as const
    return { kind: 'ready', status: data, binding } as const
  } catch {
    return { kind: 'unavailable' } as const
  }
}

export async function redirectAccount(path: string, cookies: string | null, method = 'GET') {
  const options = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' }
  try {
    const upstream = await accountRequest(path, cookies, method)
    const location = upstream.headers.get('location')
    if (upstream.status === 303 && location) {
      const response = new Response(null, { status: 303, headers: { ...options, Location: location } })
      for (const cookie of upstream.headers.getSetCookie()) response.headers.append('Set-Cookie', cookie)
      return response
    }
  } catch {}
  return new Response(null, { status: 303, headers: { ...options, Location: '/login' } })
}
