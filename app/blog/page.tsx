import Link from 'next/link'
import { BLOG_DESCRIPTION, BLOG_TITLE, blogStructuredData } from '@/lib/blog'
import { getPublishedPosts } from '@/lib/blog-data'
import { pageMetadata } from '@/lib/site'
import { PostCard } from '@/components/BlogLayout'
import { InstallEditorBanner } from '@/components/tutorial/InstallEditorBanner'
import { GuideLink } from '@/components/render-research/RenderResearch'
import { architecturalRenderGuides, renderGuidePath } from '@/lib/render-guides'

export const metadata = pageMetadata(BLOG_TITLE, BLOG_DESCRIPTION, '/blog')

export default async function BlogPage() {
  const posts = await getPublishedPosts()
  return <main className="editorial-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogStructuredData(undefined, posts)).replace(/</g, '\\u003c') }} />
    <div className="editorial-hero">
      <div className="journal-wrap journal-lead">
        <nav aria-label="Breadcrumb" className="editorial-summary mb-10 text-sm"><ol className="flex gap-3"><li><Link href="/" className="hover:text-white">Chorono</Link></li><li aria-hidden="true">/</li><li aria-current="page">Blog</li></ol></nav>
        <p className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] editorial-highlight">The Chorono notebook</p>
        <h1 className="editorial-title max-w-3xl">From a prompt to<br /><span className="editorial-highlight">editable motion.</span></h1>
        <p className="editorial-summary mt-6 max-w-2xl text-lg leading-8">Practical guides to making animations with Claude Code and Codex. Set up your editor, write a clear brief and shape the result in Chorono.</p>
        <div className="mt-8 flex flex-wrap gap-3 text-xs text-[#f3d5ca]">{['Claude Code', 'Codex', 'MCP setup', 'Animation prompts'].map(label => <span key={label} className="editorial-tag">{label}</span>)}</div>
      </div>
    </div>
    <section aria-label="Animation guides" className="journal-wrap journal-band">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3"><p className="text-sm font-semibold uppercase tracking-widest text-[var(--site-accent)]">Start here · {posts.length} practical guides</p><p className="text-sm text-[var(--site-muted)]">By Chorono ekibi</p></div>
      <div className="blog-catalog">{posts.map(post => <PostCard key={post.slug} post={post} />)}</div>
      {!posts.length && <p>No guides are currently published.</p>}
      <InstallEditorBanner placement="blog-index" />
    </section>
    <section className="journal-wrap journal-band journal-render-guides" aria-labelledby="architectural-guides">
      <h2 id="architectural-guides" className="mb-4 text-2xl font-bold tracking-tight">Architectural visualization and 3D walkthroughs</h2>
      <ul className="journal-guide-rows">
        {architecturalRenderGuides.map(guide => <li key={guide.slug} className="py-3">
          <h3 className="text-[var(--site-accent)] [&>a]:inline-flex [&>a]:min-h-[44px] [&>a]:items-center [&>a]:gap-2 [&>a]:font-semibold [&>a:hover]:underline">
            <GuideLink topic={guide.slug} href={renderGuidePath(guide)}>{guide.title}</GuideLink>
          </h3>
          <p className="text-sm leading-6 text-[var(--site-muted)]">{guide.description}</p>
        </li>)}
      </ul>
    </section>
  </main>
}
