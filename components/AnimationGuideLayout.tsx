import Link from 'next/link'
import { InstallEditorLink } from '@/components/community/Community'
import { ANIMATION_GUIDES, ANIMATION_GUIDE_DATE, animationGuideStructuredData, type AnimationGuidePath } from '@/lib/animation-guides'
import { GUIDE_AUTHOR } from '@/lib/site'

/** Frames the fundamentals article, its related topics and the existing install action. */
export default function AnimationGuideLayout({ path, children }: { path: AnimationGuidePath; children: React.ReactNode }) {
  const page = ANIMATION_GUIDES[path]
  return <main className="editorial-page studio-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(animationGuideStructuredData(path)).replace(/</g, '\\u003c') }} />
    <div className="studio-product-wrap">
      <nav aria-label="Breadcrumb" className="mb-8 text-sm leading-6 text-[var(--site-muted)]"><ol className="flex flex-wrap gap-2"><li><Link href="/">Chorono</Link></li><li aria-hidden="true">/</li><li aria-current="page">{page.label}</li></ol></nav>
      <header className="max-w-4xl">
        <p className="studio-product-kicker">Animation fundamentals · A working project</p>
        <h1 className="studio-product-title">{page.headline}</h1>
        <p className="mt-5 text-sm leading-6 text-[var(--site-muted)]">By <Link href="/#team" rel="author" className="text-[var(--site-accent)] underline underline-offset-4">{GUIDE_AUTHOR.name}</Link> · Published <time dateTime={ANIMATION_GUIDE_DATE}>November 6, 2026</time></p>
        <p className="studio-product-summary">{page.intro}</p>
        <nav aria-label="Related animation fundamentals" className="studio-topic-links mt-6">{Object.entries(ANIMATION_GUIDES).map(([href, item]) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>{item.label}</Link>)}</nav>
      </header>
      <article className="guide studio-guide-prose">{children}</article>
      <aside className="editorial-card mt-12 max-w-3xl p-6 sm:p-8">
        <p className="text-xl font-bold">Try it in the free Chorono editor</p>
        <p className="mt-3 leading-7 text-[var(--site-muted)]">Run the open-source editor on your computer. Edit the layers and keyframes yourself, or connect Claude Code or Codex through MCP. Agent access is managed separately by those providers.</p>
        <InstallEditorLink className="studio-action mt-5">Install the editor <span aria-hidden="true">→</span></InstallEditorLink>
      </aside>
    </div>
  </main>
}
