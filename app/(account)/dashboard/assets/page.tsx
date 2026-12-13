import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowUpRight, Box, File, FileImage, Files, Film, Folder, HardDrive, Music, SlidersHorizontal, Type, Video } from 'lucide-react'
import { HubNav } from '@/components/hub/hub-nav'
import { DeleteButton } from '@/components/hub/hub-delete'
import { searchHref } from '@/lib/hub-search'
import { projectVersions } from '@/lib/hub-sync'
import { HubLive } from '@/components/hub/hub-live'
import { HubError, Pagination, ViewTools } from '@/components/hub/hub-parts'
import { readHub } from '@/lib/hub-server'
import { projectHref } from '@/lib/hub'
import { assetKinds, assetPageLimit, assetQuery, storageSize, type AssetKind } from '@/lib/hub-storage'
import { dateLabel, type Query } from '@/lib/hub-view'
import type { HubUsage } from '@/components/hub/hub-usage'

export const metadata = { title: 'All assets' }
type Asset = {
  projectId: string; projectName: string; revision: number; assetId: string; name: string
  kind: AssetKind; size: number; path: string; createdAt: string
}
const icons = { images: FileImage, models: Box, video: Video, audio: Music, fonts: Type, scenes: Film, other: File }

function AssetCard({ file, returnTo }: { file: Asset; returnTo?: string }) {
  const Icon = icons[file.kind] ?? File
  return <article className="asset-card">
    <Link href={projectHref(file.projectId, '', file.assetId)} className="asset-open" title={file.path}>
      <span className="asset-symbol" data-kind={file.kind}><Icon aria-hidden /></span>
      <span className="asset-name"><strong>{file.name}</strong><span>{assetKinds[file.kind]}</span></span>
      <time dateTime={file.createdAt}>{dateLabel(file.createdAt)}</time>
      <span className="asset-bytes">{storageSize(file.size)}</span>
      <ArrowUpRight size={17} aria-hidden />
    </Link>
    <div className="asset-actions">
      <Link className="asset-owner" href={projectHref(file.projectId)}><Folder size={15} aria-hidden /><span>{file.projectName}</span></Link>
      <DeleteButton compact target={{ kind: 'asset', projectId: file.projectId, projectName: file.projectName,
        revision: file.revision, assetId: file.assetId, path: file.path, bytes: file.size, returnTo }} />
    </div>
  </article>
}

export default async function AssetsPage({ searchParams }: { searchParams: Query }) {
  const { q, sort, kind, projectId, layout, resource, page, url, error } = assetQuery(searchParams)
  const [assets, usage] = await Promise.all([
    error ? null : readHub<{ items: Asset[]; more: boolean }>(resource),
    readHub<Pick<HubUsage, 'storage' | 'version'>>('dashboard?summary=1'),
  ])
  if (assets?.status === 'signed-out' || usage.status === 'signed-out') redirect('/login')
  if (assets && assets.status !== 'ready') return <HubError href={url({})} />
  const { items = [], more = false } = assets?.data ?? {}
  return <>
    <HubNav><HubLive resource="dashboard" projects={projectVersions(items)} version={usage.status === 'ready' ? usage.data.version : ''} /></HubNav>
    <section className="hub-content">
      <header className="hub-heading">
        <div><h1>{projectId ? 'Project assets' : 'All assets'}</h1>
          <p>{projectId ? items[0]?.projectName || 'Files in the selected project.' : 'Find a file across your projects and open it in its original folder.'}</p>
        </div>
        <div className="hub-actions">
          <Link href={searchHref({ scope: 'assets', q, kind, projectId, sort: sort || 'created' })} className="hub-button">
            <SlidersHorizontal size={17} aria-hidden />Advanced search</Link>
          <Link href="/dashboard/storage" className="hub-button"><HardDrive size={17} aria-hidden />
            {usage.status === 'ready' ? storageSize(usage.data.storage.availableBytes) + ' available' : 'Storage'}</Link>
        </div>
      </header>
      <div className="hub-row hub-divider">
        <nav className="hub-tabs" aria-label="Asset type">
          {[['', 'All'], ...Object.entries(assetKinds)].map(([key, label]) =>
            <Link key={key} href={url({ kind: key, page: '' })} aria-current={kind === key ? 'page' : undefined}>{label}</Link>)}
        </nav>
        <ViewTools url={url} layout={layout} sort={sort} />
      </div>
      {(projectId || q || error) && <p className="hub-query" role="status">
        {error || (q ? 'Results for “' + q + '”' : 'Filtered by project')}
        {q && <Link href={url({ q: '', page: '' })}>Clear search</Link>}
        {projectId && <Link href={url({ projectId: '', page: '' })}>All projects</Link>}
      </p>}
      {!error && (items.length ? <div className={'asset-gallery ' + layout}>
        {items.map(file => <AssetCard key={file.projectId + '/' + file.assetId} file={file}
          returnTo={items.length === 1 && page > 1 && !more ? url({ page: String(page - 1) }) : undefined} />)}
      </div> : <div className="hub-empty">
        <Files aria-hidden /><h2>{q || kind || projectId || page > 1 ? 'No matching assets' : 'No assets yet'}</h2>
        <p>{q || kind || projectId || page > 1 ? 'Try changing your search or clearing the filters.' : 'Add a file to a project to see it here.'}</p>
        <Link className="hub-button" href={q || kind || projectId || page > 1 ? '/dashboard/assets' : '/dashboard'}>
          {q || kind || projectId || page > 1 ? 'Clear filters' : 'My projects'}</Link>
      </div>)}
      {more && page >= assetPageLimit && <p className="hub-query">Narrow your search to see more results.</p>}
      {!error && <Pagination url={url} page={page} more={more && page < assetPageLimit} />}
    </section>
  </>
}
