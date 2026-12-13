import { linkTo, pageNumber, term, type Query } from './hub-view'

export const assetKinds = {
  images: 'Images', models: '3D models', video: 'Video', audio: 'Audio',
  fonts: 'Fonts', scenes: 'Animations', other: 'Other',
}
export type AssetKind = keyof typeof assetKinds
export type Storage = { usedBytes: number; reservedBytes: number; availableBytes: number; limitBytes: number }

const number = new Intl.NumberFormat('en', { maximumFractionDigits: 2 })
export function storageSize(bytes: number) {
  const unit = bytes ? Math.min(5, Math.floor(Math.log10(bytes) / 3)) : 0
  return number.format(bytes / 1000 ** unit) + ' ' + ['B', 'KB', 'MB', 'GB', 'TB', 'PB'][unit]
}

export function quotaSummary({ usedBytes, limitBytes, reservedBytes, availableBytes }: Storage) {
  const used = limitBytes ? Math.min(100, usedBytes * 100 / limitBytes) : 0
  const reserved = limitBytes ? Math.min(100 - used, reservedBytes * 100 / limitBytes) : 0
  const blocked = availableBytes === 0
  const message = !limitBytes ? 'Cloud uploads disabled'
    : usedBytes > limitBytes ? storageSize(usedBytes - limitBytes) + ' over quota'
    : blocked ? 'Storage full' : storageSize(availableBytes) + ' available'
  return { used, reserved, blocked, message }
}

export const assetPageLimit = 399

export function assetQuery(input: Query) {
  const value = term(input.kind)
  const kind = Object.prototype.hasOwnProperty.call(assetKinds, value) ? value : ''
  const sort = ['size', 'name'].includes(term(input.sort)) ? term(input.sort) : ''
  const layout = input.layout === 'list' ? 'list' : ''
  const q = term(input.q)
  const projectId = term(input.projectId)
  const page = pageNumber(input.page, assetPageLimit)
  const filters = { q, kind, sort, layout, projectId, page: String(page) }
  const url = (overrides: Record<string, string>) => linkTo('/dashboard/assets', { ...filters, ...overrides })
  const error = q.split(/\s+/).length > 8 ? 'Try a search with up to eight words.'
    : projectId && !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(projectId) ? 'Invalid project filter.' : ''
  const resource = linkTo('search/assets', { kind, projectId, q, sort: sort || 'created', page: String(page), limit: '25' })
  return { ...filters, page, resource, url, error }
}
