'use client'

import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Download } from 'lucide-react'
import { trackEditorDownload, type DownloadPlacement } from '@/lib/analytics'
import { DESKTOP_PACKAGES, detectDesktopPackage, type DesktopDownload, type DesktopPackageId } from '@/lib/desktop-downloads'
import { DownloadShare } from './DownloadShare'
import styles from './desktop.module.css'

type UserAgentData = {
  platform: string
  mobile: boolean
  getHighEntropyValues(keys: string[]): Promise<{ architecture?: string; bitness?: string }>
}

/** Update the recommended download when browser hints arrive. Keep explicit
 * links usable with JavaScript disabled or with unavailable architecture hints. */
export function DesktopDownloads({ available }: { available: readonly DesktopDownload[] }) {
  const [recommended, setRecommended] = useState<ReturnType<typeof detectDesktopPackage>>()
  const downloadTrigger = useRef<HTMLAnchorElement | null>(null)
  const [share, setShare] = useState<{ target: DesktopPackageId; placement: DownloadPlacement }>()
  const recommendedDownload = recommended && available.find(download => download.id === recommended.id)

  useEffect(() => {
    let active = true
    const { userAgent, userAgentData } = navigator as Navigator & { userAgentData?: UserAgentData }
    const base = { platform: userAgentData?.platform, mobile: userAgentData?.mobile }
    if (!userAgentData?.getHighEntropyValues) {
      setRecommended(detectDesktopPackage(userAgent, base))
      return
    }
    userAgentData.getHighEntropyValues(['architecture', 'bitness']).then(
      hints => { if (active) setRecommended(detectDesktopPackage(userAgent, { ...base, ...hints })) },
      () => { if (active) setRecommended(detectDesktopPackage(userAgent, base)) },
    )
    return () => { active = false }
  }, [])

  /** Preserve the native CDN download and display sharing beside the activated link. */
  function download(event: MouseEvent<HTMLAnchorElement>, { id, version }: DesktopDownload, placement: DownloadPlacement) {
    if (event.button !== 0 && event.button !== 1) return
    trackEditorDownload(id, version, event.currentTarget.href, placement)
    downloadTrigger.current = event.currentTarget
    setShare({ target: id, placement })
  }

  /** Return keyboard focus to the download link after dismissing sharing. */
  function closeShare() {
    setShare(undefined)
    downloadTrigger.current?.focus()
  }

  return <>
    <div className={styles.recommendation}>
      {recommended && recommendedDownload
        ? <>
          <a className={styles.primary} href={recommendedDownload.url}
            onClick={event => download(event, recommendedDownload, 'recommended')}
            onAuxClick={event => download(event, recommendedDownload, 'recommended')}>
            <Download size={18} aria-hidden="true" /> Download v{recommendedDownload.version} for {recommended.label}
          </a>
          {share?.placement === 'recommended' && share.target === recommended.id &&
            <DownloadShare onClose={closeShare} />}
        </>
        : <p aria-live="polite">{recommended
          ? 'No download is currently available for ' + recommended.label + '.'
          : 'Choose the package for your computer.'}</p>}
    </div>
    <ul className={styles.packages} aria-label="Desktop packages">
      {DESKTOP_PACKAGES.map(item => {
        const published = available.find(candidate => candidate.id === item.id)
        return <li key={item.id}>
          {published ? <>
            <a href={published.url} className={styles.package}
              onClick={event => download(event, published, 'package_list')}
              onAuxClick={event => download(event, published, 'package_list')}>
              <span><strong>{item.label}</strong><small>v{published.version} · {item.detail}</small></span>
              <Download size={19} aria-hidden="true" />
            </a>
            {share?.placement === 'package_list' && share.target === item.id &&
              <DownloadShare onClose={closeShare} />}
          </> : <div className={styles.package}>
            <span><strong>{item.label}</strong><small>No download available</small></span>
          </div>}
        </li>
      })}
    </ul>
  </>
}
