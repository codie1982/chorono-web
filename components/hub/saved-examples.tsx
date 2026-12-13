import Link from 'next/link'
import { Bookmark, ArrowUpRight } from 'lucide-react'
import { AddExampleToLibrary } from '@/components/animation-library/AddExampleToLibrary'
import { findShowcaseProject } from '@/lib/animation-library/showcase'
import { projectHref, type LibraryEntry } from '@/lib/hub'

export function SavedExamples({ items }: { items: LibraryEntry[] }) {
  return <div className="hub-cards hub-examples">{items.map(item => {
    const path = item.path && /^\/animations\/[a-z0-9-]+(?:\/[a-z0-9-]+)?$/.test(item.path) ? item.path
      : '/animations/' + encodeURIComponent(item.collection) + '/' + encodeURIComponent(item.slug)
    const source = item.variant === 'portrait' ? path + '?format=portrait' : path
    const example = findShowcaseProject(item.collection, item.slug)
    const url = item.projectId ? projectHref(item.projectId) : source
    return <article className="hub-card" key={item.collection + '/' + item.slug + '/' + item.variant}>
      <Link href={url}>
        <div className="hub-cover">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {example ? <img src={example.cover.src} alt="" loading="lazy" /> : <div className="hub-placeholder"><Bookmark size={36}/></div>}
        </div>
        <div className="hub-info"><h2>{item.title}</h2>
          <span>{item.collection.replace(/-/g, ' ')} · {item.variant === 'portrait' ? '9:16 Portrait' : example?.format || item.variant}</span>
        </div>
      </Link>
      <div className="hub-example-actions">
        {item.projectId ? <Link href={url} className="hub-button">Open project</Link> :
          item.importable !== false && <AddExampleToLibrary example={item} label="Create project copy" className="hub-button" />}
        <Link className="hub-text" href={source}>Source <ArrowUpRight size={15} /></Link>
      </div>
    </article>
  })}</div>
}
