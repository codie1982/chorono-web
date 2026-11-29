import Link from 'next/link'
import { InstallEditorLink } from '@/components/community/Community'
import { ANIMATION_GUIDES, ANIMATION_GUIDE_DATE, animationGuideStructuredData, type AnimationGuidePath } from '@/lib/animation-guides'
import { GUIDE_AUTHOR } from '@/lib/site'

export default function AnimationGuideLayout({ path, children }: { path: AnimationGuidePath; children: React.ReactNode }) {
  const page = ANIMATION_GUIDES[path]
  return <main className="editorial-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(animationGuideStructuredData(path)).replace(/</g, '\\u003c') }} />
    <div className="mx-auto max-w-5xl px-6 py-10 md:py-14">
      <nav aria-label="Breadcrumb" className="mb-8 text-sm leading-6 text-[var(--site-muted)]"><ol className="flex flex-wrap gap-2"><li><Link href="/">Chorono</Link></li><li aria-hidden="true">/</li><li aria-current="page">{page.label}</li></ol></nav>
      <div className="editorial-heading max-w-3xl">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--site-accent)]">Animation fundamentals · A working project</p>
        <h1 className="editorial-title">{page.headline}</h1>
        <p className="mt-5 text-sm leading-6 text-[var(--site-muted)]">By <Link href="/#team" rel="author" className="text-[var(--site-accent)] underline underline-offset-4">{GUIDE_AUTHOR.name}</Link> · Published <time dateTime={ANIMATION_GUIDE_DATE}>November 6, 2026</time></p>
        <p className="mt-6 text-lg leading-8 text-[var(--site-muted)]">{page.intro}</p>
        <nav aria-label="Related animation fundamentals" className="mt-6 flex flex-wrap gap-3">{Object.entries(ANIMATION_GUIDES).map(([href, item]) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined} className={`inline-flex min-h-[44px] items-center rounded-full border px-4 text-sm ${path === href ? 'border-[#8F3D27] bg-[#8F3D27] text-white' : 'border-[var(--site-line)] bg-white text-[var(--site-accent)] hover:border-[#8F3D27]'}`}>{item.label}</Link>)}</nav>
      </div>
      <article className="guide mt-12 max-w-3xl space-y-12">{children}</article>
      <aside className="mt-12 max-w-3xl rounded-2xl border border-[var(--site-line)] bg-white p-6 sm:p-8">
        <p className="text-xl font-bold">Try it in the free Chorono editor</p>
        <p className="mt-3 leading-7 text-[var(--site-muted)]">Run the open-source editor on your computer. Edit the layers and keyframes yourself, or connect Claude Code or Codex through MCP. Agent access is managed separately by those providers.</p>
        <InstallEditorLink className="mt-5 inline-flex min-h-[44px] items-center rounded-lg bg-[#8F3D27] px-5 py-3 font-semibold text-white hover:bg-[#73301f]">Install the editor <span aria-hidden="true" className="ml-2">→</span></InstallEditorLink>
      </aside>
    </div>
  </main>
}
