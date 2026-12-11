export const assetLimit = 4 * 1024 ** 2

export type Mode = '2d' | '3d' | 'game'

export const modeLabels: Record<Mode, string> = { '2d': '2D Motion', '3d': '3D Modeling', game: 'Game Mode' }

const folderLabels: Record<string, string> = {
  '2d': '2D Mode', '3d': '3D Mode', ai: 'AI', ui: 'UI', 'game-objects': 'GameObjects', 'game-flow': 'GameFlow',
}

export function filename(path: string) {
  return path.slice(path.lastIndexOf('/') + 1)
}

export function folderName(path: string) {
  const name = filename(path)
  return folderLabels[name] ?? name.charAt(0).toUpperCase() + name.slice(1)
}

export function parentFolder(path: string) {
  return path.slice(0, Math.max(0, path.lastIndexOf('/')))
}

export function fileSize(bytes: number) {
  if (bytes < 1024) return bytes + ' B'
  return bytes < 1024 ** 2 ? (bytes / 1024).toFixed(1) + ' KB' : (bytes / 1024 ** 2).toFixed(1) + ' MB'
}

export type HubProject = {
  id: string
  revision: number
  name: string
  description: string
  modes: Mode[]
  updatedAt: string
  createdAt: string
  favorite: boolean
  assetCount: number
  byteCount: number
}

export type HubFolder = { path: string; system: boolean; writable: boolean }
export type HubAsset = { id: string; path: string; size: number; imageType: string | null; createdAt: string }
export type HubProjectDetail = HubProject & { folders: HubFolder[]; assets: HubAsset[] }
export type HubProjectList = { items: HubProject[]; more: boolean }

export function projectHref(id: string, folder = '', asset = '') {
  const query = new URLSearchParams()
  if (folder) query.set('folder', folder)
  if (asset) query.set('asset', asset)
  return '/dashboard/projects/' + id + (query.size ? '?' + query.toString() : '')
}

export function assetHref(project: string, asset: string, preview = false) {
  return '/api/hub/projects/' + project + '/assets/' + asset + (preview ? '?preview=1' : '')
}
