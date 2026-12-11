'use client'

import { useState } from 'react'
import { Download } from 'lucide-react'
import { assetHref, assetLimit, filename, type HubAsset } from '@/lib/hub'

const partSize = 2 * 1024 ** 2

/** Download authenticated parts when the file exceeds a single Web response. */
export function HubAssetDownload({ project, asset }: { project: string; asset: HubAsset }) {
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState('')
  const url = assetHref(project, asset.id)
  if (asset.size <= assetLimit) return <a href={url} className="hub-button hub-primary"><Download size={17} />Download file</a>

  async function download() {
    setProgress(0)
    setError('')
    try {
      const parts: ArrayBuffer[] = []
      for (let offset = 0; offset < asset.size; offset += partSize) {
        const response = await fetch(url + '?part=' + offset / partSize, { cache: 'no-store' })
        if (!response.ok) throw new Error('The asset is no longer available. Refresh the project and try again.')
        const bytes = await response.arrayBuffer()
        if (bytes.byteLength !== Math.min(partSize, asset.size - offset)) throw new Error('The download was incomplete.')
        parts.push(bytes)
        setProgress(Math.round(100 * (offset + bytes.byteLength) / asset.size))
      }
      const objectUrl = URL.createObjectURL(new Blob(parts))
      const link = document.createElement('a')
      link.href = objectUrl
      link.download = filename(asset.path)
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(objectUrl), 4000)
    } catch (failure) {
      setError((failure as Error).message)
    } finally {
      setProgress(null)
    }
  }

  return <>
    <button type="button" className="hub-button hub-primary" disabled={progress !== null} onClick={() => void download()}>
      <Download size={17} />{progress === null ? 'Download file' : `Downloading ${progress}%`}
    </button>
    {error && <p className="hub-error" role="alert">{error}</p>}
  </>
}
