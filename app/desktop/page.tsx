import Link from 'next/link'
import { apiV1 } from '@/lib/chorono-api'
import { checksumUrl, DESKTOP_PACKAGES, DESKTOP_VERSION, packageUrl, readDesktopDownloads } from '@/lib/desktop-downloads'
import { pageMetadata } from '@/lib/site'
import { DesktopDownloads } from './DesktopDownloads'
import styles from './desktop.module.css'

export const metadata = pageMetadata('Download Chorono Editor', 'Download the Chorono desktop editor for macOS, Windows or Ubuntu.', '/desktop')

/** Keep the original early-access downloads available when no CMS release exists. */
async function published(url: string) {
  try {
    return (await fetch(url, { method: 'HEAD', next: { revalidate: 60 }, signal: AbortSignal.timeout(3500) })).ok
  } catch { return false }
}

/** Read the stable publication catalog on each request, including withdrawals. */
async function releaseDownloads() {
  try {
    const response = await fetch(new URL('editor/downloads', apiV1), {
      cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(3500),
    })
    if (response.ok) return readDesktopDownloads(await response.json())
  } catch { /* Legacy downloads remain available if the catalog is offline. */ }
  return []
}

export default async function DesktopPage() {
  const current = await releaseDownloads()
  const available = (await Promise.all(DESKTOP_PACKAGES.map(async item => {
    const download = current.find(candidate => candidate.id === item.id)
    if (download) return download
    const url = packageUrl(item)
    return await published(url) ? { id: item.id, version: DESKTOP_VERSION, url } : undefined
  }))).filter(item => item !== undefined)
  const checksums = !current.length && available.length === DESKTOP_PACKAGES.length && await published(checksumUrl)
  return <main className={styles.page}>
    <h1>Download Chorono Editor</h1>
    <p className={styles.version}>Early Access</p>
    <DesktopDownloads available={available} />
    <p className={styles.note}>On macOS, open the Apple menu and choose About This Mac to see your chip or processor. macOS may ask you to approve the first launch in System Settings under Privacy &amp; Security.</p>
    <div className={styles.links}>
      {checksums && <a href={checksumUrl}>SHA-256 checksums</a>}
      <Link href="/getting-started">Source and agent setup</Link>
    </div>
  </main>
}
