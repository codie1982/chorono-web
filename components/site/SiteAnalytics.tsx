'use client'

import { GoogleAnalytics } from '@next/third-parties/google'
import { Analytics } from '@vercel/analytics/next'
import { usePathname } from 'next/navigation'

const accountRoutes = new Set(['/login', '/register', '/forgot-password', '/reset-password', '/verify-email', '/dashboard'])

export function SiteAnalytics({ vercel, gaId }: { vercel: boolean; gaId?: string }) {
  const path = usePathname()
  if (accountRoutes.has(path)) return null
  return <>
    {vercel && <Analytics />}
    {gaId && <GoogleAnalytics gaId={gaId} />}
  </>
}
