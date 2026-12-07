import Link from 'next/link'
import { checksumUrl, DESKTOP_VERSION } from '@/lib/desktop-downloads'
import { pageMetadata } from '@/lib/site'
import { DesktopDownloads } from './DesktopDownloads'
import styles from './desktop.module.css'

export const metadata = pageMetadata('Download Chorono Editor', 'Download the Chorono desktop editor for macOS, Windows or Ubuntu.', '/desktop')

export default function DesktopPage() {
  return <main className={styles.page}>
    <h1>Download Chorono Editor</h1>
    <p className={styles.version}>Version {DESKTOP_VERSION} · Early Access</p>
    <DesktopDownloads />
    <p className={styles.note}>On macOS, open the Apple menu and choose About This Mac to see your chip or processor. macOS may ask you to approve the first launch in System Settings under Privacy &amp; Security.</p>
    <div className={styles.links}>
      <a href={checksumUrl}>SHA-256 checksums</a>
      <Link href="/getting-started">Source and agent setup</Link>
    </div>
  </main>
}
