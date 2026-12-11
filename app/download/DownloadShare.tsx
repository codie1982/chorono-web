'use client'

import { useState } from 'react'
import { ArrowUpRight, Copy, Share2 } from 'lucide-react'
import { DOWNLOAD_PATH, SITE_URL, STUDIO_LABEL } from '@/lib/site'
import styles from './download.module.css'

const url = new URL(DOWNLOAD_PATH, SITE_URL).href
const text = 'Chorono · ' + STUDIO_LABEL
const shares = [
  { label: 'X', href: 'https://twitter.com/intent/tweet?' + new URLSearchParams({ text, url }) },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/sharing/share-offsite/?' + new URLSearchParams({ url }) },
  { label: 'WhatsApp', href: 'https://wa.me/?' + new URLSearchParams({ text: text + ' ' + url }) },
]

export function DownloadShare() {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'unavailable'>('idle')

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url)
      setCopyState('copied')
    } catch {
      setCopyState('unavailable')
    }
  }

  return <aside className={styles.share} aria-labelledby="share-title">
    <div className={styles.shareIntro}>
      <Share2 size={20} aria-hidden="true" />
      <h2 id="share-title">Share Chorono</h2>
    </div>
    <img src="/download/opengraph-image" alt="Chorono’s 2D and 3D Animation Studio with the 3D modeling workspace open" width={1200} height={630} loading="lazy" />
    <div className={styles.shareActions}>
      {shares.map(item => <a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer">
        {item.label} <ArrowUpRight size={14} aria-hidden="true" />
      </a>)}
      <button type="button" onClick={copyLink}><Copy size={15} aria-hidden="true" /> Copy link</button>
    </div>
    <div role="status">{copyState === 'copied' && 'Link copied.'}</div>
    {copyState === 'unavailable' &&
      <input className={styles.shareUrl} aria-label="Shareable download link" value={url} readOnly onFocus={event => event.currentTarget.select()} />}
  </aside>
}
