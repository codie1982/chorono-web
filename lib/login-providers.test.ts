import { NextRequest } from 'next/server'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { GET, POST } from '@/app/auth/[action]/route'
import { enabledProviders, providerNotice, providerProblem } from './login-providers'

vi.mock('server-only', () => ({}))

const origin = 'https://web.example.test'
const state = 'a'.repeat(43)
const desktop = 'b'.repeat(43)
const binding = 'chorono.web.login-' + state.slice(0, 16) + '=binding'
const keycloak = 'https://id.example.test/realms/test/protocol/openid-connect/auth'
const authorization = keycloak + '?state=' + state + '&nonce=original&code_challenge=pkce&redirect_uri=' + encodeURIComponent(origin + '/auth/callback')
const googleStart = 'https://api.example.test/api/v1/auth/google/start?state=' + state + '&key=' + 'k'.repeat(43)
const upstream = vi.fn<typeof fetch>()

beforeEach(() => {
  vi.stubEnv('CHORONO_WEB_ORIGIN', origin)
  vi.stubEnv('CHORONO_SERVER_URL', 'https://api.example.test')
  vi.stubEnv('CHORONO_WEB_PROXY_SECRET', 'test-secret')
  vi.stubEnv('CHORONO_WEB_LOGIN_PROVIDERS', 'google, github, microsoft, google, unknown')
  vi.stubEnv('VERCEL', '')
  vi.stubGlobal('fetch', upstream.mockReset())
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

function start(provider: string, intent = 'login', from = origin) {
  return POST(new Request(origin + '/auth/provider?' + new URLSearchParams({ provider, intent }), {
    method: 'POST', headers: { origin: from, cookie: 'unrelated=ignored' },
  }), { params: { action: 'provider' } })
}

function callback(cookie: string) {
  return GET(new NextRequest(origin + '/auth/callback?code=test&state=' + state, {
    headers: { cookie },
  }), { params: { action: 'callback' } })
}

function redirect(location: string, cookie = binding) {
  return new Response(null, { status: 303, headers: { location, 'Set-Cookie': cookie + '; Path=/; HttpOnly' } })
}

test('sign-in errors select fixed recovery copy without echoing callback parameters', () => {
  expect(providerProblem('expired')?.description).toContain('10 minutes')
  expect(providerProblem('invalid')?.title).toContain('Incomplete')
  expect(providerProblem('unavailable')?.description).not.toContain('expire')
  expect(providerProblem('sign-in')?.description).not.toContain('expire')
  expect(providerProblem('cancelled')).toBeUndefined()
  expect(providerProblem(['expired', 'invalid'])).toBeUndefined()
  expect(providerProblem('<script>')).toBeUndefined()
})

test('only configured providers can start, and only via same-origin POST', async () => {
  expect(enabledProviders()).toEqual(['google', 'github', 'microsoft'])
  expect((await start('google', 'login', 'https://other.example.test')).status).toBe(403)
  expect((await start('unknown')).status).toBe(404)
  expect((await start('github', '//other.example.test')).status).toBe(404)
  vi.stubEnv('CHORONO_WEB_LOGIN_PROVIDERS', 'github')
  expect((await start('google')).status).toBe(404)
  vi.stubEnv('CHORONO_WEB_PROXY_SECRET', '')
  expect(enabledProviders()).toEqual([])
  expect((await start('github')).status).toBe(404)
  expect(upstream).not.toHaveBeenCalled()
})

test.each(['google', 'github', 'microsoft'])('selects %s on the server-issued authorization URL', async provider => {
  const google = provider === 'google'
  upstream.mockResolvedValueOnce(redirect(google ? googleStart : authorization))
  const response = await start(provider)
  const [url, options] = upstream.mock.calls[0]
  expect(String(url)).toBe('https://api.example.test/api/v1/web-account/start/login?stepUp=1' + (google ? '&provider=google' : ''))
  expect(options).toMatchObject({ method: 'GET', redirect: 'manual', headers: { Cookie: '' } })
  expect(response.status).toBe(303)
  expect(response.headers.get('location')).toBe(google ? googleStart : authorization + '&kc_idp_hint=' + provider)
  expect(response.headers.get('cache-control')).toBe('no-store')
  expect(response.headers.get('referrer-policy')).toBe('no-referrer')
  expect(response.headers.getSetCookie()).toEqual([binding + '; Path=/; HttpOnly'])
})

test.each([
  [desktop, '/dashboard', '/login?desktop=' + desktop],
  ['account', '/dashboard', '/dashboard/account'],
  ['register', '/dashboard', '/dashboard'],
  [desktop, '/account/recovery', '/account/recovery'],
  ['register', '/sign-in?error=cancelled', '/register?providerError=cancelled'],
  ['account', '/sign-in?error=expired', '/login?providerError=expired&confirm=account'],
])('returns %s through %s with separate, single-attempt context', async (intent, result, expected) => {
  upstream.mockResolvedValueOnce(redirect(googleStart))
  const startResponse = await start('google', intent)
  const cookies = startResponse.headers.getSetCookie()
  expect(cookies[1]).toContain('Max-Age=600; Path=/; HttpOnly; SameSite=Lax')
  upstream.mockResolvedValueOnce(redirect(origin + result, 'chorono.web.sid=session'))
  const response = await callback(cookies.map(cookie => cookie.split(';')[0]).join('; '))
  expect(upstream.mock.calls[1][1]?.headers).toMatchObject({ Cookie: binding })
  expect(response.headers.get('location')).toBe(expected)
  expect(response.headers.getSetCookie()[0]).toContain('chorono.web.sid=session')
  expect(response.headers.getSetCookie()[1]).toContain('Max-Age=0')
})

test.each([authorization, googleStart.replace('api.example.test', 'other.example.test'), googleStart.split('&')[0]])(
  'Google refuses a login screen or invalid API target %s', async target => {
    upstream.mockResolvedValueOnce(redirect(target))
    expect((await start('google')).headers.get('location')).toBe('/login?providerError=unavailable')
  },
)

test('a different attempt cannot redirect this login and arbitrary errors are never displayed', async () => {
  upstream.mockResolvedValueOnce(redirect(origin + '/dashboard'))
  const response = await callback(binding + '; chorono.web.return-' + desktop + '=account')
  expect(response.headers.get('location')).toBe('/dashboard')
  expect(providerNotice('<untrusted>')).toBeUndefined()
  upstream.mockResolvedValueOnce(redirect(origin + '/sign-in?error=unexpected'))
  expect((await callback(binding)).headers.get('location')).toBe('/login?providerError=unavailable')
})

test('service failures and malformed authorization redirects return to the original form', async () => {
  upstream.mockRejectedValueOnce(new Error('offline'))
  expect((await start('github', 'register')).headers.get('location')).toBe('/register?providerError=unavailable')
  upstream.mockResolvedValueOnce(redirect(keycloak + '?state=invalid'))
  expect((await start('google', desktop)).headers.get('location')).toBe('/login?providerError=unavailable&desktop=' + desktop)
})

test('the library dialog receives only the enabled provider aliases', async () => {
  vi.stubEnv('CHORONO_WEB_LOGIN_PROVIDERS', 'microsoft,other')
  const response = await GET(new NextRequest(origin + '/auth/providers'), { params: { action: 'providers' } })
  expect(response.headers.get('cache-control')).toBe('no-store')
  expect(await response.json()).toEqual(['microsoft'])
  vi.stubEnv('CHORONO_WEB_LOGIN_PROVIDERS', '')
  expect(enabledProviders()).toEqual([])
})

test('password login and OTP still use the existing JSON endpoint', async () => {
  const body = JSON.stringify({ email: 'user@example.test', password: 'test-only', otp: '123456', remember: true })
  upstream.mockResolvedValueOnce(new Response(null, { status: 204, headers: { 'Set-Cookie': 'chorono.web.sid=session; HttpOnly' } }))
  const response = await POST(new Request(origin + '/auth/login', {
    method: 'POST', headers: { origin, 'content-type': 'application/json' }, body,
  }), { params: { action: 'login' } })
  expect(response.status).toBe(204)
  expect(response.headers.get('set-cookie')).toContain('chorono.web.sid=session')
  expect(String(upstream.mock.calls[0][0])).toBe('https://api.example.test/api/v1/web-account/login')
  expect(upstream.mock.calls[0][1]).toMatchObject({ method: 'POST', body })
})
