import { projectModes, type Mode } from './hub'
import { assetKinds, assetPageLimit, type AssetKind } from './hub-storage'
import { linkTo, pageNumber, type Query } from './hub-view'

export type Scope = 'all' | 'projects' | 'assets'
export type Collection = Exclude<Scope, 'all'>
export type ProjectHit = {
  projectId: string; revision: number; name: string; modes: Mode[]; favorite: boolean
  createdAt: string; updatedAt: string; size: number; assetCount: number
}
export type AssetHit = Omit<ProjectHit, 'assetCount'> & {
  assetId: string; projectName: string; path: string; kind: AssetKind; extension: string
}
export type HitList<T> = { items: T[]; more: boolean; page: number; limit: number }

export const searchPath = '/dashboard/search'
export const searchSorts = { updated: 'Last updated', created: 'Date added', name: 'Name', size: 'Size' }
export const units = { B: 0, KB: 3, MB: 6, GB: 9 }
export const dateFilters = {
  createdFrom: 'Created from', createdTo: 'Created through', updatedFrom: 'Updated from', updatedTo: 'Updated through',
}
const shared = ['name', 'mode', 'favorite', 'projectId', 'minSize', 'maxSize', ...Object.keys(dateFilters)]
const assetOnly = ['kind', 'projectName', 'extension', 'path', 'assetId']
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-)[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i

const own = (options: object, key: string) => Object.prototype.hasOwnProperty.call(options, key)

export type SearchValues = Record<string, string> & {
  scope: Scope; q: string; sort: keyof typeof searchSorts; direction: 'asc' | 'desc'; unit: keyof typeof units
}

// The URL is a list of supported user filters, never an arbitrary backend query.
export function searchHref(values: Record<string, string>, changes: Record<string, string> = {}) {
  const next = { ...values, ...changes }
  const keys = ['scope', 'q', 'sort', 'direction', ...shared, 'page']
  if (next.scope === 'assets') keys.push(...assetOnly)
  if (next.minSize || next.maxSize) keys.push('unit')
  const filters = Object.fromEntries(keys.map(key => [key, next[key]]))
  if (filters.scope === 'all') delete filters.scope
  if (filters.page === '1' || next.scope === 'all') delete filters.page
  return linkTo(searchPath, filters)
}

// Convert decimal units as strings, so an inclusive range like 1.001 KB
// does not lose a byte to floating point rounding.
function toBytes(raw: string, unit: keyof typeof units) {
  if (!/^\d{1,16}([.]\d{1,9})?$/.test(raw)) return null
  const [whole, fraction = ''] = raw.split('.')
  const places = units[unit]
  if (/[1-9]/.test(fraction.slice(places))) return null
  const bytes = Number(whole + fraction.slice(0, places).padEnd(places, '0'))
  return Number.isSafeInteger(bytes) ? bytes : null
}

function day(value: string, end: boolean) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const iso = value + (end ? 'T23:59:59.999Z' : 'T00:00:00.000Z')
  const date = new Date(iso)
  return Number.isFinite(date.getTime()) && date.toISOString() === iso ? iso : null
}

export function searchQuery(input: Query) {
  const errors: string[] = []
  const read = (key: string) => {
    const raw = input[key]
    if (Array.isArray(raw)) { errors.push('Use only one value per filter.'); return '' }
    return raw?.trim() ?? ''
  }
  const scope: Scope = input.scope === 'assets' || input.scope === 'projects' ? input.scope : 'all'
  const sort = read('sort')
  const unit = read('unit')
  const values: SearchValues = {
    scope, q: read('q'), sort: own(searchSorts, sort) ? sort as SearchValues['sort'] : 'updated',
    direction: input.direction === 'asc' || input.direction === 'desc' ? input.direction : sort === 'name' ? 'asc' : 'desc',
    unit: own(units, unit) ? unit as keyof typeof units : 'MB',
  }
  const page = scope === 'all' ? 1 : pageNumber(input.page, assetPageLimit)
  const keys = scope === 'assets' ? [...shared, ...assetOnly] : shared
  for (const key of keys) values[key] = read(key)
  values.extension = (values.extension || '').replace(/^\./, '').toLowerCase()
  const active = keys.filter(key => values[key])
  const params: Record<string, string> = {}
  for (const key of ['q', 'name', 'projectName', 'path']) {
    const value = values[key]
    if (!value) continue
    if (value.length > (key === 'path' ? 768 : 120) || /\p{Cc}/u.test(value)) errors.push('Shorten the text and remove control characters.')
    params[key] = value
  }
  if (values.q.split(/\s+/).length > 8) errors.push('Use up to eight words in the search box.')
  for (const key of ['projectId', 'assetId']) {
    if (!values[key]) continue
    if (!uuid.test(values[key])) errors.push(key === 'projectId' ? 'Enter a valid project ID.' : 'Enter a valid asset ID.')
    params[key] = values[key].toLowerCase()
  }
  if (values.kind && !own(assetKinds, values.kind)) errors.push('Choose a valid file type.')
  if (values.mode && !projectModes.some(([mode]) => mode === values.mode)) errors.push('Choose a valid project mode.')
  if (values.favorite && !['true', 'false'].includes(values.favorite)) errors.push('Choose a valid favorite setting.')
  if (values.extension && !/^[a-z0-9_-]{1,32}$/.test(values.extension)) errors.push('Use an extension such as png or mp4.')
  for (const key of ['kind', 'mode', 'favorite', 'extension']) if (values[key]) params[key] = values[key]
  for (const key of Object.keys(dateFilters)) {
    if (!values[key]) continue
    const time = day(values[key], key.endsWith('To'))
    if (time) params[key] = time
    else errors.push('Enter a valid calendar date.')
  }
  if (params.createdFrom > params.createdTo || params.updatedFrom > params.updatedTo) {
    errors.push('The start date must be on or before the end date.')
  }
  if (unit && !own(units, unit)) errors.push('Choose a size unit.')
  for (const bound of ['min', 'max']) {
    const raw = values[bound + 'Size']
    if (!raw) continue
    const bytes = toBytes(raw, values.unit)
    if (bytes === null) errors.push('Use a positive size or zero, in whole bytes.')
    else params[bound + 'Bytes'] = String(bytes)
  }
  if (Number(params.minBytes) > Number(params.maxBytes)) errors.push('Minimum size cannot exceed maximum size.')

  function resource(collection: Collection) {
    return linkTo('search/' + collection, { ...params, sort: values.sort, direction: values.direction,
      page: String(page), limit: scope === 'all' ? '5' : '25' })
  }
  return { values, page, active, resource, error: [...new Set(errors)].join(' ') }
}
