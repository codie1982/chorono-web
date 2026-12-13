import { afterEach, expect, test, vi } from 'vitest'
import { assetLimit, assetPartSize, uploadLimit } from './hub'
import { uploadHubFile } from './hub-upload'

const href = '/api/hub/projects/test/assets?name=model.glb&revision=7&folder=assets%2Fraw'
const sample = (size: number) => new File([new Uint8Array(size)], 'model.glb')
afterEach(() => vi.unstubAllGlobals())

test('existing single-request uploads keep the same URL and body', async () => {
  const fetcher = vi.fn().mockResolvedValue(new Response(null, { status: 201 }))
  vi.stubGlobal('fetch', fetcher)
  const file = sample(assetLimit)
  await uploadHubFile(href, file, vi.fn())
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
  })
  vi.stubGlobal('fetch', fetcher)
  expect((await uploadHubFile(href, file, progress)).status).toBe(201)
  const queries = fetcher.mock.calls.map(([url]) => new URL(url).searchParams)
  expect(queries.map(query => query.get('part'))).toEqual(['0', '1', '2'])
  expect(queries[0].get('uploadId')).toBeTruthy()
  expect(new Set(queries.map(query => query.get('uploadId'))).size).toBe(1)
  expect(fetcher.mock.calls.map(([, request]) => request.body.size)).toEqual([assetPartSize, assetPartSize, 9])
  expect(progress).toHaveBeenCalledTimes(2)
})

test('a conflict stops transfer and an oversized file sends nothing', async () => {
  vi.stubGlobal('window', { location: { origin: 'https://example.test' } })
  const fetcher = vi.fn().mockResolvedValue(new Response(null, { status: 409 }))
  vi.stubGlobal('fetch', fetcher)
  expect((await uploadHubFile(href, sample(assetLimit + 1), vi.fn())).status).toBe(409)
  await expect(uploadHubFile(href, { size: uploadLimit + 1 } as File, vi.fn())).rejects.toThrow('64 MiB')
  expect(fetcher).toHaveBeenCalledTimes(1)
})
