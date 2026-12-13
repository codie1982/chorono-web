import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ChevronRight, Cloud, FolderOpen, Pencil, Search, X } from 'lucide-react'
import { HubAssetDownload, MediaPreview } from '@/components/hub/HubAssetDownload'
import { FavoriteButton, FolderActions, HubDialog, HubForm } from '@/components/hub/hub-mutations'
import { storageSize, type HubUsage } from '@/components/hub/hub-usage'
import { DeleteButton } from '@/components/hub/hub-delete'
import { searchHref } from '@/lib/hub-search'
import { assetTarget, projectTarget } from '@/lib/hub-sync'
import { HubLive } from '@/components/hub/hub-live'
import { FolderIcon, HubNav } from '@/components/hub/hub-nav'
import { HubError, Preview, ViewTools } from '@/components/hub/hub-parts'
import { filename, projectDisplay, parentFolder, projectHref, type HubProjectDetail } from '@/lib/hub'
import { browse, dateLabel, fileKind, folderLabel, linkTo, term, type Query } from '@/lib/hub-view'
import { readHub } from '@/lib/hub-server'

export default async function ProjectPage({ params, searchParams }: {
  params: { projectId: string }; searchParams: Query
}) {
  const id = params.projectId
  if (!/^[a-f0-9-]{36}$/i.test(id)) notFound()
  const resource = 'projects/' + id
  const [state, account] = await Promise.all([
    readHub<HubProjectDetail>(resource), readHub<Pick<HubUsage, 'storage' | 'version'>>('dashboard?summary=1'),
  ])
  if (state.status === 'signed-out' || account.status === 'signed-out') redirect('/login')
  if (state.status !== 'ready') return <HubError missing={state.status === 'missing'} href={state.status === 'missing' ? '/dashboard' : projectHref(id)} />

  const project = state.data
  const { folders: tree, assets, ...summary } = project
  const selected = assets.find(file => file.id === searchParams.asset)
  const folder = tree.find(item => item.path === searchParams.folder)
  const active = selected ? parentFolder(selected.path) : folder?.path ?? ''
  const missing = (!selected && searchParams.asset) || (!selected && searchParams.folder && !folder)
  const q = term(searchParams.q)
  const layout = searchParams.layout === 'list' ? 'list' : ''
  const sort = ['name', 'size'].includes(term(searchParams.sort)) ? term(searchParams.sort) : ''
  const all = searchParams.all === '1'
  const base = projectHref(id)
  const url = (changes: Record<string, string>) => linkTo(base, { folder: folder?.path, q, sort, layout, all: all ? '1' : '', ...changes })
  const { folders, files, children, counts, byPath, displayPath, recent } = browse(project, active, q, sort, all)
  const ancestors = active.split('/').filter(Boolean).map((_, index, steps) => steps.slice(0, index + 1).join('/'))
  const activeFolder = byPath.get(active)
  const path = selected?.path ?? active
  const move = <HubDialog key={'move:' + path} label="Rename or move" icon={<Pencil size={16} />}>
    <HubForm kind="move" project={summary} folders={tree} path={path} />
  </HubDialog>
  const count = active ? (counts.get(active) ?? 0) : project.assetCount
  const storage = account.status === 'ready' ? account.data.storage : undefined
  return <>
    <HubNav projects={[{ id, name: project.name, revision: project.revision, folders: tree }]} active={active}>
      <HubLive resource="dashboard" version={account.status === 'ready' ? account.data.version : ''}
        projects={[{ id, revision: project.revision }]} openProject={id} />
      <div className="hub-space" aria-live="polite">
        <span><Cloud size={16} />This project · {storageSize(project.byteCount)}</span>
        {storage && <>
          <progress max={Math.max(1, storage.limitBytes)} value={Math.min(storage.limitBytes, storage.usedBytes + storage.reservedBytes)} aria-label="Account storage" />
          <span>{storageSize(storage.availableBytes)} of {storageSize(storage.limitBytes)} available</span>
        </>}
      </div>
    </HubNav>
    <section className="hub-content">
      <nav className="hub-crumbs" aria-label="Folder path">
        <Link href="/dashboard">My projects</Link>
        <ChevronRight /><Link href={base}>{project.name}</Link>
        {ancestors.map(step => <span key={step}><ChevronRight />
          <Link href={projectHref(id, step)}>{byPath.has(step) ? folderLabel(byPath.get(step)!) : filename(step)}</Link></span>)}
      </nav>
      {missing && <p role="status" className="hub-query">This item moved or is no longer available. <Link href={base}>Open project</Link></p>}
      {selected ? <>
        <header className="hub-heading">
          <div><h1>{filename(selected.path)}</h1><p>{fileKind(selected.path).type} · {storageSize(selected.size)}</p></div>
          <div className="hub-actions">
            {move}
            <HubAssetDownload project={id} asset={selected} />
            {selected.id !== project.exampleAssetId &&
              <DeleteButton target={assetTarget(project, selected, url({ folder: active }))} />}
            <Link href={url({})} className="hub-button hub-icon-button" aria-label="Close file details"><X size={18} /></Link>
          </div>
        </header>
        <section className="hub-inspector">
          <div className="hub-cover"><MediaPreview key={selected.id} project={id} asset={selected}>
            <Preview project={id} file={selected} />
          </MediaPreview></div>
          <div className="hub-properties"><h2>File information</h2>
            <dl><dt>Location</dt><dd><Link href={projectHref(id, active)}>{displayPath(active)}</Link></dd>
              <dt>Size</dt><dd>{storageSize(selected.size)} ({selected.size.toLocaleString('en')} bytes)</dd>
              <dt>Format</dt><dd>{fileKind(selected.path).extension || 'Unknown'}</dd>
              <dt>Added</dt><dd>{dateLabel(selected.createdAt)}</dd>
              <dt>Storage</dt><dd>In cloud</dd>
              {selected.id === project.exampleAssetId && <><dt>Library source</dt><dd>This file can only be deleted with its project.</dd></>}
            </dl>
          </div>
        </section>
      </> : <>
        <header className="hub-heading">
          <div>
            <h1>{activeFolder ? folderLabel(activeFolder) : project.name}</h1>
            <p>{projectDisplay(project).label} · {count} {count === 1 ? 'file' : 'files'}
              {!active && ' · ' + storageSize(project.byteCount)}</p>
            {!active && project.description && <p>{project.description}</p>}
            {!active && project.scene && <p>{project.scene.width} × {project.scene.height} · {project.scene.frameRate} FPS · {project.scene.durationMs / 1000} s</p>}
          </div>
          <div className="hub-actions">
            {!active && <>
              <FavoriteButton project={summary} />
              <HubDialog label="Edit project" icon={<Pencil size={16} />}><HubForm kind="edit" project={summary} /></HubDialog>
            </>}
            {activeFolder && !activeFolder.system && move}
            <FolderActions storage={storage} key={'folder-actions:' + active} project={{ ...summary, folders: tree }} folder={active} />
            {!active && <DeleteButton target={projectTarget(project, '/dashboard')} />}
          </div>
        </header>
        <div className="hub-context">
          <span><Cloud size={16} />In cloud</span>
          <span>Updated {dateLabel(project.updatedAt)}</span>
          <Link className="hub-text" href={'/dashboard/assets?projectId=' + id}>All project assets</Link>
          <Link className="hub-text" href={searchHref({ scope: 'assets', projectId: id, q, path: active ? active + '/' : '' })}>
            <Search size={15} aria-hidden />Search {active ? 'folder' : 'project'} assets</Link>
          <Link className="hub-text" href="/dashboard/storage">Account storage</Link>
        </div>
        {q && <p className="hub-query">Results for “{q}” <Link href={url({ q: '' })}>Clear search</Link></p>}
        {folders.length > 0 && <section className="hub-section">
          <div className="hub-row"><h2>{q ? 'Matching folders' : active ? 'Subfolders' : 'Project folders'} <small>{folders.length}</small></h2></div>
          <div className="hub-folders">
            {folders.map(item => {
              const count = counts.get(item.path) ?? 0
              const sub = children.get(item.path)?.length ?? 0
              return <Link key={item.path} href={projectHref(id, item.path)} title={item.path}>
                <i><FolderIcon path={item.path} /></i>
                <div><h3>{folderLabel(item)}</h3>
                  <span>{count} {count === 1 ? 'file' : 'files'}{sub > 0 && ' · ' + sub + (sub === 1 ? ' folder' : ' folders')}</span>
                  {q && <span>{displayPath(item.path)}</span>}
                </div><ChevronRight size={15} />
              </Link>
            })}
          </div>
        </section>}
        <section className="hub-section">
          <div className="hub-row hub-divider">
            <h2>{q ? 'Matching files' : recent ? 'Recent files' : all ? 'All files' : 'Files'} <small>{files.length}</small>
              {!q && (!active || children.has(active)) && <Link href={url({ all: all ? '' : '1' })} className="hub-text">
                {all ? active ? 'This folder only' : 'Recent' : active ? 'Include subfolders' : 'All (' + count + ')'}
              </Link>}
            </h2>
            <ViewTools layout={layout} sort={sort} url={url} />
          </div>
          {files.length ? <div className={'hub-cards hub-files ' + layout}>{files.map(file => {
            const { type, extension } = fileKind(file.path)
            const location = displayPath(parentFolder(file.path))
            return <article className="hub-card" key={file.id}>
              <Link href={url({ asset: file.id })} title={file.path}>
                <div className="hub-cover"><Preview project={id} file={file} /></div>
                <div className="hub-info">
                  <h3>{filename(file.path)}</h3>
                  <span>{type} · {storageSize(file.size)}</span>
                  <span title={location}>{location}</span>
                  <div className="hub-meta"><span><Cloud size={14}/>In cloud</span><span>{extension}</span></div>
                </div>
              </Link>
              {file.id !== project.exampleAssetId && <DeleteButton compact target={assetTarget(project, file)} />}
            </article>
          })}</div> : <div className="hub-empty"><FolderOpen />
            <h2>{q ? 'No matching files' : active && !all ? 'No files directly in this folder' : 'No files yet'}</h2>
            {!q && <p>Choose Add content to upload a file to an editable folder.</p>}
          </div>}
        </section>
      </>}
    </section>
  </>
}
