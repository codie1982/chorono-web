import { expect, test } from 'vitest'
import { browse, fileKind, folderIndex, linkTo, snapshot } from './hub-view'
import { projectDisplay, projectModes, type HubProjectDetail } from './hub'

test('only saved scene types produce labels, independent of the project preview', () => {
  expect(projectModes).toEqual([['image', 'Image'], ['2d', '2D Motion'], ['3d', '3D Modeling']])
  expect(projectDisplay({ modes: ['3d', 'image', '2d'] }))
    .toEqual({ label: 'Image · 2D Motion · 3D Modeling', preview: 'image' })
  const reference = { coverId: 'photo', hasImage: true, modes: [] }
  expect(projectDisplay(reference)).toEqual({ label: 'Project', preview: undefined })
  expect(projectDisplay({ ...reference, modes: ['3d'] })).toEqual({ label: '3D Modeling', preview: '3d' })
  expect(projectDisplay({ modes: ['2d', '3d'] }).label).toBe('2D Motion · 3D Modeling')
  expect(projectDisplay({ modes: ['image'] }).label).toBe('Image')
  expect(fileKind('assets/raw/Layered.choronoimage.json').type).toBe('Image')
  expect(fileKind('assets/raw/Photo.choronoimage').type).toBe('Image')
})

const folders = ['assets', 'assets/3d', 'assets/3d/models', 'assets/3d/models/Araçlar', 'assets/raw', 'assets/raw/2d']
  .map((path, index) => ({ path, system: index !== 3 && index !== 5, writable: index > 0 }))
const assets = Array.from({ length: 10 }, (_, i) => ({
  path: i === 0 ? 'assets/raw/2d/source.chorono.json' : 'assets/3d/models/Araçlar/Model ' + i + '.glb',
  id: 'file-' + i, size: i + 1, imageType: null, createdAt: new Date(i * 10000).toISOString(),
}))
const project: HubProjectDetail = {
  id: 'test', revision: 1, modes: ['3d'], name: 'Test', description: '', assetCount: 10, byteCount: 55,
  createdAt: '', updatedAt: '', favorite: false, folders, assets,
}

test('folder counters include nested files once and distinguish user labels from system folders', () => {
  const index = folderIndex(folders, assets)
  expect(index.children.get('assets')).toHaveLength(2)
  expect(index.counts.get('assets')).toBe(10)
  expect(index.counts.get('assets/3d')).toBe(9)
  expect(index.displayPath('assets/raw/2d')).toBe('Assets / Raw / 2d')
  expect(index.displayPath('assets/3d/models/Araçlar')).toBe('Assets / 3D Mode / Models / Araçlar')
})

test('root shows the eight latest across folders and sorts within that selection', () => {
  const latest = browse(project, '', '', '', false)
  expect(latest.files).toHaveLength(8)
  expect(latest.files[0].id).toBe('file-9')
  expect(browse(project, '', '', 'name', false).files[0].id).toBe('file-2')
  expect(browse(project, '', '', 'size', true).files).toHaveLength(10)
  expect(assets[0].id).toBe('file-0')
})

test('folder scope, nested search and types follow the actual file path', () => {
  expect(browse(project, 'assets/3d', '', '', false).files).toHaveLength(0)
  expect(browse(project, 'assets/3d', '', '', true).files).toHaveLength(9)
  expect(browse(project, 'assets/3d', 'model 3', '', false).files).toEqual([assets[3]])
  expect(browse(project, 'assets/raw', 'model', '', false).files).toHaveLength(0)
  expect(fileKind(assets[0].path).type).toBe('Animation')
  expect(fileKind(assets[1].path).type).toBe('3D model')
  const href = linkTo('/dashboard', { folder: 'Araçlar & araçlar', page: '' })
  expect(new URL(href, 'https://example.test').searchParams.get('folder')).toBe('Araçlar & araçlar')
})

test('revision checks catch first project, folder changes and arrivals outside the filter', () => {
  const list = { items: [project], more: false, newestId: project.id }
  expect(snapshot(list)).not.toEqual(snapshot({ items: [], more: false }))
  expect(snapshot(list)).not.toEqual(snapshot({ ...list, newestId: 'new-project' }))
  expect(snapshot(project)).not.toEqual(snapshot({ ...project, revision: 2 }))
  expect(snapshot(list)).toEqual(snapshot({ ...list, items: [{ ...project, name: 'same revision' }] }))
})
