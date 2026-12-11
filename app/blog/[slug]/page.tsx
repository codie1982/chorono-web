import Link from 'next/link'
import { notFound } from 'next/navigation'
import { blogPostMetadata, blogStructuredData, readingMinutes, type ContentBlock } from '@/lib/blog'
import { getPublishedPost, getPublishedPosts } from '@/lib/blog-data'
import { GUIDE_AUTHOR } from '@/lib/site'
import { RelatedPosts } from '@/components/BlogLayout'
import AnimationExample from '@/components/AnimationExample'
import InteractiveAnimationExample from '@/components/InteractiveAnimationExample'
import EditorialScreenshot from '@/components/EditorialScreenshot'
import { InstallEditorBanner } from '@/components/tutorial/InstallEditorBanner'
import { InstallEditorLink } from '@/components/community/Community'

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const post = await getPublishedPost(params.slug)
  if (!post) notFound()
  return blogPostMetadata(post)
}

function Block({ block, installPlacement }: { block: ContentBlock; installPlacement: string }) {
  if (block.type === 'animation-example' && (block.exampleId === 'heart-like' || block.exampleId === 'hamburger-menu')) return <InteractiveAnimationExample exampleId={block.exampleId} />
  if (block.type === 'animation-example') return <AnimationExample exampleId={block.exampleId} />
  if (block.type === 'text') return <p>{block.text}</p>
  if (block.type === 'screenshot') return <EditorialScreenshot {...block} />
  if (block.type === 'comparison-table') return (
    <div role="region" aria-label="2D animation software comparison" tabIndex={0} className="my-6 overflow-x-auto rounded-xl border border-[var(--site-line)] bg-[var(--site-surface)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F3D27]">
      <table className="w-full min-w-[36rem] text-left text-sm leading-6">
        <caption className="px-4 py-3 text-left font-semibold">Free 2D animation tools by workflow</caption>
        <thead className="bg-[var(--site-soft)]">
          <tr><th scope="col" className="p-3">Tool</th><th scope="col" className="p-3">Best for</th><th scope="col" className="p-3">Where you edit</th><th scope="col" className="p-3">Output to test</th></tr>
        </thead>
        <tbody className="text-[var(--site-muted)]">
          {block.rows.map(row => (
            <tr key={row.tool} className="border-t border-[var(--site-line)] align-top">
              <th scope="row" className="p-3 font-semibold text-[var(--site-ink)]">{row.tool}</th>
              <td className="p-3">{row.workflow}</td><td className="p-3">{row.environment}</td><td className="p-3">{row.output}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
  if (block.type === 'code' || block.type === 'prompt') return <div className="my-6 min-w-0"><div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--site-accent)]">{block.label}</div><pre className={block.type === 'prompt' ? 'prompt-block' : ''}><code>{block.text}</code></pre></div>
  if (block.type === 'list') return <ul className="mb-5 list-disc space-y-2 pl-6 leading-8 text-[var(--site-muted)]">{block.items.map(item => <li key={item}>{item}</li>)}</ul>
  if (block.type === 'links') return <ul className="mb-5 flex flex-col gap-3 text-sm leading-7">{block.items.map(item => {
    const label = <>{item.label} <span aria-hidden="true">↗</span></>
    return <li key={item.href}>{['/desktop', '/download'].includes(item.href)
      ? <InstallEditorLink placement={installPlacement}>{label}</InstallEditorLink>
      : <Link href={item.href}>{label}</Link>}</li>
  })}</ul>
  return null
}

/** Renders the published guide and keeps links to the Codex example anchored to its player. */
export default async function PostPage({ params }: { params: { slug: string } }) {
  const post = await getPublishedPost(params.slug)
  if (!post) notFound()
  const related = await getPublishedPosts().catch(() => [])
  const firstExample = post.sections.findIndex(section => section.blocks.some(block => block.type === 'animation-example'))
  const bannerSection = post.sections[firstExample < 0 ? 0 : firstExample]?.id
  const featuredExample = post.slug === 'make-animations-with-codex'
    ? post.sections[firstExample]?.blocks.find(block => block.type === 'animation-example' && block.exampleId === 'codex-loading-loop')
    : undefined
  const installPlacement = `blog-${post.slug}`
  return <main className="editorial-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogStructuredData(post)).replace(/</g, '\\u003c') }} />
    <div className={`journal-wrap journal-article${featuredExample ? ' journal-featured-article' : ''}`}>
      <nav aria-label="Breadcrumb" className="mb-8 text-sm leading-6 text-[var(--site-muted)]"><ol className="flex flex-wrap gap-x-3 gap-y-1"><li><Link href="/">Chorono</Link></li><li aria-hidden="true">/</li><li><Link href="/blog">Blog</Link></li><li aria-hidden="true" className={featuredExample ? 'hidden sm:list-item' : undefined}>/</li><li aria-current="page" className={featuredExample ? 'sr-only sm:not-sr-only' : undefined}>{post.headline}</li></ol></nav>
      <header className="journal-lead journal-article-lead">
        <div className={featuredExample ? 'journal-featured-lead' : undefined}>
          <div>
            <p className={`${featuredExample ? 'mb-2 sm:mb-4' : 'mb-4'} text-xs font-semibold uppercase tracking-[0.2em] text-[var(--site-accent)]`}>{post.category} · Field guide</p>
            <h1 className="editorial-title">{post.headline}</h1>
          </div>
          {featuredExample?.type === 'animation-example' && <div id={bannerSection} className="journal-featured-preview scroll-mt-6">
            <AnimationExample exampleId={featuredExample.exampleId} featured />
          </div>}
          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm leading-6 text-[var(--site-muted)]"><span>By <Link href="/#team" rel="author" className="font-medium text-[var(--site-accent)] underline underline-offset-4">{GUIDE_AUTHOR.name}</Link></span><span aria-hidden="true">·</span><time dateTime={post.published}>{new Date(post.published).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}</time>{post.modified && <><span aria-hidden="true">·</span><span>Updated <time dateTime={post.modified}>{new Date(post.modified).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}</time></span></>}<span aria-hidden="true">·</span><span>{readingMinutes(post)} min read</span></div>
          <p className="mt-6 text-lg leading-8 text-[var(--site-muted)]">{post.intro}</p>
          {post.quickStart && <div className="mt-7 editorial-card p-5 md:p-6">
            <dl className="grid gap-4 text-sm leading-6 text-[var(--site-muted)] md:grid-cols-3">{post.quickStart.details.map(item => <div key={item.label}><dt className="font-bold text-[var(--site-ink)]">{item.label}</dt><dd className="mt-1">{item.text}</dd></div>)}</dl>
            <nav aria-label="Quick start" className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-[var(--site-line)] pt-4 text-sm font-semibold text-[var(--site-accent)]">{post.quickStart.links.map(item => <a key={item.href} href={item.href} className="underline underline-offset-4">{item.label} <span aria-hidden="true">↗</span></a>)}</nav>
          </div>}
        </div>
      </header>
      <div className="journal-reading">
        <aside className="journal-side hidden lg:block">
          <nav aria-label="In this article" className="blog-toc"><p className="mb-5 text-xs font-semibold uppercase tracking-widest text-[var(--site-accent)]">In this guide</p><ol className="text-sm leading-6 text-[var(--site-muted)]">{post.sections.map(section => <li key={section.id}><a href={`#${section.id}`} className="hover:text-[var(--site-accent)]">{section.heading}</a></li>)}</ol></nav>
          <InstallEditorLink placement={`${installPlacement}-sidebar`} className="mt-7 block rounded-xl bg-[var(--site-soft)] p-5 text-sm font-semibold leading-6 text-[var(--site-accent)]">New to Chorono?<br />Install the editor <span aria-hidden="true">→</span></InstallEditorLink>
        </aside>
        <article className="guide min-w-0">
          <nav aria-label="In this article" className="blog-toc mb-10 lg:hidden"><p className="!mb-3 text-xs font-semibold uppercase tracking-widest">In this guide</p><ol className="text-sm leading-6">{post.sections.map(section => <li key={section.id}><a href={`#${section.id}`}>{section.heading}</a></li>)}</ol></nav>
          <img src={post.image} alt={post.imageAlt} width={post.imageWidth ?? 1200} height={post.imageHeight ?? 675} className="editorial-cover journal-article-cover" />
          <div className="space-y-12">{post.sections.map(section => (
            <section key={section.id} id={featuredExample && section.id === bannerSection ? undefined : section.id} className="scroll-mt-6">
              <h2>{section.heading}</h2>
              {section.blocks.map((block, index) => block !== featuredExample && <Block key={index} block={block} installPlacement={`${installPlacement}-inline`} />)}
              {section.id === bannerSection && <InstallEditorBanner placement={installPlacement} />}
            </section>
          ))}</div>
        </article>
      </div>
      <div className="journal-related-wrap"><RelatedPosts current={post} posts={related} /></div>
    </div>
  </main>
}
