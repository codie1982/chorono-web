import { filename, parentFolder, folderName, type HubAsset, type HubFolder, type HubProjectDetail, type HubProjectList, type HubLibrary } from './hub'

export type Query = Record<string, string | string[] | undefined>
export const term = (value: Query[string]) => typeof value === 'string' ? value.trim().slice(0, 120) : ''

export function linkTo(path: string, values: Record<string, string | undefined>) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(values)) if (value) params.set(key, value)
  return path + (params.size ? '?' + params : '')
}

export function pageNumber(value: Query[string], max = 9999) {
  const number = Number(term(value))
  return Number.isInteger(number) && number > 0 && number <= max ? number : 1
}

export const dateLabel = (date: string) => new Date(date).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
export const folderLabel = (folder: HubFolder) => folder.system ? folderName(folder.path) : filename(folder.path)

export function snapshot(data: HubProjectList | HubProjectDetail | HubLibrary) {
  if ('revision' in data) return data.id + '/' + data.revision
  return JSON.stringify([data.more, 'total' in data && data.total, 'newestId' in data && data.newestId,
    data.items.map(item => 'revision' in item ? [item.id, item.revision] : [item.collection, item.slug, item.variant, item.projectId])])
}

export function fileKind(path: string) {
  const suffix = filename(path).split('.').slice(1).pop()?.toLowerCase() ?? ''
  const category = [
    ['Image', 'png jpg jpeg gif webp svg avif bmp tif tiff heic choronoimage'],
    ['3D model', 'glb gltf fbx obj stl usd usdz blend dae'],
    ['Audio', 'mp3 wav aac flac m4a ogg'],
    ['Video', 'mp4 mov webm avi mkv'],
    ['Font', 'ttf otf woff woff2'],
    ['Material', 'mat mtl hdr exr'],
    ['Animation', 'chorono lottie'],
  ].find(([, types]) => types.split(' ').includes(suffix))
  const type = /\.choronoimage\.json$/i.test(path) ? 'Image' : path.endsWith('.chorono.json') ? 'Animation' : category?.[0] ?? 'File'
  return { type, extension: suffix.toUpperCase() }
}

export function folderIndex(folders: HubFolder[], assets: HubAsset[] = []) {
  const children = new Map<string, HubFolder[]>()
  const byPath = new Map(folders.map(item => [item.path, item]))
  const counts = new Map<string, number>()
  for (const folder of folders) {
    const parent = parentFolder(folder.path)
    if (!children.has(parent)) children.set(parent, [])
    children.get(parent)!.push(folder)
  }
  for (const file of assets) {
    for (let path = parentFolder(file.path); path; path = parentFolder(path)) counts.set(path, (counts.get(path) ?? 0) + 1)
  }
  function displayPath(path: string) {
    return path.split('/').map((part, i, parts) => {
      const folder = byPath.get(parts.slice(0, i + 1).join('/'))
      return folder ? folderLabel(folder) : part
    }).join(' / ')
  }
  return { children, byPath, counts, displayPath }
}

export function browse(project: HubProjectDetail, active: string, q: string, sort: string, all: boolean) {
  const index = folderIndex(project.folders, project.assets)
  const matches = (path: string) => (!active || path.startsWith(active + '/')) && path.toLowerCase().includes(q.toLowerCase())
  const folders = q ? project.folders.filter(item => matches(item.path)) : index.children.get(active) ?? []
  const recent = !active && !q && !all
  const matchesInScope = project.assets.filter(item => active && !all && !q ? parentFolder(item.path) === active : matches(item.path))
  const files = recent ? matchesInScope.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 8) : matchesInScope
  files.sort((a, b) => {
    const byName = filename(a.path).localeCompare(filename(b.path), 'en', { numeric: true })
    if (sort === 'name') return byName
    return (sort === 'size' ? b.size - a.size : Date.parse(b.createdAt) - Date.parse(a.createdAt)) || byName
  })
  return { ...index, folders, files, recent }
}
