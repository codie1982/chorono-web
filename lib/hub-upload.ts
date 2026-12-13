import { assetLimit, assetPartSize, uploadLimit, uploadLimitLabel } from './hub'

/** Only the last part publishes the asset and advances the project revision. */
export async function uploadHubFile(href: string, file: File, progress: (value: number) => void) {
  if (!file.size || file.size > uploadLimit) throw new Error('Choose a non-empty file up to ' + uploadLimitLabel + '.')
  const headers = { 'Content-Type': 'application/octet-stream' }
  if (file.size <= assetLimit) return fetch(href, { method: 'POST', headers, body: file })

  const url = new URL(href, window.location.origin)
  url.searchParams.set('uploadId', crypto.randomUUID())
  url.searchParams.set('size', String(file.size))
  for (let offset = 0; offset < file.size; offset += assetPartSize) {
    const end = Math.min(file.size, offset + assetPartSize)
    url.searchParams.set('part', String(offset / assetPartSize))
    const response = await fetch(url.href, { method: 'POST', headers, body: file.slice(offset, end) })
    if (!response.ok) return response
    if (end === file.size && response.status === 201) return response
    if (end === file.size || response.status !== 202) break
    progress(Math.floor(100 * end / file.size))
  }
  throw new Error('The server did not confirm the upload. Refresh the project and try again.')
}
