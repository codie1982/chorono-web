'use client'

import Link from 'next/link'
import { trackInstallClick, trackAnimationEvent } from '@/lib/analytics'
import { WINDOWS_INSTALL_PATH } from '@/lib/site'

export function TutorialAction({ href, children, placement, primary = false }: { href: string; children: React.ReactNode; placement: string; primary?: boolean }) {
  return <Link href={href} className={primary ? 'tutorial-button' : 'tutorial-text-link'} onClick={() => {
    if (href === WINDOWS_INSTALL_PATH || href === '/desktop') trackInstallClick(placement, href)
    else trackAnimationEvent({ name: 'tutorial_next_click', params: { destination: href, cta_location: placement, page_path: window.location.pathname } })
  }}>{children}<span aria-hidden="true"> →</span></Link>
}
