import { getPublishedPosts } from '@/lib/blog-data'
import { publishedSitemapResponse } from '@/lib/site-index/sitemap'

export const dynamic = 'force-dynamic'

export async function GET() {
  try { return publishedSitemapResponse('sitemap-blog.xml', await getPublishedPosts()) }
  catch { return new Response('Blog sitemap temporarily unavailable', { status: 503 }) }
}
