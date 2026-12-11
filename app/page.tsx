import LandingPage from '@/components/LandingPage'
import StructuredData from '@/components/StructuredData'
import { getDesktopDownloads } from '@/lib/desktop-downloads'

export default async function HomePage() {
  const release = (await getDesktopDownloads()).find(item => item.id === 'windows-x64')
  return (
    <>
      <StructuredData path="/" />
      <LandingPage release={release} />
    </>
  )
}
