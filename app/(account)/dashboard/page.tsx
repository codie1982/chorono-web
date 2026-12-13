import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowRight, Clapperboard, FolderOpen, Laptop, Plus, Star } from 'lucide-react'
import { FavoriteButton, HubDialog } from '@/components/hub/hub-mutations'
import { HubNav } from '@/components/hub/hub-nav'
import { storageSize, UsagePanel, type HubUsage } from '@/components/hub/hub-usage'
import { DeleteButton } from '@/components/hub/hub-delete'
import { projectTarget, projectVersions } from '@/lib/hub-sync'
import { HubLive } from '@/components/hub/hub-live'
import { HubError, Pagination, Preview, ViewTools } from '@/components/hub/hub-parts'
import { SavedExamples } from '@/components/hub/saved-examples'
import { projectDisplay, projectModes, projectHref, type HubLibrary, type HubProjectList, type HubProject } from '@/lib/hub'
import { dateLabel, linkTo, pageNumber, snapshot, term, type Query } from '@/lib/hub-view'
import { readHub } from '@/lib/hub-server'

function ProjectCard({ project, returnTo }: { project: HubProject; returnTo?: string }) {
  const { label, preview } = projectDisplay(project)
  return <article className="hub-card hub-project">
    <Link href={projectHref(project.id)}>
      <div className="hub-cover">
        <Preview project={project.id} cover={project.coverId} type={preview} />
      </div>
      <div className="hub-info">
        <h2>{project.name}</h2>
        <span>{label}</span>
        <div className="hub-meta"><span>{project.assetCount} {project.assetCount === 1 ? 'asset' : 'assets'} · {storageSize(project.byteCount)}</span>
          <time dateTime={project.updatedAt}>{dateLabel(project.updatedAt)}</time>
        </div>
      </div>
    </Link>
    <FavoriteButton project={project} />
    <DeleteButton compact target={projectTarget(project, returnTo)} />
  </article>
}

async function RecentExamples() {
  const result = await readHub<HubLibrary>('library?page=1')
  if (result.status !== 'ready' || !result.data.items.length) return null
  return <section className="hub-section">
    <div className="hub-row"><h2>Saved examples</h2><Link className="hub-text" href="/dashboard/library">View all <ArrowRight size={16} /></Link></div>
    <SavedExamples items={result.data.items.slice(0, 4)} />
  </section>
}

function StartProject() {
  return <div className="hub-start">
    <div><Laptop size={24}/><h2>Start in Chorono Editor</h2>
      <p>Sign in with this account, then create a folder project. For an existing project, open its folder and choose Refresh Hub.</p>
      <Link className="hub-button" href="/download">Get the editor <ArrowRight size={16}/></Link>
    </div>
    <div><Clapperboard size={24}/><h2>Start from an animation</h2>
      <p>Choose an editable sample and save a private copy to your library. Its project will appear here.</p>
      <Link className="hub-button" href="/animations">Browse examples <ArrowRight size={16}/></Link>
    </div>
  </div>
}

export default async function Dashboard({ searchParams }: { searchParams: Query }) {
  const view = searchParams.view === 'favorites' || searchParams.view === 'home' ? searchParams.view : ''
  const home = view === 'home'
  const favorites = view === 'favorites'
  const layout = searchParams.layout === 'list' ? 'list' : ''
  const page = home ? 1 : pageNumber(searchParams.page)
  const mode = home ? '' : projectModes.find(([key]) => key === term(searchParams.mode))?.[0] ?? ''
  const sort = !home && ['name', 'size'].includes(term(searchParams.sort)) ? term(searchParams.sort) : ''
  const q = home ? '' : term(searchParams.q)
  const params = { page: String(page), q, mode, sort }
  const url = (overrides: Record<string, string>) => linkTo('/dashboard', { view, layout, ...params, ...overrides })
  if (term(searchParams.mode) === 'game') redirect(url({ page: '' }))
  const resource = linkTo('projects', { ...params, favorite: favorites ? '1' : '0' })
  const [result, usage] = await Promise.all([
    readHub<HubProjectList>(resource), readHub<HubUsage>('dashboard'),
  ])
  if (result.status === 'signed-out') redirect('/login')
  if (result.status !== 'ready') return <HubError href={url({})} />
  const { items, total, newestId, more } = result.data
  const firstVisit = !items.length && !q && !mode && !favorites && page === 1
  return <>
    <HubNav projects={items.map(({ id, name, revision }) => ({ id, name, revision }))}>
      <HubLive resource={resource} projects={projectVersions(items)} version={snapshot(result.data)} newestId={newestId} usageVersion={usage.status === 'ready' ? usage.data.version : ''} />
    </HubNav>
    <section className="hub-content">
      <header className="hub-heading">
        <div><h1>{home ? 'Home' : favorites ? 'Favorites' : 'My projects'}</h1>
          <p>{home ? 'Pick up where you left off.' : favorites ? 'Star projects to keep them here.' : 'Folder projects from Chorono Editor and your saved project copies.'}</p>
        </div>
        <div className="hub-actions">
          <Link className="hub-button" href="/dashboard/assets">All assets <ArrowRight size={16} aria-hidden /></Link>
          {!firstVisit && <HubDialog label="Add project" primary icon={<Plus size={18} />}><StartProject /></HubDialog>}
        </div>
      </header>
      {usage.status === 'ready' ? <UsagePanel data={usage.data} /> :
        <p className="hub-query" role="status">Account usage unavailable. <a href={url({})}>Try again</a></p>}
      {q && <p className="hub-query">Results for “{q}” <Link href={url({ q: '', page: '' })}>Clear search</Link></p>}
      {!firstVisit && (home ? <div className="hub-row"><h2>Recent projects</h2><Link className="hub-text" href="/dashboard">View all <ArrowRight size={16} /></Link></div> :
        <div className="hub-row hub-divider">
          <nav className="hub-tabs" aria-label="Project mode">
            {[['', 'All'], ...projectModes].map(([key, label]) =>
              <Link key={key} href={url({ mode: key, page: '' })} aria-current={key === mode ? 'true' : undefined}>
                {label}{key === mode && total !== undefined && <small>{total}</small>}
              </Link>)}
          </nav>
          <ViewTools url={url} sort={sort} layout={layout} projects />
        </div>)}
      {firstVisit ? <StartProject /> : items.length ?
        <div className={'hub-cards hub-projects ' + layout}>{(home ? items.slice(0, 4) : items).map(project =>
          <ProjectCard key={project.id} project={project}
            returnTo={items.length === 1 && page > 1 && !more ? url({ page: String(page - 1) }) : undefined} />)}</div> :
        <div className="hub-empty">
          {favorites ? <Star /> : <FolderOpen />}
          <h2>{mode || q ? 'No matching projects' : favorites && page === 1 ? 'No favorites yet' : 'No more projects'}</h2>
          <Link href="/dashboard" className="hub-button">All projects</Link>
        </div>}
      {!home && <Pagination page={page} more={more} url={url} />}
      {(home || firstVisit) && <RecentExamples />}
    </section>
  </>
}
