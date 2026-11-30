'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { Menu, ChevronDown, ArrowUpRight } from 'lucide-react'
import { trackAction } from '@/lib/analytics'
import { GitHubStarButton } from './GitHubStarButton'

const links = [
  { href: '/getting-started', label: 'Getting started' },
  { href: '/animations', label: 'Animations' },
  { href: '/agent-skills', label: 'Agent Skills' },
  { href: '/docs', label: 'Docs' },
  { href: '/blog', label: 'Blog' },
] as const

const studioLinks = [
  { href: '#showcase', label: 'Workspaces' },
  { href: '#renders', label: 'Renders' },
  { href: '#films', label: 'Films' },
] as const

/** Shared brand and route-aware navigation. The native mobile disclosure is
 * keyboard accessible and closes on navigation or Escape without trapping focus.
 * The header links to the main collections and documentation. */
export function SiteHeader() {
  const pathname = usePathname()
  const menu = useRef<HTMLDetailsElement>(null)
  useEffect(() => { if (menu.current) menu.current.open = false }, [pathname])
  const home = pathname === '/'
  const studio = home
    || ['/blog', '/docs', '/animations'].some(route => pathname === route || pathname.startsWith(route + '/'))
    || ['/getting-started', '/chorono-render', '/3d-rendering-software', '/game-engine'].includes(pathname)
  const navigation = (home ? [...studioLinks, ...links] : links).map(link => <Link key={link.href} href={link.href}
    aria-current={pathname === link.href ? 'page' : undefined}
    data-active={pathname === link.href || pathname.startsWith(link.href + '/') || undefined}
  >{link.label}</Link>)
  return <header className="site-header" data-site-header data-home={home || undefined} data-studio={studio || undefined}>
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
      <nav className="site-desktop-nav" aria-label="Main navigation">{navigation}</nav>
      <div className="site-header-actions">
        <GitHubStarButton />
        {home && <Link className="site-install" href="/getting-started" aria-label="Install the free editor"
          onClick={() => trackAction('editorSetup', 'hero')}>
          <span>Install the free editor</span><span>Free editor</span><ArrowUpRight size={15} aria-hidden="true" />
        </Link>}
        <details ref={menu} className="site-mobile-navigation" onKeyDown={event => {
          if (event.key === 'Escape' && menu.current?.open) {
            menu.current.open = false
            menu.current.querySelector('summary')?.focus()
          }
        }}>
          <summary aria-label="Menu"><Menu size={18} aria-hidden="true" /><span>Menu</span><ChevronDown size={14} aria-hidden="true" /></summary>
          <nav aria-label="Mobile navigation" onClick={() => { if (menu.current) menu.current.open = false }}>{navigation}</nav>
        </details>
      </div>
    </div>
  </header>
}
