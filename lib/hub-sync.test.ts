import { describe, expect, test, vi } from 'vitest'
import { assetTarget, compareVersions, deletedBytes, deleteRequest, projectTarget, projectVersions } from './hub-sync'
import { DELETE, POST } from '@/app/api/hub/[...resource]/route'
import { accountRequest, hubDeleteBinding, lifecycleBinding } from './web-account'

vi.mock('server-only', () => ({}))
vi.mock('@/lib/animation-library/showcase', () => ({ findShowcaseProject: vi.fn() }))
vi.mock('@/lib/web-account', async importOriginal => ({
  ...await importOriginal<typeof import('./web-account')>(),
  accountRequest: vi.fn(async () => Response.json({ data: {} })),
}))

const project = { id: '9daefceb-1a26-49ed-aa76-9504632b50b7', name: 'First', revision: 4, assetCount: 1, byteCount: 100 }
const file = { id: 'a31664ce-1a26-49ed-aa76-9504632b50b7', path: 'assets/raw/first.txt', size: 100 }
const other = { id: 'dbece07d-b069-4bf8-91f1-6796cb5f7f8a', revision: 8 }

test('one revision per distinct project, without asset names or other metadata', () => {
  const repeated = { projectId: project.id, revision: 4, assetId: file.id }
  expect(projectVersions([repeated, other, repeated, project])).toEqual([{ id: project.id, revision: 4 }, other])
  expect(projectVersions([])).toEqual([])
})

test('only the missing or deleted open project causes a redirect', () => {
  const rows = [project, other]
  const unchanged = rows.map(({ id, revision }) => ({ id, revision, status: 'unchanged' }))
  expect(compareVersions(rows, { items: unchanged })).toEqual({ changed: false, removed: false })
  const edited = { items: [unchanged[0], { ...other, revision: 9, status: 'changed' }] }
  expect(compareVersions(rows, edited, other.id)).toEqual({ changed: true, removed: false })
  for (const status of ['deleted', 'missing']) {
    const data = { items: [unchanged[0], { ...other, status }] }
    expect(compareVersions(rows, data, project.id)).toEqual({ changed: true, removed: false })
    expect(compareVersions(rows, data, other.id)).toEqual({ changed: true, removed: true })
  }
  expect(() => compareVersions(rows, { items: unchanged.slice(1) })).toThrow()
  expect(() => compareVersions(rows, { items: unchanged.reverse() })).toThrow()
  expect(() => compareVersions([other], { items: [{ ...other, status: 'invalid' }] })).toThrow()
})

test('a deletion receipt must match the reviewed target and the next revision', () => {
  const target = assetTarget(project, file)
  const receipt = { projectId: project.id, assetId: file.id, deleted: 'asset', revision: 5, freedBytes: 100 }
  expect(deletedBytes(target, receipt)).toBe(100)
  expect(deletedBytes(projectTarget(project), receipt)).toBeNull()
  expect(deletedBytes(target, { ...receipt, revision: 4 })).toBeNull()
  expect(deletedBytes(target, { ...receipt, assetId: other.id })).toBeNull()
  expect(deletedBytes(target, { ...receipt, freedBytes: -1 })).toBeNull()
  expect(deletedBytes(target, null)).toBeNull()
  expect(deletedBytes(projectTarget(project), { projectId: project.id, deleted: 'project', revision: 5, freedBytes: 0 })).toBe(0)
})

describe('same-origin Hub proxy', () => {
  const origin = 'https://web.example.test'
  const cookie = 'chorono.web.sid=' + 'a'.repeat(43)
  const resource = 'projects/' + project.id
  const asset = resource + '/assets/' + file.id
  const payload = { revision: project.revision, confirmId: file.id }
  const send = (path: string, input: unknown, headers = {}, method = 'DELETE') => {
    const request = new Request(origin + '/api/hub/' + path, {
      method, body: JSON.stringify(input),
      headers: { origin, cookie, 'content-type': 'application/json', 'x-hub-session': hubDeleteBinding(cookie)!, ...headers },
    })
    return (method === 'DELETE' ? DELETE : POST)(request, { params: { resource: path.split('/') } })
  }
  test('rejects malformed, cross-origin and cross-session deletes before forwarding', async () => {
    vi.stubEnv('CHORONO_WEB_PROXY_SECRET', 'x'.repeat(43))
    vi.stubEnv('CHORONO_WEB_ORIGIN', origin)
    vi.clearAllMocks()
    try {
      expect((await send(asset, payload, { origin: 'https://other.example.test' })).status).toBe(403)
      expect((await send(asset, payload, { cookie: 'chorono.web.sid=' + 'b'.repeat(43) })).status).toBe(401)
      expect((await send(asset, payload, { 'x-hub-session': lifecycleBinding(cookie) })).status).toBe(401)
      expect((await send(asset, payload, { 'content-type': 'text/plain' })).status).toBe(415)
      for (const path of ['projects', 'projects/revisions', 'projects/storage', resource + '/folders', resource + '/assets', 'dashboard']) {
        expect((await send(path, payload)).status).toBe(404)
      }
      for (const body of [{ ...payload, userId: 'other' }, { ...payload, revision: 0 }, { ...payload, revision: '4' },
        { ...payload, confirmId: project.id }, { revision: 4 }]) {
        expect((await send(asset, body)).status).toBe(400)
      }
      expect((await send(asset, 'a'.repeat(300))).status).toBe(413)
      expect(accountRequest).not.toHaveBeenCalled()
    } finally { vi.unstubAllEnvs() }
  })
  test('forwards only the reviewed ID and revision and supports a 200-project batch', async () => {
    vi.stubEnv('CHORONO_WEB_PROXY_SECRET', 'x'.repeat(43))
    vi.stubEnv('CHORONO_WEB_ORIGIN', origin)
    vi.clearAllMocks()
    try {
      for (const item of [assetTarget(project, file), projectTarget(project)]) {
        const { href, body } = deleteRequest(item)
        const path = item.kind === 'asset' ? asset : resource
        expect(href).toBe('/api/hub/' + path)
        const response = await send(path, JSON.parse(body))
        expect(response.status).toBe(200)
        expect(response.headers.get('cache-control')).toContain('no-store')
        const [url, session, method, raw] = vi.mocked(accountRequest).mock.calls.at(-1)!
        expect([url, session, method]).toEqual(['hub/' + path, cookie, 'DELETE'])
        expect(JSON.parse(new TextDecoder().decode(raw as ArrayBuffer))).toEqual({
          revision: 4, confirmId: item.kind === 'asset' ? file.id : project.id,
        })
      }
      const projects = Array.from({ length: 200 }, () => ({ id: crypto.randomUUID(), revision: 1 }))
      expect((await send('projects/revisions', { projects }, {}, 'POST')).status).toBe(200)
      expect(vi.mocked(accountRequest).mock.calls.at(-1)?.[0]).toBe('hub/projects/revisions')
    } finally { vi.unstubAllEnvs() }
  })
})
