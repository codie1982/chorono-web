'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight, BookOpen, Box, ChevronDown, Code2, Download, Film, Layers,
  Menu, Monitor, MousePointer2, Play, Sparkles, Terminal, X,
} from 'lucide-react'
import { ANIMATION_SKILLS_PATH, showcaseCollectionHref } from '@/lib/animation-library/routes'
import { documentationSections } from '@/lib/documentation/sections'
import { DOWNLOAD_PATH, STUDIO_LABEL } from '@/lib/site'
import { GitHubStarButton } from './GitHubStarButton'

const groups = [
  {
    id: 'studio',
    label: 'Studio',
    paths: ['/motion-graphics-software', '/3d-animation-software', '/3d-rendering-software', '/product-modes'],
    links: [
      { href: '/motion-graphics-software', label: '2D Animation', description: 'Animate text, shapes and editable motion graphics.', icon: Layers },
      { href: '/3d-animation-software', label: '3D Animation', description: 'Model, pose and animate in the 3D workspace.', icon: Box },
      { href: '/3d-rendering-software', label: 'Chorono Render', description: 'Review cameras and render frames or sequences.', icon: Film },
      { href: '/product-modes', label: 'Studio workspaces', description: 'Explore the tools in a Chorono project.', icon: Monitor },
    ],
  },
  {
    id: 'animations',
    label: 'Animations',
    paths: ['/animations'],
    links: [
      { href: '/animations', label: 'Animation library', description: 'Watch and download editable projects.', icon: Play },
      { href: showcaseCollectionHref('style-animations'), label: 'Motion studies', description: 'Explore titles, transitions and visual styles.', icon: Layers },
      { href: showcaseCollectionHref('interactive-web'), label: 'Interactive web', description: 'Try animations that respond to input.', icon: MousePointer2 },
      { href: showcaseCollectionHref('long-form'), label: 'Short films', description: 'Watch longer scenes and shot sequences.', icon: Film },
    ],
  },
  {
    id: 'docs',
    label: 'Docs',
    paths: ['/docs', '/getting-started'],
    links: [
      { href: '/docs', label: 'Documentation', description: 'Browse the Chorono handbook.', icon: BookOpen },
      { href: '/getting-started', label: 'Getting started', description: 'Set up Chorono and make your first animation.', icon: Sparkles },
      ...documentationSections.filter(section => section.primary).map(section => ({
        href: '/docs/' + section.slug,
        label: section.label,
        description: section.description,
        icon: section.id === 'runtime' ? Code2 : BookOpen,
      })),
    ],
  },
  {
    id: 'agent-skills',
    label: 'Agent Skills',
    paths: ['/agent-skills'],
    links: [
      { href: '/agent-skills', label: 'Install agent skills', description: 'Add Chorono skills to Claude Code or Codex.', icon: Terminal },
      { href: '/docs/ai/mcp', label: 'Connect with MCP', description: 'Connect your agent to the editor.', icon: Code2 },
      { href: ANIMATION_SKILLS_PATH, label: 'Prompt examples', description: 'Try a prompt with an editable scene.', icon: Sparkles },
    ],
  },
] as const

/** Shared navigation with the same links and disclosure controls at every width. */
export function SiteHeader() {
  const pathname = usePathname()
  const header = useRef<HTMLElement>(null)
  const mobileToggle = useRef<HTMLButtonElement>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openGroup, setOpenGroup] = useState<string | null>(null)

  const close = () => {
    setOpenGroup(null)
    setMobileOpen(false)
  }

  useEffect(close, [pathname])
  useEffect(() => {
    if (!mobileOpen && !openGroup) return
    const dismiss = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) close()
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [mobileOpen, openGroup])

  return <header className="site-header" data-site-header ref={header}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close() }}
    onKeyDown={event => {
      if (event.key !== 'Escape') return
      if (openGroup) {
        setOpenGroup(null)
        document.getElementById('site-nav-trigger-' + openGroup)?.focus()
      } else if (mobileOpen) {
        setMobileOpen(false)
        mobileToggle.current?.focus()
      }
    }}>
    <div className="site-header-inner">
      <Link className="site-brand" href="/" aria-label="Chorono home" onClick={close}>
        <img src="/icon.svg" width={40} height={40} alt="" />
        <span>CHORONO<small>{STUDIO_LABEL}</small></span>
      </Link>
      <button ref={mobileToggle} className="site-mobile-toggle" type="button" aria-controls="site-navigation" aria-expanded={mobileOpen}
        onClick={() => { if (mobileOpen) close(); else setMobileOpen(true) }}>
        {mobileOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />} Menu
      </button>
      <nav id="site-navigation" className="site-navigation" aria-label="Main navigation" data-open={mobileOpen || undefined}>
        <ul className="site-nav-list" role="list">
          <li><Link className="site-nav-control site-nav-download" href={DOWNLOAD_PATH} aria-current={pathname === DOWNLOAD_PATH ? 'page' : undefined} onClick={close}>
            <Download size={16} aria-hidden="true" /> Download
          </Link></li>
          {groups.map(group => {
            const expanded = openGroup === group.id
            const active = group.paths.some(path => pathname === path || pathname.startsWith(path + '/'))
            return <li key={group.id}>
              <button className="site-nav-control" type="button" id={'site-nav-trigger-' + group.id} aria-controls={'site-nav-panel-' + group.id}
                aria-expanded={expanded} data-active={active || undefined} onClick={() => setOpenGroup(expanded ? null : group.id)}>
                {group.label}<ChevronDown size={15} aria-hidden="true" />
              </button>
              <ul className="site-nav-panel" id={'site-nav-panel-' + group.id} aria-labelledby={'site-nav-trigger-' + group.id}
                role="list" data-wide={group.links.length > 3 || undefined} hidden={!expanded}>
                {group.links.map(({ href, label, description, icon: Icon }) => <li key={href}>
                  <Link href={href} aria-current={pathname === href ? 'page' : undefined} aria-label={label} onClick={close}>
                    <span className="site-nav-icon"><Icon size={17} aria-hidden="true" /></span>
                    <span><strong>{label}</strong><small>{description}</small></span>
                    <ArrowUpRight className="site-nav-arrow" size={15} aria-hidden="true" />
                  </Link>
                </li>)}
              </ul>
            </li>
          })}
          <li><Link className="site-nav-control" href="/blog" data-active={pathname.startsWith('/blog/') || undefined}
            aria-current={pathname === '/blog' ? 'page' : undefined} onClick={close}>Blog</Link></li>
        </ul>
      </nav>
      <GitHubStarButton />
    </div>
  </header>
}
