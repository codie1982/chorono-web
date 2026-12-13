// Direct requests and previews stay small even when a file uses multipart transfer.
export const assetLimit = 4 * 1024 ** 2
export const assetPartSize = 2 * 1024 ** 2
export const uploadLimit = 64 * 1024 ** 2
export const uploadLimitLabel = (uploadLimit / 1024 ** 2) + ' MiB'

export const projectModes = [
  ['image', 'Image'], ['2d', '2D Motion'], ['3d', '3D Modeling'],
] as const
export type Mode = typeof projectModes[number][0]

// Hub returns the saved scene types for project cards, details and search.
// A thumbnail is independent of the types and can belong to a reference file.
export function projectDisplay({ modes }: Pick<HubProject, 'modes'>) {
  const visible = projectModes.filter(([key]) => modes.includes(key))
  return { label: visible.map(([, label]) => label).join(' · ') || 'Project', preview: visible[0]?.[0] }
}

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
  if (bytes >= 1024 ** 3) return (bytes / 1024 ** 3).toFixed(1) + ' GiB'
  if (bytes < 1024) return bytes + ' B'
  return bytes < 1024 ** 2 ? (bytes / 1024).toFixed(1) + ' KiB' : (bytes / 1024 ** 2).toFixed(1) + ' MiB'
}

export type HubProject = {
  coverId?: string
  scene?: { width: number; height: number; frameRate: number; durationMs: number }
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
export type HubProjectDetail = HubProject & { folders: HubFolder[]; assets: HubAsset[]; storageLimit?: number; exampleAssetId?: string }
export type HubProjectList = { items: HubProject[]; more: boolean; total?: number; newestId?: string }
export type LibraryEntry = { collection: string; slug: string; variant: string; path?: string; title: string; projectId?: string; importable?: boolean }
export type HubLibrary = { items: LibraryEntry[]; more: boolean }

export function projectHref(id: string, folder = '', asset = '') {
  const query = new URLSearchParams()
  if (folder) query.set('folder', folder)
  if (asset) query.set('asset', asset)
  return '/dashboard/projects/' + id + (query.size ? '?' + query.toString() : '')
}

export function assetHref(project: string, asset: string, preview = false) {
  return '/api/hub/projects/' + project + '/assets/' + asset + (preview ? '?preview=1' : '')
}
