import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ArrowLeft, ChevronRight, UploadCloud, Download, File, Folder, FolderOpen, Image, Pencil, Search, X } from 'lucide-react'
import { HubAssetDownload } from '@/components/hub/HubAssetDownload'
import { FavoriteButton, FolderActions, HubForm } from '@/components/hub/hub-mutations'
import {
  assetHref, assetLimit, filename, fileSize, folderName, modeLabels, parentFolder, projectHref,
  type HubFolder, type HubProjectDetail,
} from '@/lib/hub'
import { readHub } from '@/lib/hub-server'

const byPath = (a: { path: string }, b: { path: string }) => a.path.localeCompare(b.path, 'en', { numeric: true })
const label = (folder: HubFolder) => folder.system ? folderName(folder.path) : filename(folder.path)

function FolderTree({ id, tree, active, group = '' }: {
  id: string; tree: Map<string, HubFolder[]>; active: string; group?: string;
}) {
  const branch = tree.get(group)
  if (!branch?.length) return null
  return <ul>{branch.map(folder => {
    const path = folder.path
    const children = tree.has(path)
    const selected = path === active
    const item = <Link href={projectHref(id, path)} aria-current={selected ? 'page' : undefined}>
      {selected ? <FolderOpen size={16} /> : <Folder size={16} />}<span>{label(folder)}</span>
    </Link>
    return <li key={path}>{children ? <details open={selected || active.startsWith(path + '/') || (path === 'assets' && !active)}>
      <summary><ChevronRight size={14} aria-hidden="true" />{item}</summary>
      <FolderTree id={id} tree={tree} active={active} group={path} />
    </details> : <div className="hub-tree-leaf">{item}</div>}</li>
  })}</ul>
}

