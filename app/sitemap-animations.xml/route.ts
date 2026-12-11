import { publishedSitemapResponse } from '@/lib/site-index/sitemap'
import { publicContentOrigin } from '@/lib/site-index/publication'
import { getCatalogSitemapPaths } from '@/lib/animation-library/public-catalog'

export const dynamic = 'force-dynamic'

export async function GET() {
  if (!publicContentOrigin()) return publishedSitemapResponse('sitemap-animations.xml')
  try { return publishedSitemapResponse('sitemap-animations.xml', [], await getCatalogSitemapPaths()) }
  catch { return new Response('Animation sitemap temporarily unavailable', { status: 503 }) }
}
