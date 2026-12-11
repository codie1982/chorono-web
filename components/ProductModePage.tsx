import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { productModePages, productModePaths, type ProductModePageData } from '@/lib/product-mode-pages'
import { pageMetadata, SITE_URL } from '@/lib/site'
import { renderPath } from '@/lib/render-guides'
import { ProductModeNavigation } from './ProductModeNavigation'
import { InstallEditorLink } from './community/Community'

export function productModeMetadata(mode: ProductModePageData) {
  const dimensions = 'width' in mode.image ? { imageWidth: mode.image.width, imageHeight: mode.image.height } : {}
  return {
    ...pageMetadata(`${mode.seoTitle} | Chorono`, mode.description, mode.path, { image: mode.image.src, imageAlt: mode.image.alt, ...dimensions }),
  }
}

const bodyLink = 'inline-flex min-h-[44px] items-center gap-2 font-semibold text-[var(--site-accent)] underline-offset-4 hover:underline'

type ProductCover = { src: string; alt: string; caption: string; unoptimized?: boolean }

/** Renders a product roadmap with its published navigation and optional demos after the lead. */
export function ProductModePage({ mode, cover = mode.image, children }: { mode: ProductModePageData; cover?: ProductCover; children?: ReactNode }) {
  const examples = [
    mode.example,
    mode.collection,
    ...(mode.path === productModePaths.render ? [{ href: renderPath, label: 'Explore architectural visualization and 3D walkthroughs' }] : []),
    { href: '/docs/export/images', label: 'Export frames from the 2D editor' },
    { href: '/product-modes', label: 'Check product availability' },
  ]
  const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Chorono', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: mode.label, item: new URL(mode.path, SITE_URL).href },
  ] }
  return <main className="studio-page studio-mode-page">
    <div className="studio-product-wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb).replace(/</g, '\\u003c') }} />
      <nav className="text-sm text-[var(--site-muted)]" aria-label="Breadcrumb"><ol className="flex flex-wrap gap-2">
        <li><Link href="/">Chorono</Link></li><li aria-hidden="true">/</li><li aria-current="page">{mode.label}</li>
      </ol></nav>
      <header className="studio-product-hero">
        <div>
          <p className="studio-product-kicker">{'status' in mode ? mode.status : 'In development'}</p>
          <h1 className="studio-product-title">{mode.title}</h1>
          <p className="studio-product-summary">{mode.overview}</p>
          <InstallEditorLink className="studio-action mt-6" placement={`product-hero-${mode.path.slice(1)}`}>
            Install the free studio <ArrowUpRight size={17} aria-hidden="true" />
          </InstallEditorLink>
        </div>
        <figure className="studio-product-cover">
          <div className="studio-product-media"><Image src={cover.src} alt={cover.alt} fill priority unoptimized={cover.unoptimized} sizes="(max-width: 800px) 93vw, (max-width: 1440px) 52vw, 720px" /></div>
          <figcaption>{cover.caption}</figcaption>
        </figure>
      </header>
      <ProductModeNavigation path={mode.path} />
      {children}
      <article className="guide studio-product-guide mt-12">
        {mode.sections.map(section => <section className="studio-product-band" key={section.title}><h2>{section.title}</h2><div><p>{section.text}</p></div></section>)}
        <section className="studio-product-band"><h2>Examples and guides</h2>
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
