'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowUpRight, Bookmark, Box, Boxes, ChevronDown, ChevronRight, Clapperboard, Compass,
  Download, Files, FileText, Folder, FolderOpen, FolderTree, Gamepad2, HardDrive, History,
  Home, Layers, LayoutGrid, Library, LogOut, Menu, Newspaper, PanelLeftClose, PanelLeftOpen,
  Search, Settings, Star, UserCircle2, X,
} from 'lucide-react'
import { projectHref, type HubFolder, type HubProject } from '@/lib/hub'
import { folderIndex, folderLabel } from '@/lib/hub-view'
import { searchPath } from '@/lib/hub-search'

const preferenceKey = 'chorono.hub.collapsed'
const NavPreferences = createContext<{
  collapsed: string[]
  toggle: (id: string, reveal?: boolean) => void
} | null>(null)

export function HubShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState<string[]>([])
  useEffect(() => {
    try { setCollapsed(localStorage.getItem(preferenceKey)?.split(',').filter(Boolean) ?? []) }
    catch { /* Storage is optional. */ }
  }, [])

  function toggle(id: string, reveal = false) {
    const next = reveal ? collapsed.filter(key => key !== 'sidebar' && key !== id)
      : collapsed.includes(id) ? collapsed.filter(key => key !== id) : [...collapsed, id]
    setCollapsed(next)
    try { localStorage.setItem(preferenceKey, next.join(',')) } catch { /* Keep the in-memory preference. */ }
  }

  return <NavPreferences.Provider value={{ collapsed, toggle }}>
    <div className="hub" data-compact={collapsed.includes('sidebar')}>{children}</div>
  </NavPreferences.Provider>
}

