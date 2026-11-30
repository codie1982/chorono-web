import Link from 'next/link'
import { notFound } from 'next/navigation'
import { GuideLink, PreviewLink } from '@/components/render-research/RenderResearch'
import styles from '@/components/render-research/render-research.module.css'
import { architecturalRenderGuides, renderCover, renderEngineGuide, renderEngineSectionId, renderGuidePath, renderGuides, renderPath, renderWorkspaceCover } from '@/lib/render-guides'
import { productModePaths } from '@/lib/product-mode-pages'
import { GUIDE_AUTHOR, pageMetadata, SITE_URL } from '@/lib/site'
import { contentPublicationMetadata } from '@/lib/site-index/publication'

type Props = { params: { slug: string } }

export const dynamicParams = false

export function generateStaticParams() {
  return renderGuides.map(guide => ({ slug: guide.slug }))
}

export function generateMetadata({ params }: Props) {
  const guide = renderGuides.find(item => item.slug === params.slug)
  if (!guide) notFound()
  const path = renderGuidePath(guide)
  const cover = guide.slug === renderEngineGuide.slug ? renderWorkspaceCover : renderCover
  return {
    ...pageMetadata(guide.title + ' | Chorono Render', guide.description, path, cover),
    ...contentPublicationMetadata(path),
  }
}

export default function RenderGuidePage({ params }: Props) {
  const guide = renderGuides.find(item => item.slug === params.slug)
  if (!guide) notFound()
  const engineGuide = guide.slug === renderEngineGuide.slug
  const cover = engineGuide ? renderWorkspaceCover : renderCover
  const engineHref = productModePaths.render + '#' + renderEngineSectionId
  const related = architecturalRenderGuides.filter(other => other.slug !== guide.slug)
  const url = new URL(renderGuidePath(guide), SITE_URL).href
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.description,
    author: { '@type': 'Organization', ...GUIDE_AUTHOR },
    mainEntityOfPage: url,
    image: new URL(cover.image, SITE_URL).href,
    inLanguage: 'en',
  }

  return <main className={`${styles.page} studio-page`}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
    <div className="studio-product-wrap">
      <nav className={styles.breadcrumb} aria-label="Breadcrumb"><ol>
        <li><Link href={productModePaths.render}>Chorono Render</Link></li>
        {!engineGuide && <li><Link href={renderPath}>Architecture</Link></li>}
        <li aria-current="page">{guide.title}</li>
      </ol></nav>
      <article className={styles.article}>
        <header>
          <h1 className="studio-product-title">{guide.title}</h1>
          <p className={styles.lead}>{guide.intro}</p>
          <p className={styles.author}>By {GUIDE_AUTHOR.name}</p>
          {engineGuide ? <GuideLink topic={guide.slug} href={engineHref}>See the render engines</GuideLink> : <PreviewLink topic={guide.slug} />}
        </header>
        {engineGuide && <img className="studio-product-cover mt-7 w-full" src={cover.image} alt={cover.imageAlt} width={cover.imageWidth} height={cover.imageHeight} />}
        {guide.sections.map(section => <section key={section.heading}>
          <h2>{section.heading}</h2>
          {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          {'checklist' in section && <ul>{section.checklist.map(item => <li key={item}>{item}</li>)}</ul>}
        </section>)}
        {engineGuide ? <section className={styles.articleCta}>
          <h2>See the render settings in the workspace</h2>
          <p>Chorono Render shows renderer, shading and output settings separately. The workspace images show where those choices sit before you queue a frame.</p>
          <GuideLink topic={guide.slug} href={engineHref}>View the Chorono Render workspace</GuideLink>
        </section> : <section className={styles.articleCta}>
          <h2>Try it with the courtyard pavilion</h2>
          <p>Switch between named stops in the rendered preview and share the workflow you would use on your own project.</p>
          <PreviewLink topic={guide.slug} />
        </section>}
        <section className={styles.references}>
          <h2>References</h2>
          <ul>{guide.sources.map(source => <li key={source.url}><a href={source.url}>{source.label}</a></li>)}</ul>
        </section>
        <nav aria-label="Related rendering guides" className={styles.references}>
          <h2>Related guides</h2>
          <ul>{related.map(other => <li key={other.slug}>
            <GuideLink href={renderGuidePath(other)} topic={other.slug}>{other.title}</GuideLink>
          </li>)}</ul>
        </nav>
      </article>
    </div>
  </main>
}
