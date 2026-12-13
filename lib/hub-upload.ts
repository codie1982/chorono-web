import { assetLimit, assetPartSize, uploadLimit, uploadLimitLabel } from './hub'
import { storageSize, type Storage } from './hub-storage'

type UploadQuota = { storage: Storage; limits: { fileBytes: number; projectBytes: number } }

function checkCapacity(data: UploadQuota | undefined, size: number, projectBytes: number) {
  const { storage, limits } = data ?? {}
  if (!storage || !limits || ![storage.availableBytes, storage.limitBytes, storage.usedBytes,
    storage.reservedBytes, limits.fileBytes, limits.projectBytes, projectBytes]
    .every(value => Number.isSafeInteger(value) && value >= 0)) {
    throw new Error('Could not verify cloud storage. Try again before uploading.')
  }
  const free = Math.max(0, Math.min(storage.availableBytes, storage.limitBytes - storage.usedBytes - storage.reservedBytes))
  if (!storage.limitBytes) throw new Error('Cloud uploads are disabled for this account.')
  if (size > limits.fileBytes) throw new Error('Choose a file up to ' + storageSize(limits.fileBytes) + '.')
  if (size > limits.projectBytes - projectBytes) throw new Error('This file would exceed the project storage limit.')
  if (size > free) throw new Error('Not enough cloud storage for this file (' + storageSize(size) + '). ' +
    storageSize(free) + ' available. Free up space and try again.')
}

/** Only the last part publishes the asset and advances the project revision. */
export async function uploadHubFile(href: string, file: File, progress: (value: number) => void, projectBytes: number) {
  if (!file.size || file.size > uploadLimit) throw new Error('Choose a non-empty file up to ' + uploadLimitLabel + '.')
  // Check the whole file against live reservations before sending even the first part.
  const quota = await fetch('/api/hub/projects/storage', { cache: 'no-store' })
  if (!quota.ok) return quota
  checkCapacity((await quota.json().catch(() => null))?.data, file.size, projectBytes)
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
