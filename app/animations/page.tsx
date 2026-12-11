import { notFound } from 'next/navigation'
import { LibraryShowcase, libraryDescription, libraryTitle } from '@/components/animation-library/LibraryShowcase'
import { ANIMATION_LIBRARY_PATH } from '@/lib/animation-library/routes'
import { catalogHref, getCatalogCollections, getCatalogPage, getCatalogSample, pageCount, pageNumber } from '@/lib/animation-library/public-catalog'
import { pageMetadata } from '@/lib/site'
import { contentPublicationMetadata } from '@/lib/site-index/publication'

type Props = { searchParams: { page?: string | string[] } }

export function generateMetadata({ searchParams }: Props) {
  const page = pageNumber(searchParams.page)
  if (!page) notFound()
  const path = catalogHref(ANIMATION_LIBRARY_PATH, page)
  const title = page > 1 ? `${libraryTitle} · Page ${page}` : libraryTitle
  return { ...pageMetadata(`${title} | Chorono`, libraryDescription, path), ...contentPublicationMetadata(path) }
}

export default async function AnimationLibraryPage({ searchParams }: Props) {
  const page = pageNumber(searchParams.page)
  if (!page) notFound()
  const [collections, result, featured] = await Promise.all([
    getCatalogCollections(), getCatalogPage(page),
    page === 1 ? getCatalogSample('style-animations', 'small-wins') : null,
  ])
  if (page > pageCount(result)) notFound()
  return <LibraryShowcase collections={collections} page={result} featured={featured} />
}
