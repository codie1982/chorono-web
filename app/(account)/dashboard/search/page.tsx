import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowRight, ArrowUpRight, Box, File, FileImage, Files, Film, Folder, FolderOpen, Music, Search, Star, Type, Video } from 'lucide-react'
import { HubLive } from '@/components/hub/hub-live'
import { HubNav } from '@/components/hub/hub-nav'
import { Pagination } from '@/components/hub/hub-parts'
import { parentFolder, projectDisplay, projectHref } from '@/lib/hub'
import { assetKinds, assetPageLimit, storageSize } from '@/lib/hub-storage'
import { readHub } from '@/lib/hub-server'
import { projectVersions } from '@/lib/hub-sync'
import { dateLabel, type Query } from '@/lib/hub-view'
import { searchHref, searchPath, searchQuery, type AssetHit, type HitList, type ProjectHit, type SearchValues } from '@/lib/hub-search'
import { SearchForm } from './search-form'
import './search.css'

export const metadata = { title: 'Search workspace' }
const icons = { images: FileImage, models: Box, video: Video, audio: Music, fonts: Type, scenes: Film, other: File }

function ResultRow({ row, created }: { row: ProjectHit | AssetHit; created: boolean }) {
  const asset = 'assetId' in row
  const Icon = asset ? icons[row.kind] ?? File : Folder
  const date = created ? row.createdAt : row.updatedAt
  const subtitle = asset ? row.projectName + ' / ' + parentFolder(row.path) :
    projectDisplay(row).label + ' · ' + row.assetCount + (row.assetCount === 1 ? ' asset' : ' assets')
  return <li className="find-result">
    <Link className="find-open" href={projectHref(row.projectId, '', asset ? row.assetId : '')}>
      <span className="asset-symbol" data-kind={asset ? row.kind : 'project'}><Icon size={21} aria-hidden /></span>
      <span className="find-title">
        <strong title={row.name}>{!asset && row.favorite && <Star size={14} fill="currentColor" aria-label="Favorite" />}{row.name}</strong>
        <span title={subtitle}>{subtitle}</span>
      </span>
      <span className="find-kind">{asset ? assetKinds[row.kind] : 'Project'}</span>
      <time dateTime={date}>{dateLabel(date)}</time>
      <span className="asset-bytes">{storageSize(row.size)}</span>
      <ArrowUpRight size={17} aria-hidden />
    </Link>
    {asset ?
      <Link className="find-related" href={projectHref(row.projectId)} title="Open project" aria-label={'Open project “' + row.projectName + '”'}>
        <FolderOpen size={18} aria-hidden />
      </Link> :
      <Link className="find-related" href={searchHref({ scope: 'assets', projectId: row.projectId })}
        title="Search project assets" aria-label={'Search assets in “' + row.name + '”'}><Search size={18} aria-hidden /></Link>}
  </li>
}

function Results({ data, values, assets = false }: {
  data: HitList<ProjectHit | AssetHit>; values: SearchValues; assets?: boolean
}) {
  const title = assets ? 'Assets' : 'Projects'
  const first = (data.page - 1) * data.limit + 1
  const created = values.sort === 'created'
  const Icon = assets ? Files : FolderOpen
  if (!data.items.length) return null
  return <section className="find-group" aria-label={title}>
    <div className="hub-row">
      <h2><Icon size={18} aria-hidden />{title}<small>{data.more || first > 1
        ? first + '–' + (first + data.items.length - 1) : data.items.length}</small></h2>
      {values.scope === 'all' && data.more && <Link className="hub-text" href={searchHref(values, { scope: assets ? 'assets' : 'projects' })}>
        View all {title.toLowerCase()} <ArrowRight size={15} aria-hidden /></Link>}
    </div>
    <div className="find-table">
      <div className="find-columns" aria-hidden><span>Name</span><span>Type</span>
        <span>{created ? 'Created' : assets ? 'Project updated' : 'Updated'}</span><span>Size</span></div>
      <ul>{data.items.map(row => <ResultRow key={row.projectId + ('assetId' in row ? row.assetId : '')} row={row} created={created} />)}</ul>
    </div>
  </section>
}

export default async function WorkspaceSearch({ searchParams }: { searchParams: Query }) {
  const { values, active, error, resource, page } = searchQuery(searchParams)
  const { scope } = values
  // Private server-side requests only. The current session determines the owner.
  const [projects, assets, overview] = await Promise.all([
    !error && scope !== 'assets' ? readHub<HitList<ProjectHit>>(resource('projects')) : null,
    !error && scope !== 'projects' ? readHub<HitList<AssetHit>>(resource('assets')) : null,
    readHub<{ version: string }>('dashboard?summary=1'),
  ])
  if ([projects, assets, overview].some(result => result?.status === 'signed-out')) redirect('/login')
  const projectList = projects?.status === 'ready' ? projects.data : null
  const assetList = assets?.status === 'ready' ? assets.data : null
  const unavailable = [projects && !projectList && 'projects', assets && !assetList && 'assets'].filter(Boolean).join(' and ')
  const rows = [...(projectList?.items ?? []), ...(assetList?.items ?? [])]
  const more = Boolean(projectList?.more || assetList?.more)
  const url = (overrides: Record<string, string>) => searchHref(values, { page: String(page), ...overrides })
  return <>
    <HubNav>
      {overview.status === 'ready' && !error && <HubLive resource="dashboard" version={overview.data.version} projects={projectVersions(rows)} />}
    </HubNav>
    <section className="hub-content find-page">
      <header className="hub-heading">
        <div><h1>Search workspace</h1><p>Find your cloud projects and assets by name, location or file details.</p></div>
      </header>
      <SearchForm values={values} active={active} error={error} />
      {unavailable && <p role="alert" className="hub-query">Could not load {unavailable}. <a href={url({})}>Try again</a></p>}
      {projectList && <Results data={projectList} values={values} />}
      {assetList && <Results data={assetList} values={values} assets />}
      {!error && !unavailable && !rows.length && <div className="hub-empty" role="status">
        <Search aria-hidden /><h2>{page > 1 ? 'No more results' : 'No matches found'}</h2>
        <p>{values.q || active.length ? 'Try a shorter name or remove a filter.' : 'Your synced projects and files will appear here.'}</p>
        <Link className="hub-button" href={values.q || active.length || page > 1 ? searchPath : '/dashboard'}>
          {values.q || active.length || page > 1 ? 'Clear search' : 'My projects'}</Link>
      </div>}
      {scope !== 'all' && !error && !unavailable && <>
        {more && page >= assetPageLimit && <p className="hub-query">Narrow your search to see more results.</p>}
        <Pagination page={page} more={more && page < assetPageLimit} url={url} />
      </>}
    </section>
  </>
}
