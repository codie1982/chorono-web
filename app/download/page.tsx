import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getDesktopDownloads } from '@/lib/desktop-downloads'
import { DOWNLOAD_PATH, pageMetadata } from '@/lib/site'
import { DesktopDownloads } from './DesktopDownloads'
import { DownloadShare } from './DownloadShare'
import styles from './download.module.css'

export const metadata = pageMetadata(
  'Download Chorono | Free 2D & 3D Animation Software',
  'Download Chorono, free and open-source 2D and 3D animation software for Windows and Ubuntu. Model, animate and render from the same desktop project.',
  DOWNLOAD_PATH,
  { image: '/download/opengraph-image', imageAlt: 'Download Chorono, a free 2D and 3D animation studio', imageWidth: 1200, imageHeight: 630 },
)

export default async function DownloadPage({ searchParams }: { searchParams: { start?: string | string[] } }) {
  const packages = await getDesktopDownloads({ fresh: true })
  const windows = packages.find(item => item.id === 'windows-x64')

  return <main className={styles.page}>
    <section className={styles.hero} aria-labelledby="download-title">
      <div className={styles.heroInner}>
        <div>
          {windows && <p className={styles.version}>v{windows.version} · Early Access</p>}
          <h1 id="download-title">Download Chorono Editor</h1>
          <p className={styles.lead}>Free 2D and 3D animation software. Keyframe a title, model a scene and render from the same desktop project.</p>
          {windows?.releaseNotesPath && <Link className={styles.heroLink} href={windows.releaseNotesPath}>What’s new in v{windows.version} <ArrowRight size={17} aria-hidden="true" /></Link>}
        </div>
        <Image className={styles.heroImage} src="/hero/editor-captures/modeling-workspace.jpg" alt="Chorono Editor with a 3D model open in the Modeling workspace" width={1600} height={1000} sizes="48vw" />
      </div>
    </section>
    <div className={styles.content}>
      <section aria-labelledby="packages-title">
        <h2 id="packages-title">Choose a desktop package</h2>
        <DesktopDownloads packages={packages} startWindows={searchParams.start === 'windows'} />
        <p className={styles.help}>On Windows, extract the entire ZIP before opening Chorono Editor.exe. On Ubuntu, open the DEB with your package manager.</p>
        <div className={styles.helpLinks}>
          <Link href="/getting-started">Source and agent setup</Link>
          <Link href="/docs/editor/desktop">Desktop project guide</Link>
        </div>
      </section>
      <DownloadShare />
    </div>
  </main>
}
