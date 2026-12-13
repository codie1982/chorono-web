'use client'

import { useEffect, useRef, useState } from 'react'
import { Download, Laptop, Monitor, Terminal } from 'lucide-react'
import { trackEditorDownload } from '@/lib/analytics'
import { desktopPackages, type DesktopDownload } from '@/lib/desktop-downloads'
import styles from './download.module.css'

function downloadLink(file: DesktopDownload, placement: Parameters<typeof trackEditorDownload>[1]) {
  return '/download/package?' + new URLSearchParams({ id: file.id, version: file.version, placement })
}

/** Start one explicit Windows download on arrival and keep the page available
 * for a manual retry when the browser blocks automatic downloads. */
export function DesktopDownloads({ packages, startWindows }: {
  packages: readonly DesktopDownload[]
  startWindows: boolean
}) {
  const windows = packages.find(item => item.id === 'windows-x64')
  const started = useRef<string>()
  const [autoDownload, setAutoDownload] = useState<DesktopDownload>()
  const [showRetry, setShowRetry] = useState(false)

  useEffect(() => {
    if (!startWindows) {
      started.current = undefined
      return
    }
    const url = new URL(window.location.href)
    if (url.searchParams.get('start') !== 'windows' || !windows || started.current === windows.url) return
    started.current = windows.url
    setAutoDownload(windows)
    trackEditorDownload(windows, 'install_cta')
    url.searchParams.delete('start')
    window.history.replaceState(window.history.state, '', url)
  }, [startWindows, windows])

  useEffect(() => {
    if (!autoDownload) return
    const timer = window.setTimeout(() => setShowRetry(true), 1500)
    return () => window.clearTimeout(timer)
  }, [autoDownload])

  return <>
    {autoDownload && <iframe className={styles.downloadFrame} title="Chorono Windows installer download" aria-hidden="true" src={downloadLink(autoDownload, 'install_cta')} />}
    {autoDownload && <div className={styles.downloadStatus}>
      <p role="status">{showRetry
        ? 'If the Windows download didn’t start, use the link to try again.'
        : 'Starting your Windows download…'}</p>
      {showRetry && <a href={downloadLink(autoDownload, 'retry_link')} onClick={() => trackEditorDownload(autoDownload, 'retry_link')}>Download for Windows</a>}
    </div>}
    <ul className={styles.packages} role="list">
      {desktopPackages.map((platform, index) => {
        const file = packages.find(item => item.id === platform.id)
        const Icon = index === 0 ? Monitor : Terminal
        const details = <>
          <span className={styles.platformIcon}><Icon size={23} aria-hidden="true" /></span>
          <span className={styles.platformName}><strong>{platform.label}</strong>
            <small>{platform.platform} · {platform.format}{file && ` · v${file.version}`}</small>
          </span>
        </>
        return <li key={platform.id}>
          {file
            ? <a className={styles.package} data-primary={index === 0 || undefined} href={downloadLink(file, 'package_list')}
                onClick={() => trackEditorDownload(file, 'package_list')}>
                {details}
                <span className={styles.packageAction}><Download size={19} aria-hidden="true" /><span>Download</span></span>
              </a>
            : <div className={styles.package} data-disabled>
                {details}
                <span className={styles.comingSoon}>Verification in progress</span>
              </div>}
        </li>
      })}
      {['Apple silicon', 'Intel'].map(platform => <li key={platform}>
        <div className={styles.package} data-disabled>
          <span className={styles.platformIcon}><Laptop size={23} aria-hidden="true" /></span>
          <span className={styles.platformName}><strong>macOS</strong><small>{platform}</small></span>
          <span className={styles.comingSoon}>Coming soon</span>
        </div>
      </li>)}
    </ul>
  </>
}