export function HubHeader({ email, displayName }: { email: string; displayName: string }) {
  const path = usePathname()
  const query = useSearchParams()
  const { collapsed, toggle } = useContext(NavPreferences)!
  const compact = collapsed.includes('sidebar')
  const action = compact ? 'Expand sidebar' : 'Collapse sidebar'
  const search = useRef<HTMLInputElement>(null)
  const account = useRef<HTMLDetailsElement>(null)
  const name = displayName.trim() || email
  const assets = path === '/dashboard/assets'
  const searching = path === searchPath
  const local = path.includes('/projects/') || path.endsWith('/library')
  const favorites = query.get('view') === 'favorites'
  const placeholder = assets ? 'Search assets or projects' : path.includes('/projects/') ? 'Search this project'
    : path.endsWith('/library') ? 'Search saved examples' : favorites ? 'Search favorite projects' : 'Search projects and assets'
  useEffect(() => {
    function key(event: KeyboardEvent) {
      if (!document.querySelector('dialog[open]') && (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        const field = search.current ?? document.querySelector<HTMLInputElement>('#workspace-query')
        field?.focus()
        field?.select()
      }
      if (event.key === 'Escape' && account.current?.open) {
        account.current.open = false
        account.current.querySelector('summary')?.focus()
      }
    }
    function outside(event: PointerEvent) {
      if (account.current && !account.current.contains(event.target as Node)) account.current.open = false
    }
    const signedOut = (event: StorageEvent) => {
      if (event.key === 'chorono.signed-out' && event.newValue) window.location.replace('/login')
    }
    const restore = (event: PageTransitionEvent) => { if (event.persisted) window.location.reload() }
    window.addEventListener('storage', signedOut)
    window.addEventListener('pageshow', restore)
    document.addEventListener('keydown', key)
    document.addEventListener('pointerdown', outside)
    return () => {
      window.removeEventListener('storage', signedOut)
      window.removeEventListener('pageshow', restore)
      document.removeEventListener('keydown', key)
      document.removeEventListener('pointerdown', outside)
    }
  }, [])
  return <header className={searching ? 'hub-top hub-search-top' : 'hub-top'}>
    <div className="hub-brand-wrap">
      <button type="button" className="hub-sidebar-toggle" aria-controls="hub-navigation"
        aria-label={action} title={action} aria-expanded={!compact} onClick={() => toggle('sidebar')}>
        {compact ? <PanelLeftOpen size={19} aria-hidden /> : <PanelLeftClose size={19} aria-hidden />}
      </button>
      <button type="button" className="hub-mobile" aria-haspopup="dialog" aria-label="Open navigation" onClick={() => document.querySelector<HTMLDialogElement>('#hub-mobile-nav')?.showModal()}><Menu /></button>
      <Link href="/dashboard" className="hub-brand" aria-label="Chorono Hub"><span className="auth-mark" />chorono <span>Hub</span></Link>
    </div>
    {searching ? <nav className="hub-crumbs find-crumb" aria-label="Workspace">
      <Link href="/dashboard">Workspace</Link><ChevronRight size={15} aria-hidden />Search
    </nav> : <form className="hub-search" action={local ? path : searchPath} role="search">
      {assets && <input type="hidden" name="scope" value="assets" />}
      {favorites && !local && !assets && <><input type="hidden" name="scope" value="projects" /><input type="hidden" name="favorite" value="true" /></>}
      {(assets ? ['kind', 'sort', 'projectId'] : local ? ['layout', 'sort', 'folder', 'all'] : ['mode', 'sort']).map(key => query.get(key) && query.get(key) !== 'home' ?
        <input key={key} type="hidden" name={key} value={query.get(key)!} /> : null)}
      <button aria-label="Search" type="submit"><Search size={18} /></button>
      <input ref={search} type="search" aria-label={placeholder} key={path + query.toString()} name="q" defaultValue={query.get('q') ?? ''} placeholder={placeholder} maxLength={120} />
      <kbd>⌘ K</kbd>
    </form>}
    <details className="hub-profile" ref={account}>
      <summary aria-label="Account menu">{name.split(/[ .@_-]+/).slice(0, 2).map(word => word[0]).join('').toUpperCase()}</summary>
      <div><strong>{name}</strong>{name !== email && <p>{email}</p>}
        <Link className="hub-button" href="/dashboard/account" onClick={() => { if (account.current) account.current.open = false }}>
          <Settings size={16} aria-hidden />Account settings
        </Link>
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

type Group = {
  id: string
  label: string
  icon: typeof Home
  links: [key: string, href: string, label: string, icon: typeof Home][]
}
const workspace: Group = {
  id: 'workspace', label: 'Workspace', icon: LayoutGrid,
  links: [
    ['home', '/dashboard?view=home', 'Home', Home],
    ['search', searchPath, 'Search', Search],
    ['projects', '/dashboard', 'My projects', Library],
    ['assets', '/dashboard/assets', 'All assets', Files],
    ['favorites', '/dashboard?view=favorites', 'Favorites', Star],
    ['library', '/dashboard/library', 'Saved examples', Bookmark],
  ],
}
const explore: Group = {
  id: 'explore', label: 'Explore', icon: Compass,
  links: [
    ['blog', '/blog', 'News & blog', Newspaper],
    ['animations', '/animations', 'Animation samples', Clapperboard],
    ['download', '/download', 'Editor downloads', Download],
  ],
}
const account: Group = {
  id: 'account', label: 'Account', icon: UserCircle2,
  links: [
    ['storage', '/dashboard/storage', 'Storage', HardDrive],
    ['account', '/dashboard/account', 'Account settings', Settings],
    ['agreements', '/dashboard/agreements', 'Agreements', FileText],
  ],
}

function LinkGroup({ group, current }: { group: Group; current: string }) {
  const { collapsed, toggle } = useContext(NavPreferences)!
  const { id, label, icon: Icon, links } = group
  const open = !collapsed.includes(id)
  return <nav className="hub-group" aria-label={label}>
    <button type="button" className="hub-group-heading" aria-expanded={open}
      aria-controls={'hub-links-' + id} onClick={() => toggle(id)}>
      <Icon size={16} aria-hidden />{label}<ChevronDown size={15} aria-hidden />
    </button>
    <div className="hub-links" id={'hub-links-' + id} data-folded={!open}>
      {links.map(([key, href, name, LinkIcon]) => <Link key={key} href={href}
        title={name} aria-label={name} aria-current={current === key ? 'page' : undefined}>
        <LinkIcon size={18} aria-hidden /><span>{name}</span>
        {id === 'explore' && <ArrowUpRight size={14} aria-hidden />}
      </Link>)}
    </div>
  </nav>
}

export function HubNav({ projects = [], active = '', children }: { projects?: TreeProject[]; active?: string; children?: ReactNode }) {
  const path = usePathname()
  const query = useSearchParams()
  const view = query.get('view')
  const current = path === '/dashboard' ? (view === 'favorites' || view === 'home' ? view : 'projects') : path.split('/')[2]
  const sidebar = useRef<HTMLElement>(null)
  const drawer = useRef<HTMLDialogElement>(null)
  const [mobile, setMobile] = useState(false)
  useEffect(() => {
    const media = matchMedia('(max-width: 860px)')
    const change = () => setMobile(media.matches)
    change()
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])
  const { collapsed, toggle } = useContext(NavPreferences)!
  const rail = !mobile && collapsed.includes('sidebar')
  const treeOpen = !rail && !collapsed.includes('tree')
  useEffect(() => {
    // On short displays keep the active shortcut in view without moving the page.
    const list = sidebar.current
    const item = list?.querySelector('.hub-links a[aria-current="page"]')
    if (mobile || !list || !item) return
    const bounds = list.getBoundingClientRect()
    const { top, bottom } = item.getBoundingClientRect()
    if (top < bounds.top) list.scrollTop += top - bounds.top - 8
    if (bottom > bounds.bottom) list.scrollTop += bottom - bounds.bottom + 8
  }, [current, rail, mobile])

  const body = <div id="hub-navigation">
    <LinkGroup group={workspace} current={current} />
    {projects.length > 0 && <section className="hub-group" aria-label="Project tree">
      <button type="button" className="hub-group-heading hub-tree-toggle" aria-label="Project tree"
        title="Project tree" aria-expanded={treeOpen} aria-controls="hub-project-tree" onClick={() => toggle('tree', rail)}>
        <FolderTree size={rail ? 18 : 16} aria-hidden /><span>Project tree</span><ChevronDown size={15} aria-hidden />
      </button>
      <div id="hub-project-tree" className="hub-tree" hidden={!treeOpen}>
        {projects.map(project => <ProjectBranch key={project.id + (project.folders ? '' : project.revision)} project={project} active={active} />)}
      </div>
    </section>}
    <LinkGroup group={explore} current={current} />
    <LinkGroup group={account} current={current} />
  </div>
  return <div className="hub-nav-column"><aside ref={sidebar} className="hub-side" aria-label="Hub navigation">
    {mobile ? <dialog id="hub-mobile-nav" ref={drawer} aria-label="Hub navigation" onClick={e => {
      if ((e.target as Element).closest('a')) drawer.current?.close()
    }}>
      <div className="hub-drawer-header">Navigation
        <button type="button" className="hub-close" aria-label="Close navigation" onClick={() => drawer.current?.close()}><X aria-hidden /></button>
      </div>
      {body}
    </dialog> : body}
    {children}
  </aside></div>
}
