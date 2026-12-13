import { desktopPackages, isDesktopVersion, packageUrl } from '@/lib/desktop-downloads'
import { accountRequest } from '@/lib/web-account'

export const dynamic = 'force-dynamic'
const headers = { 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex' }
const placements = new Set(['install_cta', 'package_list', 'retry_link'])

export function HEAD() {
  return new Response(null, { status: 204, headers })
}

/** Resolve a fixed CDN destination and record intentional package requests only. */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const platform = desktopPackages.find(item => item.id === params.get('id'))
  const version = params.get('version')
  const placement = params.get('placement')
  if (!platform || !placement || !placements.has(placement) || !isDesktopVersion(version))
    return new Response(null, { status: 404, headers })

  if (request.headers.has('next-router-prefetch') || ['purpose', 'sec-purpose'].some(key =>
    request.headers.get(key)?.includes('prefetch'))) return HEAD()

  const site = request.headers.get('sec-fetch-site')
  const cookie = site === 'same-origin' || (!site && request.headers.get('referer')?.startsWith(new URL(request.url).origin + '/'))
    ? request.headers.get('cookie') : null
  let location = packageUrl(platform, version)
  try {
    const body = JSON.stringify({ target: platform.target, version, placement })
    const response = await accountRequest('editor-download', cookie, 'POST', body)
    // A release may have changed since the visitor opened the page.
    if (response.status === 409) location = '/download'
    await response.body?.cancel()
  } catch {
    // A temporary account service outage must not block the public download.
  }
  return new Response(null, { status: 303, headers: { ...headers, Location: location } })
}
