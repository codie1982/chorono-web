import Link from 'next/link'
import { exampleEditorial } from '@/lib/animation-library/example-editorial'
import { showcaseProjects } from '@/lib/animation-library/showcase'
import { getCatalogSample } from '@/lib/animation-library/public-catalog'

export async function ExampleEditorial({ slug }: { slug: string }) {
  const content = exampleEditorial[slug]
  if (!content) return null
  const related = await Promise.all(content.related.map(relatedSlug => {
    const project = showcaseProjects.find(item => item.slug === relatedSlug)
    return project ? getCatalogSample(project.category, project.slug).catch(() => null) : null
  }))

  return <section className="al-editorial" aria-labelledby="animation-study-heading" data-animation-editorial="">
    <h2 id="animation-study-heading">{content.heading}</h2>
    {content.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    <nav aria-label="Related animation examples" className="al-project-links al-related-examples">
      {related.map(project => project && <Link key={project.slug} href={project.path}>
        {project.title} · {exampleEditorial[project.slug].topic}
      </Link>)}
    </nav>
  </section>
}
