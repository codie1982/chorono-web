import Image from 'next/image'
import Link from 'next/link'
import AnimationExample from './AnimationExample'
import { ProductModeNavigation } from './ProductModeNavigation'
import { InstallEditorLink } from '@/components/community/Community'
import { ANIMATION_EXAMPLES, USE_CASE_PUBLISHED } from '@/lib/animation-example'
import { USE_CASES, USE_CASE_CONTENT_UPDATED, useCaseStructuredData, type UseCasePath } from '@/lib/use-cases'
import { GUIDE_AUTHOR, REPOSITORY_URL } from '@/lib/site'
import { productModePaths } from '@/lib/product-mode-pages'

/** Shows an editable animation alongside its published workflow and section navigation. */
export default function UseCaseLayout({ path, children, heroDemoLink, exampleContent, cover }: {
  path: UseCasePath
  children: React.ReactNode
  heroDemoLink?: boolean
  exampleContent?: React.ReactNode
  cover?: { src: string; alt: string }
}) {
  const page = USE_CASES[path]
  const example = ANIMATION_EXAMPLES[page.exampleId]
  const artwork = cover ?? { src: `/examples/${page.exampleId}.png`, alt: example.alt }
  const updated = USE_CASE_CONTENT_UPDATED[path]
  const updatedLabel = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(updated))
  const isProductPage = path === productModePaths.motion
  return <main className={isProductPage ? 'editorial-page studio-page studio-use-case studio-mode-page' : 'editorial-page studio-page studio-use-case'}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(useCaseStructuredData(path)).replace(/</g, '\\u003c') }} />
    <div className="studio-product-wrap">
      <nav aria-label="Breadcrumb" className="text-sm leading-6 text-[var(--site-muted)]"><ol className="flex flex-wrap gap-2"><li><Link href="/">Chorono</Link></li><li aria-hidden="true">/</li><li aria-current="page">{page.label}</li></ol></nav>
      <header className="studio-product-hero">
        <div>
          <p className="studio-product-kicker">Free and open source · <a href={`${REPOSITORY_URL}/blob/main/LICENSE`} className="underline underline-offset-4">MIT license</a></p>
          <h1 className="studio-product-title">{page.headline}</h1>
          <p className="mt-5 text-sm leading-6 text-[var(--site-muted)]">By <Link href="/#team" rel="author" className="text-[var(--site-accent)] underline underline-offset-4">{GUIDE_AUTHOR.name}</Link> · Published <time dateTime={USE_CASE_PUBLISHED}>November 5, 2026</time> · Updated <time dateTime={updated}>{updatedLabel}</time></p>
          <p className="studio-product-summary">{page.intro}</p>
          <p className="mt-4 max-w-[55ch] text-sm leading-7 text-[var(--site-muted)]">The local Chorono editor is free to download, run and modify under the MIT license. Access to Claude Code or Codex is managed separately by those providers.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {heroDemoLink
              ? <Link href="#example" className="studio-action">Explore the editable demo</Link>
              : <InstallEditorLink className="studio-action">Install the free editor</InstallEditorLink>}
            {heroDemoLink
              ? <InstallEditorLink className="studio-action studio-action-secondary">Install the free editor</InstallEditorLink>
              : <a href={REPOSITORY_URL} className="studio-action studio-action-secondary">View source on GitHub <span aria-hidden="true" className="ml-2">↗</span></a>}
          </div>
        </div>
        <div className="studio-product-cover studio-product-media">
          <Image src={artwork.src} alt={artwork.alt} fill priority sizes="(max-width: 800px) 93vw, (max-width: 1440px) 52vw, 720px" />
        </div>
      </header>
      {isProductPage && <ProductModeNavigation path={path} />}
      <nav aria-label="Animation topics" className="studio-topic-links studio-product-band">{Object.entries(USE_CASES).map(([href, item]) => <Link key={href} href={href} aria-current={href === path ? 'page' : undefined}>{item.label}</Link>)}</nav>
      <div className="studio-guide-reading mt-8">
        {'sectionIds' in page && <nav aria-label="On this page" className="studio-guide-index"><p className="mb-3 text-sm font-semibold text-[var(--site-ink)]">On this page</p><ol className="grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-1">{page.sectionIds.map((id, index) => <li key={id}><Link href={`#${id}`} className="inline-flex min-h-[44px] items-center py-2 text-sm leading-6 text-[var(--site-accent)] underline decoration-[#d9a08b] underline-offset-4 hover:decoration-current">{page.sections[index]}</Link></li>)}</ol></nav>}
        <article className="guide studio-guide-prose">
          <section id="example" className="scroll-mt-6">
            <h2>{page.sections[0]}</h2>
            {exampleContent ?? <>
              <p>{example.description} Preview the animation here, or select a marked moment to examine the design.</p>
              <AnimationExample exampleId={page.exampleId} />
              <p className="!text-sm">Project notes: 1200 × 675 · 30 fps · {example.layers} named layers · {example.tracks} animation tracks. Authored through Chorono MCP with AI assistance; representative frames and the actual exports were checked on November 5, 2026. Scene validation and runtime export returned no warnings. These projects use Arial and native shapes, with no external media files.</p>
            </>}
          </section>
          {children}
        </article>
      </div>
      <nav aria-label="Continue learning" className="mt-12 max-w-3xl border-t border-[var(--site-line)] pt-7"><p className="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--site-accent)]">Continue with a working project</p><div className="grid gap-3 sm:grid-cols-2">{Object.entries(USE_CASES).filter(([href]) => href !== path).map(([href, item]) => <Link key={href} href={href} className="editorial-card p-5 font-semibold leading-7">{item.label} <span aria-hidden="true">→</span></Link>)}</div></nav>
    </div>
  </main>
}

export function TimingTable({ caption, rows }: { caption: string; rows: [string, string, string][] }) {
  return <div className="studio-guide-table"><table className="w-full text-left text-sm leading-6"><caption className="p-4 text-left font-semibold">{caption}</caption><thead><tr><th scope="col" className="px-4 py-3">Time</th><th scope="col" className="px-4 py-3">What happens</th><th scope="col" className="px-4 py-3">What to inspect</th></tr></thead><tbody>{rows.map(([time, action, check]) => <tr key={time} className="align-top"><th scope="row" className="whitespace-nowrap px-4 py-3 font-medium">{time}</th><td className="px-4 py-3">{action}</td><td className="px-4 py-3">{check}</td></tr>)}</tbody></table></div>
}
