import Link from 'next/link'
import { ArrowRight, Bookmark } from 'lucide-react'
import { redirect } from 'next/navigation'
import { readHub } from '@/lib/hub-server'

type Entry = { collection: string; slug: string; variant: string; path?: string; title: string }
type Library = { items: Entry[]; more: boolean }
const pageUrl = (page: number) => page === 1 ? '/dashboard/library' : '/dashboard/library?page=' + page

function entryUrl(item: Entry) {
  const path = item.path && /^\/animations\/[a-z0-9-]+(?:\/[a-z0-9-]+)?$/.test(item.path) ? item.path
    : '/animations/' + encodeURIComponent(item.collection) + '/' + encodeURIComponent(item.slug)
  return item.variant === 'portrait' ? path + '?format=portrait' : path
}

export default async function DashboardLibrary({ searchParams }: { searchParams: { page?: string } }) {
  const page = typeof searchParams.page === 'string' && /^[1-9]\d{0,2}$/.test(searchParams.page) ? Number(searchParams.page) : 1
  const result = await readHub<Library>('library?page=' + page)
  if (result.status === 'signed-out') redirect('/login')

  return <>
    <header className="hub-heading">
      <div><h1>My library</h1><p>Animation examples saved to your Chorono account.</p></div>
    </header>
    {result.status !== 'ready' ? <section className="hub-error-panel" role="status">
      <h2>Your library is temporarily unavailable</h2><Link className="hub-button" href={pageUrl(page)}>Try again</Link>
    </section> : <>
      {result.data.items.length ? <ul className="hub-files" aria-label="Saved animation examples">
        {result.data.items.map(item => <li key={item.collection + '/' + item.slug + '/' + item.variant}>
          <Link href={entryUrl(item)}>
            <Bookmark size={18} aria-hidden="true" />
            <strong>{item.title}</strong>
            {item.variant !== 'default' && <span className="hub-muted">{item.variant === 'portrait' ? '9:16 Portrait' : item.variant}</span>}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </li>)}
      </ul> : <section className="hub-empty">
        <div><span className="hub-empty-icon"><Bookmark size={22} aria-hidden="true" /></span>
          <h2>{page === 1 ? 'No saved examples yet' : 'No saved examples on this page'}</h2>
          <p>Save an animation example to find it here.</p>
          <Link className="hub-button hub-primary" href="/animations">Browse examples <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>}
      {(page > 1 || result.data.more) && <nav className="hub-pagination" aria-label="Library pages">
        {page > 1 && <Link className="hub-button" href={pageUrl(page - 1)}>Previous page</Link>}
        {result.data.more && <Link className="hub-button" href={pageUrl(page + 1)}>Next page</Link>}
      </nav>}
    </>}
  </>
}
