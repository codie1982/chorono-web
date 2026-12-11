import { serializeSitemap } from "@/lib/site-index/sitemap";
import { getCatalogSitemapPaths } from '@/lib/animation-library/public-catalog'
import { getPublishedPosts } from '@/lib/blog-data'
import { publicContentOrigin } from "@/lib/site-index/publication";
export const dynamic = "force-dynamic";
/** Inspect actual local route grouping without advertising unpublished public URLs. */
export async function GET(request: Request) {
  if (publicContentOrigin()) return new Response('Preview sitemap is unavailable in production', { status: 404, headers: { 'X-Robots-Tag': 'noindex' } });
  const url = new URL(request.url);
  const topic = url.searchParams.get("topic") ?? "sitemap.xml";
  const posts = topic === "sitemap-blog.xml" ? await getPublishedPosts().catch(() => []) : [];
  const paths = topic === "sitemap-animations.xml" ? await getCatalogSitemapPaths(true).catch(() => []) : undefined;
  const xml = serializeSitemap(url.origin, topic, true, true, posts, paths);
  return xml
    ? new Response(xml, {
        headers: {
          "Content-Type": "application/xml; charset=utf-8",
          "X-Robots-Tag": "noindex, nofollow",
        },
      })
    : new Response("Unknown sitemap topic", { status: 404 });
}
