import { afterEach, expect, test, vi } from 'vitest'
import { assetLimit, assetPartSize, uploadLimit } from './hub'
import { uploadHubFile } from './hub-upload'

const href = '/api/hub/projects/test/assets?name=model.glb&revision=7&folder=assets%2Fraw'
const sample = (size: number) => new File([new Uint8Array(size)], 'model.glb')
const quota = (availableBytes = uploadLimit, overrides = {}, projectBytes = uploadLimit) => Response.json({ data: {
  storage: { limitBytes: availableBytes, usedBytes: 0, reservedBytes: 0, availableBytes, ...overrides },
  limits: { fileBytes: uploadLimit, projectBytes },
} })
afterEach(() => vi.unstubAllGlobals())

test('existing single-request uploads keep the same URL and body', async () => {
  const fetcher = vi.fn().mockResolvedValueOnce(quota()).mockResolvedValue(new Response(null, { status: 201 }))
  vi.stubGlobal('fetch', fetcher)
  const file = sample(assetLimit)
  await uploadHubFile(href, file, vi.fn(), 0)
  expect(fetcher).toHaveBeenCalledWith(href, expect.objectContaining({ method: 'POST', body: file }))
})

test('larger files keep one identity, revision and destination across all parts', async () => {
  vi.stubGlobal('window', { location: { origin: 'https://example.test' } })
  const file = sample(assetLimit + 9)
  const progress = vi.fn()
  const fetcher = vi.fn(async (url: string, { body }: { body: Blob }) => {
    const query = new URL(url).searchParams
    expect(query.get('folder')).toBe('assets/raw')
    expect(query.get('revision')).toBe('7')
    expect(query.get('size')).toBe(String(file.size))
    return new Response(null, { status: body.size === 9 ? 201 : 202 })
  }).mockResolvedValueOnce(quota())
  vi.stubGlobal('fetch', fetcher)
  expect((await uploadHubFile(href, file, progress, 0)).status).toBe(201)
  const queries = fetcher.mock.calls.slice(1).map(([url]) => new URL(url).searchParams)
  expect(queries.map(query => query.get('part'))).toEqual(['0', '1', '2'])
  expect(queries[0].get('uploadId')).toBeTruthy()
  expect(new Set(queries.map(query => query.get('uploadId'))).size).toBe(1)
  expect(fetcher.mock.calls.slice(1).map(([, request]) => request.body.size)).toEqual([assetPartSize, assetPartSize, 9])
  expect(progress).toHaveBeenCalledTimes(2)
})

test('a conflict stops transfer and an oversized file sends nothing', async () => {
  vi.stubGlobal('window', { location: { origin: 'https://example.test' } })
  const fetcher = vi.fn().mockResolvedValueOnce(quota()).mockResolvedValue(new Response(null, { status: 409 }))
  vi.stubGlobal('fetch', fetcher)
  expect((await uploadHubFile(href, sample(assetLimit + 1), vi.fn(), 0)).status).toBe(409)
  await expect(uploadHubFile(href, { size: uploadLimit + 1 } as File, vi.fn(), 0)).rejects.toThrow('64 MiB')
  expect(fetcher).toHaveBeenCalledTimes(2)
})

test('check live quota including reservations on every attempt, exact fit succeeds after an increase', async () => {
  const fetcher = vi.fn().mockResolvedValueOnce(quota(100, { usedBytes: 80, reservedBytes: 11 }))
    .mockResolvedValueOnce(quota(101, { usedBytes: 80, reservedBytes: 11 }))
    .mockResolvedValueOnce(new Response(null, { status: 201 }))
  vi.stubGlobal('fetch', fetcher)
  await expect(uploadHubFile(href, sample(10), vi.fn(), 20)).rejects.toThrow('9 B available')
  expect(fetcher.mock.calls).toEqual([['/api/hub/projects/storage', { cache: 'no-store' }]])
  expect((await uploadHubFile(href, sample(10), vi.fn(), 20)).status).toBe(201)
  expect(fetcher.mock.calls.map(([, options]) => options.method ?? 'GET')).toEqual(['GET', 'GET', 'POST'])
})

test.each([
  [quota(0), 'disabled'], [quota(assetLimit), 'cloud storage'], [quota(uploadLimit, {}, assetLimit + 1), 'project'],
  [Response.json({ data: {} }), 'verify'], [quota(100, { reservedBytes: -1 }), 'verify'],
] as const)('stop before any multipart transfer on invalid or insufficient capacity (%#)', async (response, message) => {
  const fetcher = vi.fn().mockResolvedValueOnce(response)
  vi.stubGlobal('fetch', fetcher)
  await expect(uploadHubFile(href, sample(assetLimit + 1), vi.fn(), 1)).rejects.toThrow(message)
  expect(fetcher).toHaveBeenCalledTimes(1)
})

test('an expired storage session returns to login before sending a file', async () => {
  const fetcher = vi.fn().mockResolvedValueOnce(new Response(null, { status: 401 }))
  vi.stubGlobal('fetch', fetcher)
  expect((await uploadHubFile(href, sample(1), vi.fn(), 0)).status).toBe(401)
  expect(fetcher).toHaveBeenCalledTimes(1)
})
