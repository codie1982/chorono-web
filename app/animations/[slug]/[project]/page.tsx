import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SkillExampleDetail } from '@/components/agent-skills/SkillCatalog'
import skillStyles from '@/components/agent-skills/skill-catalog.module.css'
import { AddExampleToLibrary } from '@/components/animation-library/AddExampleToLibrary'
import { AnimationMedia } from '@/components/animation-library/AnimationMedia'
import { LibraryProject } from '@/components/animation-library/LibraryProject'
import { exampleEditorial } from '@/lib/animation-library/example-editorial'
import { skillCatalogMetadata } from '@/lib/agent-skills/seo'
import { findShowcaseProject } from '@/lib/animation-library/showcase'
import { getCatalogCollections, getCatalogSample, type CatalogSample } from '@/lib/animation-library/public-catalog'
import { LibraryBreadcrumb, LibrarySchema } from '@/components/animation-library/LibraryShowcase'
import Image from 'next/image'
import Link from 'next/link'
import { pageMetadata } from '@/lib/site'
import { contentPublicationMetadata } from '@/lib/site-index/publication'

type Props = { params: { slug: string; project: string }; searchParams: { format?: string | string[] } }

async function load(params: Props['params']) {
  const sample = await getCatalogSample(params.slug, params.project)
  if (!sample || sample.kind === 'native') notFound()
  const legacy = sample.kind === 'sample' ? undefined : findShowcaseProject(params.slug, params.project)
  return { sample, legacy }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { sample, legacy } = await load(params)
  const titleChanged = sample.title !== legacy?.title
  const descriptionChanged = sample.description !== legacy?.description
  if (legacy?.kind === 'skill' && !titleChanged && !descriptionChanged && sample.cover.src === legacy.cover.src && sample.cover.alt === legacy.cover.alt)
    return skillCatalogMetadata(legacy.example)
  const editorial = legacy?.kind === 'film' || legacy?.kind === 'skill' ? exampleEditorial[sample.slug] : undefined
  return {
    ...pageMetadata(titleChanged ? sample.title : editorial?.topic ?? sample.title,
      descriptionChanged ? sample.description : editorial?.description ?? sample.description, sample.path, {
      image: sample.cover.src, imageAlt: sample.cover.alt,
      ...(sample.kind === 'film' && { imageWidth: 1280, imageHeight: 720 }),
    }),
    ...contentPublicationMetadata(sample.path, sample.kind !== 'concept'),
  }
}

async function SampleDetail({ sample }: { sample: CatalogSample }) {
  const group = (await getCatalogCollections()).find(item => item.slug === sample.collection)
  const groupPath = '/animations/' + sample.collection
  const crumbs = [
    { label: 'Chorono', path: '/' },
    { label: 'Animation library', path: '/animations' },
    { label: group?.name ?? sample.collection, path: groupPath },
    { label: sample.title, path: sample.path },
  ]
  return <main className="al-gallery al-project">
    <LibrarySchema items={crumbs} />
    <LibraryBreadcrumb items={crumbs} />
    <header className="al-gallery-lead"><p className="cd-eyebrow">{sample.format}</p><h1>{sample.title}</h1><p>{sample.description}</p></header>
    <AnimationMedia sample={sample} />
    {!sample.media?.video && !sample.youtubeId && <figure className="al-study-figure">
      <Image src={sample.cover.src} unoptimized={sample.cover.src.startsWith('https://')} alt={sample.cover.alt}
        width={1536} height={1024} sizes="(max-width: 760px) 92vw, 750px" />
    </figure>}
    <AddExampleToLibrary example={{ collection: sample.collection, slug: sample.slug }} />
    <nav className="al-project-links" aria-label="Explore more examples"><Link href={groupPath}>Browse {group?.name ?? 'collection'}</Link></nav>
  </main>
}

export default async function AnimationProjectPage({ params, searchParams }: Props) {
  const { sample, legacy } = await load(params)
  if (!legacy || legacy.kind === 'native') return <SampleDetail sample={sample} />
  const lead = {
    title: sample.title !== legacy.title ? sample.title : undefined,
    description: sample.description !== legacy.description ? sample.description : undefined,
    format: sample.format,
  }
  const publishedMedia = <AnimationMedia sample={sample} />
  const libraryExample = { collection: sample.collection, slug: sample.slug }
  if (legacy.kind === 'skill') return <main className={skillStyles.publicMain}>
    <SkillExampleDetail example={legacy.example} lead={lead} publishedMedia={publishedMedia} libraryExample={libraryExample}
      initialFormat={searchParams.format === 'portrait' ? 'portrait' : 'landscape'} />
  </main>
  return <LibraryProject project={{ ...legacy, title: sample.title, description: sample.description, cover: sample.cover }} lead={lead}
    publishedMedia={publishedMedia} libraryExample={libraryExample} />
}
