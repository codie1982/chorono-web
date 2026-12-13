import { lifecycleActions, type AccountAction } from '@/lib/account-lifecycle'
import { accountRequest, lifecycleBinding } from '@/lib/web-account'

export const dynamic = 'force-dynamic'
const privateHeaders = { 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer' }

function error(status: number, message: string) {
  return Response.json({ message }, { status, headers: privateHeaders })
}

export async function POST(request: Request, { params }: { params: { action: string } }) {
  const { action } = params
  if (!lifecycleActions.includes(action as AccountAction)) return error(404, 'Unknown account action.')
  const origin = process.env.CHORONO_WEB_ORIGIN || new URL(request.url).origin
  if (request.headers.get('origin') !== origin) return error(403, 'Return to Chorono to confirm this change.')
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return error(415, 'Unsupported content type.')
  }
  const cookies = request.headers.get('cookie')
  const binding = lifecycleBinding(cookies)
  if (!binding || request.headers.get('x-account-session') !== binding) {
    return error(401, 'Your session changed. Sign in again before continuing.')
  }
  if (Number(request.headers.get('content-length')) > 256) return error(413, 'Request too large.')
  const body = await request.json().catch(() => null)
  if (body?.confirm !== action || Object.keys(body).length !== 1) return error(400, 'Confirm the selected action.')
  try {
    const upstream = await accountRequest('lifecycle/' + action, cookies, 'POST', JSON.stringify({ confirm: action }))
    const headers = new Headers(privateHeaders)
    for (const cookie of upstream.headers.getSetCookie()) headers.append('Set-Cookie', cookie)
    const result = await upstream.json().catch(() => null)
    if (!result && upstream.ok) return error(502, 'Check your account status before trying again.')
    return Response.json(result, { status: upstream.status, headers })
  } catch {
    return error(503, 'Could not verify the result. Sign in to check your account status.')
  }
}
