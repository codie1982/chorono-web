import { readWebAccount, redirectAccount } from '@/lib/web-account'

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

export function POST(request: Request, { params }: Context) {
  if (params.action !== 'logout') return new Response(null, { status: 404, headers: responseHeaders })
  const origin = process.env.CHORONO_WEB_ORIGIN || new URL(request.url).origin
  if (request.headers.get('origin') !== origin) return new Response(null, { status: 403, headers: responseHeaders })
  return redirectAccount('logout', request.headers.get('cookie'), 'POST')
}
