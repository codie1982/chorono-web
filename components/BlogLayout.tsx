import Link from 'next/link'
import { BLOG_POSTS, blogPath, type BlogPost, readingMinutes } from '@/lib/blog'

export function PostCard({ post }: { post: BlogPost }) {
  return <Link href={blogPath(post)} className="editorial-card group flex h-full flex-col overflow-hidden transition-colors">
    <img src={post.image} alt={post.imageAlt} width={post.imageWidth ?? 1200} height={post.imageHeight ?? 675} loading="lazy" className="aspect-video w-full bg-[var(--site-dark)] object-cover" />
    <div className="flex flex-1 flex-col p-5">
      <div className="mb-3 flex items-center justify-between gap-3 text-xs font-semibold text-[var(--site-accent)]"><span>{post.category}</span><span className="font-normal text-[var(--site-muted)]">{readingMinutes(post)} min read</span></div>
      <h2 className="text-xl font-bold leading-snug tracking-tight text-[var(--site-ink)] group-hover:text-[var(--site-accent)]">{post.headline}</h2>
      <p className="mt-3 flex-1 text-sm leading-7 text-[var(--site-muted)]">{post.description}</p>
      <span className="mt-6 text-sm font-semibold text-[var(--site-accent)]">Read the guide <span aria-hidden="true">→</span></span>
    </div>
  </Link>
}

export function RelatedPosts({ current }: { current: BlogPost }) {
  return <nav aria-label="Related articles" className="mt-12 border-t border-[var(--site-line)] pt-8">
    <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--site-accent)]">Keep creating</p>
    <div className="grid gap-4 sm:grid-cols-2">{BLOG_POSTS.filter(post => post.slug !== current.slug).map(post => <Link key={post.slug} href={blogPath(post)} className="editorial-card p-5 font-semibold leading-7">{post.headline} <span aria-hidden="true">→</span></Link>)}</div>
  </nav>
}
