import { apiV1 } from '@/lib/chorono-api'
import { ANIMATION_LIBRARY_PATH, showcaseCollectionHref } from './routes'

type Cover = { src: string; alt: string }
export type CatalogCollection = {
  slug: string; name: string; title: string; description: string; cover: Cover
  upcoming: string; order: number; resource: boolean; count: number; indexable: boolean
}
type AnimationAsset = { id: string; size: number; url: string }
export type CatalogSample = {
  collection: string; slug: string; title: string; description: string; cover: Cover
  order: number; format: string; secondaryCollections: string[]; path: string
  kind: 'sample' | 'native' | 'skill' | 'study' | 'film' | 'storyboard' | 'video' | 'concept'
  family?: string; durationSeconds?: number
  media?: { json?: AnimationAsset; video?: AnimationAsset }; youtubeId?: string
}
export type CatalogPage = { items: CatalogSample[]; total: number; page: number; pageSize: number }

const prefix = 'animation-samples'
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const isSlug = (slug: string) => slug.length <= 100 && slugPattern.test(slug)

async function read<T>(path: string): Promise<T | null> {
  const response = await fetch(new URL(path, apiV1), { cache: 'no-store', redirect: 'error' })
  if (response.status === 404) return null
  if (!response.ok) throw new Error('Could not load the animation catalog.')
  const { data } = await response.json()
  if (!data) throw new Error('Unexpected animation catalog response.')
  return data as T
}

export async function getCatalogCollections(): Promise<CatalogCollection[]> {
  const result = await read<{ collections: CatalogCollection[] }>(prefix + '/collections')
  if (!result || !Array.isArray(result.collections)) throw new Error('Animation collection endpoint is unavailable.')
  return result.collections
}

export async function getCatalogPage(page: number, collection?: string, pageSize = 24): Promise<CatalogPage> {
  const terms = new URLSearchParams({ page: String(page), pageSize: String(pageSize) })
  if (collection) terms.set('collection', collection)
  const result = await read<CatalogPage>(prefix + '?' + terms)
  if (!result && collection) return { items: [], total: 0, page, pageSize }
  if (!result || !Array.isArray(result.items)) throw new Error('Animation list endpoint is unavailable.')
  return result
}

export async function getCatalogSample(collection: string, slug: string): Promise<CatalogSample | null> {
  if (!isSlug(collection) || !isSlug(slug)) return null
  return (await read<{ item: CatalogSample }>(prefix + '/' + collection + '/' + slug))?.item ?? null
}

export async function getStandaloneSample(slug: string): Promise<CatalogSample | null> {
  if (!isSlug(slug)) return null
  return (await read<{ item: CatalogSample }>(prefix + '/by-slug/' + slug))?.item ?? null
}

export function pageNumber(value: string | string[] | undefined) {
  if (value === undefined) return 1
  return typeof value === 'string' && /^[1-9]\d{0,3}$/.test(value) ? Number(value) : null
}
export const pageCount = (page: CatalogPage) => Math.max(1, Math.ceil(page.total / page.pageSize))
export const catalogHref = (path: string, page: number) => page === 1 ? path : path + '?page=' + page

/** Only public slots from the database enter the animation sitemap. */
export async function getCatalogSitemapPaths(preview = false): Promise<string[]> {
  const [collections, first] = await Promise.all([getCatalogCollections(), getCatalogPage(1, undefined, 100)])
  const records = [...first.items]
  for (let next = 2; next <= pageCount(first); next++) records.push(...(await getCatalogPage(next, undefined, 100)).items)
  return [
    ANIMATION_LIBRARY_PATH,
    ...collections.filter(group => preview || group.indexable).map(group => showcaseCollectionHref(group.slug)),
    ...records.filter(sample => preview || sample.kind !== 'concept').map(sample => sample.path),
  ]
}
