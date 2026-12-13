import { expect, test } from 'vitest'
import { searchHref, searchQuery } from './hub-search'

const projectId = '675ea65f-c121-4a1c-bfa1-26e83da338b2'
const assetId = 'e9039b31-91b4-408a-be59-09eb0699c2fb'
const params = (url: string) => Object.fromEntries(new URL(url, 'https://example.test/').searchParams)

test('combined search only sends supported shared filters to the two account endpoints', () => {
  const query = searchQuery({ q: '  İkon & logo  ', favorite: 'false', mode: '2d', page: '20', kind: 'audio',
    userId: 'other', ownerId: 'other', limit: '500', query: 'match_all', sort: 'constructor' })
  expect(query.error).toBe('')
  for (const type of ['projects', 'assets'] as const) {
    const resource = query.resource(type)
    expect(resource.split('?')[0]).toBe('search/' + type)
    expect(params(resource)).toEqual({ q: 'İkon & logo', favorite: 'false', mode: '2d',
      page: '1', limit: '5', sort: 'updated', direction: 'desc' })
  }
})

test('asset search encodes paths, names, project and file IDs without losing literal punctuation', () => {
  const filters = { name: 'logo*final?.png', path: 'assets/İşler & görseller/#1', projectName: 'İstanbul',
    kind: 'images', projectId, assetId, sort: 'name' }
  const query = searchQuery({ ...filters, scope: 'assets', extension: '.PNG', assetId: assetId.toUpperCase() })
  expect(query.error).toBe('')
  expect(params(query.resource('assets'))).toEqual({ ...filters, extension: 'png', page: '1', limit: '25', direction: 'asc' })
})

test('scope changes keep shared filters and discard file-only filters and unknown fields', () => {
  const current = { scope: 'assets', projectId, assetId, path: 'raw', kind: 'audio', extension: 'mp3', q: 'mix',
    projectName: 'First', unit: 'KB', minSize: '0', userId: 'another' }
  expect(params(searchHref(current, { scope: 'projects' }))).toEqual({ scope: 'projects', projectId, q: 'mix', unit: 'KB', minSize: '0' })
  expect(params(searchHref(current, { scope: 'all', page: '5', minSize: '' }))).toEqual({ projectId, q: 'mix' })
})

test('sizes are precise in decimal units and date bounds include the whole UTC day', () => {
  const query = searchQuery({ scope: 'projects', minSize: '1.001', maxSize: '2.50', unit: 'KB',
    createdFrom: '2024-02-29', createdTo: '2024-02-29', updatedTo: '2025-03-01' })
  expect(query.error).toBe('')
  expect(params(query.resource('projects'))).toMatchObject({ minBytes: '1001', maxBytes: '2500',
    createdFrom: '2024-02-29T00:00:00.000Z', createdTo: '2024-02-29T23:59:59.999Z', updatedTo: '2025-03-01T23:59:59.999Z' })
})

test('invalid input is reported before searching', () => {
  for (const bad of [
    { q: 'one two three four five six seven eight nine' }, { q: ['one', 'two'] }, { q: 'ab\u0000cd' },
    { name: 'x'.repeat(121) }, { path: 'x'.repeat(769) }, { kind: '__proto__' }, { favorite: '1' },
    { extension: 'a.b' }, { projectId: 'other' }, { assetId: '123' }, { createdFrom: '2025-02-29' },
    { updatedFrom: '2026-11-01', updatedTo: '2026-10-30' }, { minSize: '3', maxSize: '2' }, { minSize: '-1' },
    { unit: 'B', minSize: '0.1' }, { unit: 'B', maxSize: '9007199254740992' }, { unit: 'binary' },
  ]) expect(searchQuery({ scope: 'assets', ...bad }).error).toBeTruthy()
})

test('single-scope pagination stays within the server search window', () => {
  const query = (page: string) => params(searchQuery({ scope: 'projects', page }).resource('projects'))
  expect(query('399')).toMatchObject({ page: '399', limit: '25' })
  for (const bad of ['400', '1.2', '0', '-1']) expect(query(bad).page).toBe('1')
})
