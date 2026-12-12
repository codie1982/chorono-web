'use client'

import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Download } from 'lucide-react'
import { trackEditorDownload, type DownloadPlacement } from '@/lib/analytics'
import { DESKTOP_PACKAGES, DESKTOP_VERSION, detectDesktopPackage, packageUrl, type DesktopPackageId } from '@/lib/desktop-downloads'
import { DownloadShare } from './DownloadShare'
import styles from './desktop.module.css'

type UserAgentData = {
  platform: string
  mobile: boolean
  getHighEntropyValues(keys: string[]): Promise<{ architecture?: string; bitness?: string }>
}

/** Update the recommended download when browser hints arrive. Keep explicit
 * links usable with JavaScript disabled or with unavailable architecture hints. */
export function DesktopDownloads({ available }: { available: readonly DesktopPackageId[] }) {
  const [recommended, setRecommended] = useState<ReturnType<typeof detectDesktopPackage>>()
  const downloadTrigger = useRef<HTMLAnchorElement | null>(null)
  const [share, setShare] = useState<{ target: DesktopPackageId; placement: DownloadPlacement }>()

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
  function download(event: MouseEvent<HTMLAnchorElement>, target: DesktopPackageId, placement: DownloadPlacement) {
    if (event.button !== 0 && event.button !== 1) return
    trackEditorDownload(target, DESKTOP_VERSION, event.currentTarget.href, placement)
    downloadTrigger.current = event.currentTarget
    setShare({ target, placement })
  }

  /** Return keyboard focus to the download link after dismissing sharing. */
  function closeShare() {
    setShare(undefined)
    downloadTrigger.current?.focus()
  }

  return <>
    <div className={styles.recommendation}>
      {recommended && available.includes(recommended.id)
        ? <>
          <a className={styles.primary} href={packageUrl(recommended)}
            onClick={event => download(event, recommended.id, 'recommended')}
            onAuxClick={event => download(event, recommended.id, 'recommended')}>
            <Download size={18} aria-hidden="true" /> Download for {recommended.label}
          </a>
          {share?.placement === 'recommended' && share.target === recommended.id &&
            <DownloadShare onClose={closeShare} />}
        </>
        : <p aria-live="polite">{recommended
          ? recommended.label + ' is still being verified.'
          : 'Choose the package for your computer.'}</p>}
    </div>
    <ul className={styles.packages} aria-label="Desktop packages">
      {DESKTOP_PACKAGES.map(item => <li key={item.id}>
        {available.includes(item.id) ? <>
          <a href={packageUrl(item)} className={styles.package}
            onClick={event => download(event, item.id, 'package_list')}
            onAuxClick={event => download(event, item.id, 'package_list')}>
            <span><strong>{item.label}</strong><small>{item.detail}</small></span>
            <Download size={19} aria-hidden="true" />
          </a>
          {share?.placement === 'package_list' && share.target === item.id &&
            <DownloadShare onClose={closeShare} />}
        </> : <div className={styles.package}>
          <span><strong>{item.label}</strong><small>Verification in progress</small></span>
        </div>}
      </li>)}
    </ul>
  </>
}
