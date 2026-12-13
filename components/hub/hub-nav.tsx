'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, Bookmark, Box, Boxes, ChevronRight, Clapperboard, Download, FileText, Folder, FolderOpen, Gamepad2, History, Home, Layers, Library, LogOut, Menu, Search, Settings, Star, X } from 'lucide-react'
import { projectHref, type HubFolder, type HubProject } from '@/lib/hub'
import { folderIndex, folderLabel } from '@/lib/hub-view'

export function HubHeader({ email, displayName }: { email: string; displayName: string }) {
  const path = usePathname()
  const query = useSearchParams()
  const search = useRef<HTMLInputElement>(null)
  const account = useRef<HTMLDetailsElement>(null)
  const name = displayName.trim() || email
  const placeholder = path.includes('/projects/') ? 'Search this project' : path.endsWith('/library') ? 'Search saved examples' : 'Search projects'
  useEffect(() => {
    function key(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        search.current?.select()
      }
      if (event.key === 'Escape' && account.current) account.current.open = false
    }
    function outside(event: PointerEvent) {
      if (account.current && !account.current.contains(event.target as Node)) account.current.open = false
    }
    document.addEventListener('keydown', key)
    document.addEventListener('pointerdown', outside)
    return () => {
      document.removeEventListener('keydown', key)
      document.removeEventListener('pointerdown', outside)
    }
  }, [])
  return <header className="hub-top">
    <div className="hub-brand-wrap">
      <button className="hub-mobile" aria-label="Open navigation" onClick={() => document.querySelector<HTMLDialogElement>('#hub-mobile-nav')?.showModal()}><Menu /></button>
      <Link href="/dashboard" className="hub-brand" aria-label="Chorono Hub"><span className="auth-mark" />chorono <span>Hub</span></Link>
    </div>
    <form className="hub-search" action={path.endsWith('/agreements') ? '/dashboard' : path} role="search">
      {['view', 'layout', 'mode', 'sort'].map(key => query.get(key) && query.get(key) !== 'home' ?
        <input key={key} type="hidden" name={key} value={query.get(key)!} /> : null)}
      <button aria-label="Search" type="submit"><Search size={18} /></button>
      <input ref={search} type="search" aria-label={placeholder} key={path + query.toString()} name="q" defaultValue={query.get('q') ?? ''} placeholder={placeholder} maxLength={120} />
      <kbd>⌘ K</kbd>
    </form>
    <details className="hub-profile" ref={account}>
      <summary aria-label="Account menu">{name.split(/[ .@_-]+/).slice(0, 2).map(word => word[0]).join('').toUpperCase()}</summary>
      <div><strong>{name}</strong>{name !== email && <p>{email}</p>}
        <form action="/auth/logout" method="post"><button className="hub-button"><LogOut size={16}/>Sign out</button></form>
      </div>
    </details>
  </header>
}

export function FolderIcon({ path }: { path: string }) {
  const Icon = ({ assets: Boxes, 'assets/2d': Layers, 'assets/3d': Box, game: Gamepad2, output: Clapperboard,
    versions: History, runtime: Settings } as Record<string, typeof Folder>)[path] ?? Folder
  return <Icon size={18} />
}

function Tree({ id, folders, active }: { id: string; folders: HubFolder[]; active: string }) {
  const { children } = folderIndex(folders)
  function branch(parent: string): ReactNode {
    return <ul>{children.get(parent)?.map(item => {
      const { path } = item
      const label = folderLabel(item)
      const link = <Link href={projectHref(id, path)} title={path} aria-current={active === path ? 'page' : undefined}>
        <FolderIcon path={path} /><span>{label}</span>
      </Link>
      return <li key={path}>{children.has(path) ? <details open={path === active || active.startsWith(path + '/') || (!active && path === 'assets')}>
        <summary><ChevronRight size={14} />{link}</summary>{branch(path)}
      </details> : <div className="hub-leaf">{link}</div>}</li>
    })}</ul>
  }
  return branch('')
}

type TreeProject = Pick<HubProject, 'id' | 'name' | 'revision'> & { folders?: HubFolder[] }
function ProjectBranch({ project, active }: { project: TreeProject; active: string }) {
  const [folders, setFolders] = useState<HubFolder[]>()
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)
  const entries = project.folders ?? folders
  async function load() {
    if (entries || busy) return
    setBusy(true)
    setError(false)
    try {
      const result = await fetch('/api/hub/projects/' + project.id + '?tree=1', { cache: 'no-store' })
      if (!result.ok) throw new Error()
      setFolders((await result.json()).data.folders)
    } catch { setError(true) }
    finally { setBusy(false) }
  }
  return <details open={!!project.folders} onToggle={e => { if (e.currentTarget.open) void load() }}>
    <summary><ChevronRight size={14} /><Link href={projectHref(project.id)} title={project.name} aria-current={project.folders && !active ? 'page' : undefined}>
      <FolderOpen size={16} /><span>{project.name}</span></Link></summary>
    {entries && <Tree id={project.id} folders={entries} active={active} />}
    {busy && <p role="status">Loading folders…</p>}
    {error && <button onClick={load}>Retry folders</button>}
  </details>
}

export function HubNav({ projects = [], active = '', children }: { projects?: TreeProject[]; active?: string; children?: ReactNode }) {
  const path = usePathname()
  const query = useSearchParams()
  const current = path === '/dashboard/agreements' ? 'agreements' : path === '/dashboard/library' ? 'library' : query.get('view') || 'projects'
  const drawer = useRef<HTMLDialogElement>(null)
  const [mobile, setMobile] = useState(false)
  useEffect(() => {
    const media = matchMedia('(max-width: 860px)')
    const change = () => setMobile(media.matches)
    change()
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])
  const body = <>
    <nav aria-label="Hub navigation">
      <h2>Workspace</h2>
      <Link href="/dashboard?view=home" aria-current={current === 'home' ? 'page' : undefined}><Home />Home</Link>
      <Link href="/dashboard" aria-current={current === 'projects' ? 'page' : undefined}><Library />My projects</Link>
      <Link href="/dashboard?view=favorites" aria-current={current === 'favorites' ? 'page' : undefined}><Star />Favorites</Link>
      <Link href="/dashboard/library" aria-current={current === 'library' ? 'page' : undefined}><Bookmark />Saved examples</Link>
      <Link href="/dashboard/agreements" aria-current={current === 'agreements' ? 'page' : undefined}><FileText />Agreements</Link>
    </nav>
    {projects.length > 0 && <section className="hub-tree" aria-label="Project tree">
      <h2>Project tree</h2>
      {projects.map(project => <ProjectBranch key={project.id + (project.folders ? '' : project.revision)} project={project} active={active} />)}
    </section>}
    <nav aria-label="Explore">
      <h2>Explore</h2>
      <Link href="/animations"><Clapperboard />Animation samples<ArrowUpRight /></Link>
      <Link href="/download"><Download />Editor downloads<ArrowUpRight /></Link>
    </nav>
  </>
  return <div className="hub-nav-column"><aside className="hub-side">
    {mobile ? <dialog id="hub-mobile-nav" ref={drawer} aria-label="Hub navigation" onClick={e => {
      if ((e.target as Element).closest('a')) drawer.current?.close()
    }}>
      <button className="hub-close" aria-label="Close navigation" onClick={() => drawer.current?.close()}><X /></button>
      {body}
    </dialog> : body}
    {children}
  </aside></div>
}
