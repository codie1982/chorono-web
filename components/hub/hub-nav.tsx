'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { ArrowUpRight, Bookmark, Clapperboard, Download, FolderOpen, Star } from 'lucide-react'

export function HubNav() {
  const path = usePathname()
  const search = useSearchParams()
  const library = path === '/dashboard/library'
  const favorites = path === '/dashboard' && search.get('view') === 'favorites'
  return <nav aria-label="Hub navigation">
    <Link href="/dashboard" className="hub-nav-link" aria-current={!favorites && !library ? 'page' : undefined}><FolderOpen size={18} />My projects</Link>
    <Link href="/dashboard?view=favorites" className="hub-nav-link" aria-current={favorites ? 'page' : undefined}><Star size={18} />Favorites</Link>
    <Link href="/dashboard/library" className="hub-nav-link" aria-current={library ? 'page' : undefined}><Bookmark size={18} />My library</Link>
    <div className="hub-nav-rule" />
    <Link href="/animations" className="hub-nav-link"><Clapperboard size={18} />Animation samples<ArrowUpRight className="hub-external" size={14} /></Link>
    <Link href="/download" className="hub-nav-link"><Download size={18} />Editor downloads<ArrowUpRight className="hub-external" size={14} /></Link>
  </nav>
}
