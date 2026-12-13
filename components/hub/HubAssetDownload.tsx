'use client'

import { useEffect, useState } from 'react'
import { Download, Play } from 'lucide-react'
import { assetHref, assetLimit, assetPartSize as partSize, filename, type HubAsset } from '@/lib/hub'

async function fetchParts(url: string, size: number, progress: (percent: number) => void, signal?: AbortSignal) {
  const parts: ArrayBuffer[] = []
  for (let offset = 0; offset < size; offset += partSize) {
    const response = await fetch(url + '?part=' + offset / partSize, { cache: 'no-store', signal })
    if (!response.ok) throw new Error('The asset is no longer available. Refresh the project and try again.')
    const bytes = await response.arrayBuffer()
    if (bytes.byteLength !== Math.min(partSize, size - offset)) throw new Error('The download was incomplete.')
    parts.push(bytes)
    progress(Math.round(100 * (offset + bytes.byteLength) / size))
  }
  return parts
}

const mediaTypes: Record<string, string> = {
  mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime',
  mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4', ogg: 'audio/ogg', flac: 'audio/flac', aac: 'audio/aac',
}

/** Never fetch large previews until requested. Only render a known media type. */
export function MediaPreview({ project, asset, children }: { project: string; asset: HubAsset; children: React.ReactNode }) {
  const [requested, setRequested] = useState(false)
  const [src, setSrc] = useState('')
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const type = asset.imageType && asset.size > assetLimit && /^image\/(png|jpeg|gif|webp)$/.test(asset.imageType)
    ? asset.imageType : asset.imageType ? undefined : mediaTypes[asset.path.split('.').pop()!.toLowerCase()]
  useEffect(() => {
    if (!requested || !type) return
    const controller = new AbortController()
    let objectUrl = ''
    fetchParts(assetHref(project, asset.id), asset.size, setProgress, controller.signal).then(parts => {
      if (!controller.signal.aborted) {
        objectUrl = URL.createObjectURL(new Blob(parts, { type }))
        setSrc(objectUrl)
      }
    }).catch(() => {
      if (!controller.signal.aborted) setError('Could not load the preview. Download the file to open it.')
    })
    return () => {
      controller.abort()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [requested, project, asset.id, asset.size, type])
  if (!type) return children
  if (error) return <p role="alert">{error}</p>
  if (!src) return <button className="hub-button" disabled={requested} onClick={() => setRequested(true)}>
    <Play size={16} />{requested ? 'Loading ' + progress + '%' : 'Load preview'}
  </button>
  const fail = () => setError('Preview unavailable in this browser. Download the file to open it.')
  if (type.startsWith('audio/')) return <audio src={src} controls onError={fail} />
  if (type.startsWith('video/')) return <video src={src} controls playsInline onError={fail} />
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={filename(asset.path)} onError={fail} />
}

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
      const parts = await fetchParts(url, asset.size, setProgress)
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
