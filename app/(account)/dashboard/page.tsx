import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowDownRight, ArrowRight, FolderOpen, Grid, LayoutList, Star } from 'lucide-react'
import { FavoriteButton } from '@/components/hub/hub-mutations'
import { fileSize, modeLabels, projectHref, type HubProjectList, type HubProject } from '@/lib/hub'
import { readHub } from '@/lib/hub-server'

type Search = { view?: string; layout?: string; page?: string }

function ProjectTile({ project }: { project: HubProject }) {
  return <article className="hub-project-tile">
    <Link href={projectHref(project.id)} className="hub-tile-main">
      <div className={'hub-tile-cover hub-cover-' + project.modes[0]} aria-hidden="true">
        <FolderOpen size={36} strokeWidth={1.25} />
      </div>
      <div className="hub-tile-data">
        <h2>{project.name}</h2>
        <p className="hub-muted">{project.modes.map(mode => modeLabels[mode]).join(' · ')}</p>
        <div className="hub-tile-meta"><span>{project.assetCount} {project.assetCount === 1 ? 'file' : 'files'}</span>
          <span>{fileSize(project.byteCount)}</span>
          <time dateTime={project.updatedAt}>{new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(project.updatedAt))}</time>
        </div>
      </div>
    </Link>
    <FavoriteButton project={project} />
  </article>
}

export default async function Dashboard({ searchParams }: { searchParams: Search }) {
  const favorite = searchParams.view === 'favorites'
  const list = searchParams.layout === 'list'
  const page = typeof searchParams.page === 'string' && /^[1-9]\d{0,3}$/.test(searchParams.page) ? Number(searchParams.page) : 1
  const url = (overrides: Record<string, string> = {}) => {
    const params = new URLSearchParams({ ...(favorite && { view: 'favorites' }), ...(list && { layout: 'list' }), ...overrides })
    const query = params.toString()
    return '/dashboard' + (query ? '?' + query : '')
  }
  const state = await readHub<HubProjectList>('projects?' + new URLSearchParams({ page: String(page), favorite: favorite ? '1' : '0' }))
  if (state.status === 'signed-out') redirect('/sign-in')
  if (state.status !== 'ready') return <section className="hub-error-panel" role="status">
    <h1>Projects are temporarily unavailable</h1><Link href="/dashboard" className="hub-button">Try again</Link>
  </section>

  return <>
    <header className="hub-heading">
      <div><h1>{favorite ? 'Favorites' : 'My projects'}</h1>
        <p>{favorite ? 'Keep your frequently used projects close.' : 'Organize your scenes, media, and project files in one place.'}</p></div>
    </header>
    {state.data.items.length > 0 ? <>
      <div className="hub-project-toolbar">
        <nav aria-label="Project filters"><Link href="/dashboard" aria-current={!favorite ? 'page' : undefined}>All projects</Link>
          <Link href="/dashboard?view=favorites" aria-current={favorite ? 'page' : undefined}>Favorites</Link></nav>
        <nav aria-label="Display projects">
          <Link aria-label="Grid view" title="Grid view" aria-current={!list ? 'page' : undefined} href={url({ layout: 'grid', page: String(page) })}><Grid size={17} /></Link>
          <Link aria-label="List view" title="List view" aria-current={list ? 'page' : undefined} href={url({ layout: 'list', page: String(page) })}><LayoutList size={17} /></Link>
        </nav>
      </div>
      <div className={'hub-tiles' + (list ? ' hub-tiles-list' : '')}>{state.data.items.map(project => <ProjectTile key={project.id} project={project} />)}</div>
    </> : <section className="hub-empty hub-project-empty">
      <div>
        <span className="hub-empty-icon">{favorite ? <Star size={22} /> : <FolderOpen size={23} />}</span>
        <h2>{favorite ? 'No favorites yet' : page > 1 ? 'No projects on this page' : 'No synced projects yet'}</h2>
        <p>{favorite ? 'Star a project to find it here whenever you need it.'
          : page > 1 ? 'Return to the project list to open a workspace.'
          : 'Projects appear here after they sync from Chorono Editor. Open a synced project to browse its folders or upload a file.'}</p>
        <Link href={favorite || page > 1 ? '/dashboard' : '/desktop'} className="hub-button hub-primary">
          {favorite || page > 1 ? 'Browse projects' : 'Get Chorono Editor'} <ArrowRight size={17} />
        </Link>
      </div>
      <div className="hub-empty-art" aria-hidden="true">
        <div className="hub-art-shadow" />
        <div className="hub-art-card"><span /><span /><span /><FolderOpen strokeWidth={1} size={82} /></div>
        <div className="hub-art-chip"><ArrowDownRight size={24} strokeWidth={1.5} /></div>
      </div>
    </section>}
    {(page > 1 || state.data.more) && <nav className="hub-pagination" aria-label="Project pages">
      {page > 1 && <Link href={url({ page: String(page - 1) })} className="hub-button">Previous page</Link>}
      {state.data.more && <Link href={url({ page: String(page + 1) })} className="hub-button">Next page</Link>}
    </nav>}
  </>
}
