'use client'

import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import { DESKTOP_PACKAGES, detectDesktopPackage, packageUrl, type DesktopPackageId } from '@/lib/desktop-downloads'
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

  return <>
    <div className={styles.recommendation} aria-live="polite">
      {recommended && available.includes(recommended.id)
        ? <a className={styles.primary} href={packageUrl(recommended)}><Download size={18} aria-hidden="true" /> Download for {recommended.label}</a>
         : <p>{recommended
          ? recommended.label + ' is still being verified.'
          : 'Choose the package for your computer.'}</p>}
    </div>
    <ul className={styles.packages} aria-label="Desktop packages">
      {DESKTOP_PACKAGES.map(item => <li key={item.id}>
        {available.includes(item.id) ? <a href={packageUrl(item)} className={styles.package}>
          <span><strong>{item.label}</strong><small>{item.detail}</small></span>
          <Download size={19} aria-hidden="true" />
        </a> : <div className={styles.package}>
          <span><strong>{item.label}</strong><small>Verification in progress</small></span>
        </div>}
      </li>)}
    </ul>
  </>
}