export default async function ProjectPage({ params, searchParams }: {
  params: { projectId: string }; searchParams: { folder?: string; asset?: string; q?: string };
}) {
  if (!/^[a-f0-9-]{36}$/i.test(params.projectId)) notFound()
  const state = await readHub<HubProjectDetail>('projects/' + params.projectId)
  if (state.status === 'signed-out') redirect('/login')
  if (state.status === 'missing') notFound()
  if (state.status !== 'ready') return <section className="hub-error-panel" role="status">
    <h1>Project is temporarily unavailable</h1><Link href="/dashboard" className="hub-button">Back to projects</Link>
  </section>
  const project = state.data
  const folder = searchParams.folder ? project.folders.find(item => item.path === searchParams.folder) : undefined
  const selectedAsset = searchParams.asset ? project.assets.find(item => item.id === searchParams.asset) : undefined
  if ((searchParams.folder && !folder) || (searchParams.asset && !selectedAsset)) notFound()
  const active = selectedAsset ? parentFolder(selectedAsset.path) : folder?.path ?? ''
  const activeFolder = project.folders.find(item => item.path === active)
  const query = typeof searchParams.q === 'string' ? searchParams.q.trim().slice(0, 120) : ''
  const tree = new Map<string, HubFolder[]>()
  for (const item of [...project.folders].sort(byPath)) {
    const parent = parentFolder(item.path)
    const children = tree.get(parent) ?? []
    children.push(item)
    tree.set(parent, children)
  }
  const matches = (path: string) => (!active || path.startsWith(active + '/')) && path.toLowerCase().includes(query.toLowerCase())
  const folders = query ? [...project.folders].filter(item => matches(item.path)).sort(byPath) : tree.get(active) ?? []
  const assets = [...project.assets].filter(item => query ? matches(item.path) : parentFolder(item.path) === active).sort(byPath)
  const ancestors = active.split('/').filter(Boolean).map((_, index, steps) => steps.slice(0, index + 1).join('/'))
  const total = project.assetCount

  return <>
    <Link className="hub-back" href="/dashboard"><ArrowLeft size={16} />My projects</Link>
    <header className="hub-heading hub-project-heading">
      <div><h1>{project.name}</h1>
        {project.description && <p>{project.description}</p>}
        <div className="hub-project-modes">{project.modes.map(mode => <span key={mode}>{modeLabels[mode]}</span>)}
          <span>{total} {total === 1 ? 'file' : 'files'} · {fileSize(project.byteCount)}</span></div>
      </div>
      <div className="hub-actions hub-disclosures">
        <FavoriteButton project={project} />
        <details>
          <summary className="hub-button"><Pencil size={16} />Edit project</summary>
          <div className="hub-popover"><HubForm kind="edit" project={project} /></div>
        </details>
      </div>
    </header>
    <div className="hub-browser">
      <aside className="hub-tree" aria-label="Project folders">
        <h2>Folders</h2>
        <Link href={projectHref(project.id)} aria-current={!active ? 'page' : undefined} className="hub-tree-root">
          <FolderOpen size={17} /> Project contents
        </Link>
        <FolderTree id={project.id} tree={tree} active={active} />
      </aside>
      <div className="hub-directory">
        <nav className="hub-crumbs" aria-label="Folder path">
          <Link href={projectHref(project.id)}>Contents</Link>
          {ancestors.map(path => <span key={path}><ChevronRight size={15} />
            <Link href={projectHref(project.id, path)} aria-current={path === active ? 'location' : undefined}>
              {label(project.folders.find(item => item.path === path) ?? { path, system: false, writable: false })}
            </Link>
          </span>)}
        </nav>
        <div className="hub-directory-tools">
          <form className="hub-search" action={projectHref(project.id)} method="get">
            {active && <input type="hidden" name="folder" value={active} />}
            <label><span className="hub-sr">Search files and folders</span>
              <Search size={17} /><input name="q" type="search" defaultValue={query} placeholder="Search contents" maxLength={120} /></label>
            <button type="submit" className="hub-button">Search</button>
          </form>
          {activeFolder?.writable && <FolderActions key={active + (selectedAsset?.id ?? "")} project={project} folder={active} />}
        </div>
        {!query && !selectedAsset && (!active && total === 0 || !!active && !folders.length && !assets.length) &&
          <section className="hub-empty hub-file-empty">
            <span className="hub-empty-icon"><UploadCloud size={22} /></span>
            <div>
              <h2>{active ? 'This folder is empty' : 'Add the first file to this project'}</h2>
              <p>{activeFolder?.writable ? 'Upload a file or create a subfolder to organize your assets.'
                : active ? 'Choose an asset folder to upload and organize files.'
                : 'Start in Raw for shared references, or choose a folder for 2D, 3D, or game assets.'}</p>
              {!activeFolder?.writable && <Link className="hub-button" href={projectHref(project.id, 'assets/raw')}>Open Raw<ChevronRight size={16} /></Link>}
            </div>
          </section>}
        {activeFolder && !activeFolder.system && !selectedAsset && <details className="hub-folder-edit">
          <summary className="hub-button"><Pencil size={16} />Rename or move this folder</summary>
          <HubForm key={active} kind="move" project={project} path={active} folders={project.folders} />
        </details>}
        {query && <p className="hub-muted" role="status">{folders.length + assets.length} {folders.length + assets.length === 1 ? 'result' : 'results'} for “{query}”</p>}
        {folders.length > 0 && <ul className="hub-folders" aria-label="Folders">{folders.map(item => <li key={item.path}>
          <Link href={projectHref(project.id, item.path)}><Folder size={20} /><span>{label(item)}</span><ChevronRight size={15} /></Link>
        </li>)}</ul>}
        {assets.length > 0 && <ul className="hub-files" aria-label="Files">{assets.map(item => <li key={item.id}>
          <Link href={projectHref(project.id, parentFolder(item.path), item.id)} aria-current={item.id === selectedAsset?.id ? 'true' : undefined}>
            {item.imageType ? <Image size={20} /> : <File size={20} />}<span>{filename(item.path)}{query && <small>{parentFolder(item.path)}</small>}</span>
            <span className="hub-muted">{fileSize(item.size)}</span><ChevronRight size={15} />
          </Link>
        </li>)}</ul>}
      </div>
      {selectedAsset && <aside className="hub-file-detail" aria-labelledby="hub-file-title">
        <div className="hub-detail-title">
          <h2 id="hub-file-title">{filename(selectedAsset.path)}</h2>
          <Link className="hub-button hub-icon-button" href={projectHref(project.id, active)} aria-label="Close file details"><X size={19} /></Link>
        </div>
        {selectedAsset.imageType && selectedAsset.size <= assetLimit
          // This resource requires the browser's Hub session and must not go through Next.js image optimization.
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={assetHref(project.id, selectedAsset.id, true)} alt={filename(selectedAsset.path)} />
          : <div className="hub-unavailable-preview"><File size={42} strokeWidth={1.25} /></div>}
        <dl><dt>Location</dt><dd>{selectedAsset.path}</dd><dt>Size</dt><dd>{fileSize(selectedAsset.size)}</dd>
          <dt>Added</dt><dd><time dateTime={selectedAsset.createdAt}>{new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(selectedAsset.createdAt))}</time></dd></dl>
        <HubAssetDownload project={project.id} asset={selectedAsset} />
        <details key={selectedAsset.path} className="hub-folder-edit">
          <summary className="hub-button"><Pencil size={16} />Rename or move</summary>
          <HubForm key={selectedAsset.id + selectedAsset.path} kind="move" project={project} path={selectedAsset.path} folders={project.folders} />
        </details>
      </aside>}
    </div>
  </>
}
