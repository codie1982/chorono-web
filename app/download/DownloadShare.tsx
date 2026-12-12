import { useState } from 'react'
import { X } from 'lucide-react'
import { SITE_URL } from '@/lib/site'
import styles from './desktop.module.css'

const downloadsPage = new URL('/download', SITE_URL).href
const shareText = 'Download Chorono Editor'
const shareLinks = [
  { label: 'X', href: 'https://twitter.com/intent/tweet?' + new URLSearchParams({ text: shareText, url: downloadsPage }) },
  { label: 'WhatsApp', href: 'https://wa.me/?' + new URLSearchParams({ text: shareText + ' ' + downloadsPage }) },
]

/** Offer optional sharing after download activation. The recipient gets the
 * platform selection page. Clipboard failure leaves a selectable URL. */
export function DownloadShare({ onClose }: { onClose(): void }) {
  const [copy, setCopy] = useState<'idle' | 'done' | 'unavailable'>('idle')

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(downloadsPage)
      setCopy('done')
    } catch {
      setCopy('unavailable')
    }
  }

  return <section className={styles.share} aria-labelledby="desktop-share-title"
    onKeyDown={event => { if (event.key === 'Escape') onClose() }}>
    <div className={styles.shareHeader}>
      <h2 id="desktop-share-title">Share Chorono Editor</h2>
      <button type="button" className={styles.dismiss} aria-label="Close sharing options" onClick={onClose}>
        <X size={18} aria-hidden="true" />
      </button>
    </div>
    <div className={styles.shareActions}>
      {shareLinks.map(link => <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>)}
      <button type="button" onClick={copyLink}>Copy link</button>
    </div>
    <div role="status">{copy === 'done' && 'Link copied.'}</div>
    {copy === 'unavailable' &&
      <input className={styles.shareUrl} aria-label="Download page link" value={downloadsPage}
        readOnly onFocus={event => event.currentTarget.select()} />}
  </section>
}
