import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { productModePages, productModePaths, type ProductModePageData } from '@/lib/product-mode-pages'
import { pageMetadata, SITE_URL } from '@/lib/site'
import { renderPath } from '@/lib/render-guides'

export function productModeMetadata(mode: ProductModePageData) {
  return {
    ...pageMetadata(`${mode.seoTitle} | Chorono`, mode.description, mode.path, { image: mode.image.src, imageAlt: mode.image.alt }),
  }
}

const bodyLink = 'inline-flex min-h-[44px] items-center gap-2 font-semibold text-[var(--site-accent)] underline-offset-4 hover:underline'

/** Renders a product roadmap with its published navigation and optional demos after the lead. */
export function ProductModePage({ mode, children }: { mode: ProductModePageData; children?: ReactNode }) {
  const studio = mode.path === productModePaths.game || mode.path === productModePaths.render
  const examples = [
    mode.collection,
    ...(mode.path === productModePaths.render ? [{ href: renderPath, label: 'Explore architectural visualization and 3D walkthroughs' }] : []),
    { href: '/docs/export/images', label: 'Export frames from the 2D editor' },
    { href: '/product-modes', label: 'Check product availability' },
  ]
  const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Chorono', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: mode.label, item: new URL(mode.path, SITE_URL).href },
  ] }
  return <main className={studio ? 'studio-page' : undefined}>
    <div className={studio ? 'studio-product-wrap' : 'mx-auto max-w-6xl px-6 pb-20 pt-9 text-[var(--site-ink)] md:pt-14'}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb).replace(/</g, '\\u003c') }} />
      <nav className={studio ? 'text-sm text-[var(--site-muted)]' : 'mb-8 text-sm text-[var(--site-muted)]'} aria-label="Breadcrumb"><ol className="flex flex-wrap gap-2">
        <li><Link href="/">Chorono</Link></li><li aria-hidden="true">/</li><li aria-current="page">{mode.label}</li>
      </ol></nav>
      <header className={studio ? 'studio-product-hero' : 'mode-page-hero grid items-center gap-8 rounded-lg p-5 md:grid-cols-2 md:gap-12 md:p-9'}>
        <div>
          <p className={studio ? 'studio-product-kicker' : 'mb-4 inline-flex rounded-md border border-[#715645] bg-[#2a211b] px-3 py-1 text-sm font-semibold text-[#ffd3b4]'}>In development</p>
          <h1 className={studio ? 'studio-product-title' : 'editorial-title'}>{mode.title}</h1>
          <p className={studio ? 'studio-product-summary' : 'mt-5 text-lg leading-8 text-[var(--site-shell-muted)]'}>{mode.overview}</p>
          <Link href={mode.example.href} className="mt-6 inline-flex min-h-[44px] items-center gap-3 rounded-lg bg-[#ff9c61] px-5 py-3 text-sm font-semibold text-[#111411] hover:bg-[#ffb387]">{mode.example.label} <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
        <figure className={studio ? 'studio-product-cover' : 'editorial-card overflow-hidden'}>
          <div className={studio ? 'studio-product-media' : 'relative aspect-[4/3] bg-[var(--site-dark)]'}><Image src={mode.image.src} alt={mode.image.alt} fill priority sizes={studio ? '(max-width: 800px) 93vw, (max-width: 1440px) 52vw, 720px' : '(max-width: 768px) 90vw, 48vw'} className="object-contain" /></div>
          <figcaption className="px-4 py-3 text-sm text-[var(--site-muted)]">{mode.image.caption}</figcaption>
        </figure>
      </header>
      {children}
      <article className={studio ? 'guide studio-product-guide mt-12' : 'guide mt-12 max-w-3xl space-y-10'}>
        {mode.sections.map(section => <section className={studio ? 'studio-product-band' : undefined} key={section.title}><h2>{section.title}</h2><div><p>{section.text}</p></div></section>)}
        <section className={studio ? 'studio-product-band' : undefined}><h2>Examples and guides</h2>
          <div>
            <ul className="grid gap-2 sm:grid-cols-2">
              {examples.map(link => <li key={link.href}>
                <Link className={bodyLink} href={link.href}>{link.label} <ArrowUpRight size={16} aria-hidden="true" /></Link>
              </li>)}
            </ul>
          </div>
        </section>
      </article>
      <nav className="mt-10 flex flex-wrap gap-x-5 border-t border-[var(--site-line)] pt-4 text-sm" aria-label="Chorono product modes">
        <Link className={bodyLink} href="/#product-modes">All product modes</Link>
        <Link className={bodyLink} href={productModePaths.motion}>2D Motion Graphics</Link>
        {Object.values(productModePages).map(item => <Link className={bodyLink} key={item.path} href={item.path} aria-current={item.path === mode.path ? 'page' : undefined}>{item.label}</Link>)}
      </nav>
    </div>
  </main>
}
