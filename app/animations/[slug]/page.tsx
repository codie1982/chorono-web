import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AnimationMedia } from '@/components/animation-library/AnimationMedia'
import { AnimationDetail } from '@/components/animation-library/AnimationDetail'
import { animationEntries, findAnimation } from '@/lib/animation-library/catalog'
import { loadAnimation } from '@/lib/animation-library/loader'
import { LibraryCollection } from '@/components/animation-library/LibraryShowcase'
import { catalogHref, getCatalogCollections, getCatalogPage, getStandaloneSample, pageCount, pageNumber } from '@/lib/animation-library/public-catalog'
import { showcaseCollectionHref } from '@/lib/animation-library/routes'
import { pageMetadata } from '@/lib/site'
import { contentPublicationMetadata } from '@/lib/site-index/publication'

type Props = { params: { slug: string }; searchParams: { page?: string | string[] } }

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const sample = findAnimation(params.slug) ? await getStandaloneSample(params.slug) : null
  if (sample) {
    const staticEntry = findAnimation(params.slug)
    const title = staticEntry?.title === sample.title ? staticEntry.searchTitle ?? sample.title : sample.title
    return { ...pageMetadata(title, sample.description, sample.path, { image: sample.cover.src, imageAlt: sample.cover.alt }), ...contentPublicationMetadata(sample.path) }
  }
  const collection = (await getCatalogCollections()).find(item => item.slug === params.slug)
  const page = pageNumber(searchParams.page)
  if (!collection || !page) notFound()
  const path = catalogHref(showcaseCollectionHref(collection.slug), page)
  const title = page > 1 ? `${collection.title} · Page ${page}` : collection.title
  return {
    ...pageMetadata(title, collection.description, path, { image: collection.cover.src, imageAlt: collection.cover.alt }),
    ...contentPublicationMetadata(path, collection.indexable),
  }
}

export default async function AnimationCollectionPage({ params, searchParams }: Props) {
  const sample = findAnimation(params.slug) ? await getStandaloneSample(params.slug) : null
  if (sample) {
    const [animation, related] = await Promise.all([
      loadAnimation(params.slug),
      Promise.all(animationEntries.filter(entry => entry.slug !== params.slug).map(entry => getStandaloneSample(entry.slug))),
    ])
    if (!animation) notFound()
    return <AnimationDetail libraryExample={{ collection: sample.collection, slug: sample.slug }} animation={{ ...animation, entry: { ...animation.entry, title: sample.title, description: sample.description } }}
      relatedSlugs={related.flatMap(item => item ? [item.slug] : [])} publishedMedia={<AnimationMedia sample={sample} />} />
  }
  const collections = await getCatalogCollections()
  const collection = collections.find(item => item.slug === params.slug)
  const page = pageNumber(searchParams.page)
  if (!collection || !page) notFound()
  const result = await getCatalogPage(page, collection.slug)
  if (page > pageCount(result)) notFound()
  return <LibraryCollection collection={collection} collections={collections} page={result} />
}
