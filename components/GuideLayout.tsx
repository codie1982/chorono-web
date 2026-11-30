import Image from 'next/image'
import Link from 'next/link'
import { DOCS_LINKS_UPDATED, GUIDE_AUTHOR, SITE_PAGES, type GuidePath } from '@/lib/site'
import StructuredData from './StructuredData'

/** Renders the shared guide content and the install page's split product lead. */
export default function GuideLayout({ path, children }: { path: GuidePath; children: React.ReactNode }) {
  const page = SITE_PAGES[path]
  const setup = path === '/getting-started'
  return (
    <main className={setup ? 'editorial-page studio-page' : 'editorial-page'}>
      <StructuredData path={path} />

      <article className={setup ? 'guide studio-product-wrap' : 'guide mx-auto max-w-5xl px-6 py-14 md:py-20'}>
        <nav aria-label="Breadcrumb" className={setup ? 'text-sm text-[var(--site-muted)]' : 'mb-6 text-sm text-[var(--site-muted)]'}>
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link href="/">Chorono</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">{page.breadcrumb}</li>
          </ol>
        </nav>
        <header className={setup ? 'studio-product-hero' : 'editorial-hero editorial-feature editorial-split'}>
          <div>
            <h1 className={setup ? 'studio-product-title' : 'editorial-title'}>{page.headline}</h1>
            <p className="editorial-byline mt-4 text-sm">By <Link href="/#team" rel="author">{GUIDE_AUTHOR.name}</Link></p>
            {path === '/agent-skills' && <p className="editorial-byline text-sm">Updated <time dateTime={DOCS_LINKS_UPDATED}>November 10, 2026</time></p>}
            <p className={setup ? 'studio-product-summary' : 'editorial-summary mt-5 text-lg leading-8'}>{page.intro}</p>
          </div>
          {setup ? (
            <div className="studio-product-cover studio-product-media">
              <Image src="/docs/screenshots/first-animation-editor.jpg" alt="First animation project open in the Chorono editor with the layer list, canvas and timeline visible" fill priority sizes="(max-width: 800px) 93vw, (max-width: 1440px) 52vw, 720px" />
            </div>
          ) : <img src={page.image} alt={page.imageAlt} width={1200} height={675} className="editorial-cover" />}
        </header>
        <div className={setup ? 'studio-product-guide mt-12' : 'mt-12 max-w-3xl space-y-10'}>{children}</div>
      </article>

    </main>
  )
}
