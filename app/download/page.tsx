import Link from 'next/link'
import { checksumUrl, DESKTOP_PACKAGES, DESKTOP_VERSION, packageUrl } from '@/lib/desktop-downloads'
import { pageMetadata } from '@/lib/site'
import { DesktopDownloads } from './DesktopDownloads'
import styles from './desktop.module.css'

export const metadata = pageMetadata('Download Chorono Editor', 'Download the Chorono desktop editor for macOS, Windows or Ubuntu.', '/download')

/** Use CDN availability as the source for links during early access. Next
 * revalidates successful responses so a newly published package appears
 * without a web deployment. A transient CDN failure yields no broken link. */
async function published(url: string) {
  try {
    return (await fetch(url, { method: 'HEAD', next: { revalidate: 60 }, signal: AbortSignal.timeout(3500) })).ok
  } catch { return false }
}

export default async function DownloadPage() {
  const availability = await Promise.all(DESKTOP_PACKAGES.map(async item => ({
    id: item.id, ready: await published(packageUrl(item)),
  })))
  const available = availability.filter(item => item.ready).map(item => item.id)
  const checksums = available.length === DESKTOP_PACKAGES.length && await published(checksumUrl)
  return <main className={styles.page}>
    <h1>Download Chorono Editor</h1>
    <p className={styles.version}>Version {DESKTOP_VERSION} · Early Access</p>
    <DesktopDownloads available={available} />
    <p className={styles.note}>On macOS, open the Apple menu and choose About This Mac to see your chip or processor. macOS may ask you to approve the first launch in System Settings under Privacy &amp; Security.</p>
    <div className={styles.links}>
      {checksums && <a href={checksumUrl}>SHA-256 checksums</a>}
      <Link href="/getting-started">Source and agent setup</Link>
    </div>
  </main>
}
