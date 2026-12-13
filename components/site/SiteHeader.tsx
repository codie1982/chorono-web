'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Menu, ChevronDown, ArrowUpRight } from 'lucide-react'
import { trackInstallClick } from '@/lib/analytics'
import { DOWNLOAD_PATH, WINDOWS_INSTALL_PATH } from '@/lib/site'
import { observeActivity, type ActivityGate } from '@/lib/web-activity'
import { GitHubStarButton } from './GitHubStarButton'

const homeLinks = [
  { href: '/animations', label: 'Animations' },
  { href: '/docs', label: 'Docs' },
] as const

const links = [
  { href: DOWNLOAD_PATH, label: 'Download' },
  ...homeLinks,
  { href: '/agent-skills', label: 'Agent Skills' },
  { href: '/blog', label: 'Blog' },
] as const

/** Shared brand and route-aware navigation. The native mobile disclosure is
 * keyboard accessible and closes on navigation or Escape without trapping focus.
 * The header links to the main collections and documentation. */
export function SiteHeader() {
  const pathname = usePathname()
  const menu = useRef<HTMLDetailsElement>(null)
  useEffect(() => { if (menu.current) menu.current.open = false }, [pathname])
  const [signedIn, setSignedIn] = useState(false)
  const activity = useRef<ActivityGate>({ session: '', nextAt: 0 })
  useEffect(() => {
    const controller = new AbortController()
    fetch('/auth/session', { signal: controller.signal, cache: 'no-store' })
      .then(response => response.json())
      .then(result => {
        if (controller.signal.aborted) return
        setSignedIn(result.signedIn === true)
        if (result.signedIn && typeof result.activity === 'string' && result.activity) {
          observeActivity(result.activity, activity.current, controller.signal)
        }
      })
      .catch(() => {})
    return () => controller.abort()
  }, [pathname])
  const home = pathname === '/'
  const navigation = (home ? homeLinks : links).map(link => <Link key={link.href} href={link.href}
    aria-current={pathname === link.href ? 'page' : undefined}
    data-active={pathname === link.href || pathname.startsWith(link.href + '/') || undefined}
  >{link.label}</Link>)
  const accountLinks = signedIn
    ? <Link href="/dashboard" aria-current={pathname === '/dashboard' ? 'page' : undefined}>Dashboard</Link>
    : <><a href="/login">Sign in</a><a href="/register">Create account</a></>
  return <header className="site-header" data-site-header data-home={home || undefined}>
    <div className="site-header-inner">
      <Link className="site-brand" href="/" aria-label="Chorono home">
        {home ? <>
          <span className="site-studio-mark" aria-hidden="true" />
          <span className="site-studio-name">chorono</span>
        </> : <>
          <img src="/icon.svg" width={40} height={40} alt="" />
          <span>CHORONO<small>ANIMATOR</small></span>
        </>}
      </Link>
      <nav className="site-desktop-nav" aria-label="Main navigation">{navigation}{accountLinks}</nav>
      <div className="site-header-actions">
        <GitHubStarButton />
        {home && <Link className="site-install" href={WINDOWS_INSTALL_PATH} aria-label="Install the free editor"
          onClick={() => trackInstallClick('header', WINDOWS_INSTALL_PATH)}>
          <span>Install the free editor</span><span>Free editor</span><ArrowUpRight size={15} aria-hidden="true" />
        </Link>}
        <details ref={menu} className="site-mobile-navigation" onKeyDown={event => {
          if (event.key === 'Escape' && menu.current?.open) {
            menu.current.open = false
            menu.current.querySelector('summary')?.focus()
          }
        }}>
          <summary aria-label="Menu"><Menu size={18} aria-hidden="true" /><span>Menu</span><ChevronDown size={14} aria-hidden="true" /></summary>
          <nav aria-label="Mobile navigation" onClick={() => { if (menu.current) menu.current.open = false }}>{navigation}{accountLinks}</nav>
        </details>
      </div>
    </div>
  </header>
}
