import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Bookmark, Clapperboard } from 'lucide-react'
import { HubLive } from '@/components/hub/hub-live'
import { HubNav } from '@/components/hub/hub-nav'
import { HubError, Pagination } from '@/components/hub/hub-parts'
import { SavedExamples } from '@/components/hub/saved-examples'
import type { HubLibrary } from '@/lib/hub'
import { linkTo, pageNumber, snapshot, term, type Query } from '@/lib/hub-view'
import { readHub } from '@/lib/hub-server'

export default async function DashboardLibrary({ searchParams }: { searchParams: Query }) {
  const page = pageNumber(searchParams.page, 1000)
  const q = term(searchParams.q)
  const params = { page: String(page), q }
  const url = (changes: Record<string, string>) => linkTo('/dashboard/library', { ...params, ...changes })
  const resource = linkTo('library', params)
  const result = await readHub<HubLibrary>(resource)
  if (result.status === 'signed-out') redirect('/login')
  if (result.status !== 'ready') return <HubError href={url({})} />
  return <>
    <HubNav><HubLive resource={resource} version={snapshot(result.data)} /></HubNav>
    <section className="hub-content">
      <header className="hub-heading">
        <div><h1>Saved examples</h1><p>Open your private project copies or revisit the original animation.</p></div>
        <Link href="/animations" className="hub-button hub-primary"><Clapperboard size={17} />Browse examples</Link>
      </header>
      {q && <p className="hub-query">Results for “{q}” <Link href="/dashboard/library">Clear search</Link></p>}
      {result.data.items.length ? <SavedExamples items={result.data.items} /> :
        <div className="hub-empty"><Bookmark /><h2>{q ? 'No matching examples' : page > 1 ? 'No more examples' : 'No saved examples yet'}</h2>
          <p>Save an animation from the gallery to keep it here.</p></div>}
      <Pagination page={page} more={result.data.more} url={url} />
    </section>
  </>
}
