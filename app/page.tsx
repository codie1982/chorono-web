import LandingPage from '@/components/LandingPage'
import StructuredData from '@/components/StructuredData'
import './workspace-hero.css'

export default function HomePage() {
  return (
    <>
      <StructuredData path="/" />
      <LandingPage />
    </>
  )
}
