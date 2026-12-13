import Link from 'next/link'
import { ArrowDownWideNarrow, Box, File, FileImage, Film, Gamepad2, Grid, Layers, List, Music, Palette, Type, Video } from 'lucide-react'
import { assetHref, assetLimit, type HubAsset } from '@/lib/hub'
import { fileKind } from '@/lib/hub-view'
import { HubNav } from './hub-nav'

type Url = (overrides: Record<string, string>) => string
export function ViewTools({ url, layout, sort, projects }: { url: Url; layout: string; sort: string; projects?: boolean }) {
  const choices = [['', projects ? 'Last edited' : 'Recently added'], ['name', 'Name (A–Z)'], ['size', 'Largest first']]
  return <div className="hub-tools">
    <details className="hub-sort" key={sort}>
      <summary><ArrowDownWideNarrow size={16} />{choices.find(([key]) => key === sort)?.[1]}</summary>
      <div>{choices.map(([key, value]) => <Link key={key} href={url({ sort: key, page: '' })} aria-current={key === sort ? 'true' : undefined}>{value}</Link>)}</div>
    </details>
    <nav className="hub-view" aria-label="Display style">
      <Link aria-label="Grid view" aria-current={!layout ? 'true' : undefined} href={url({ layout: '' })}><Grid size={16}/></Link>
      <Link aria-label="List view" aria-current={layout ? 'true' : undefined} href={url({ layout: 'list' })}><List size={18}/></Link>
    </nav>
  </div>
}

export function Pagination({ page, more, url }: { page: number; more: boolean; url: Url }) {
  if (page === 1 && !more) return null
  return <nav className="hub-pages" aria-label="Pages">
    {page > 1 && <Link className="hub-button" href={url({ page: String(page - 1) })}>Previous</Link>}
    <span>Page {page}</span>
    {more && <Link className="hub-button" href={url({ page: String(page + 1) })}>Next</Link>}
  </nav>
}

export function HubError({ missing, href }: { missing?: boolean; href: string }) {
  return <><HubNav /><section className="hub-content"><div className="hub-empty" role="status">
    <h1>{missing ? 'Project unavailable' : 'Could not reach Hub'}</h1>
    <a className="hub-button" href={href}>{missing ? 'My projects' : 'Try again'}</a>
  </div></section></>
}

export function Preview({ project, file, cover, type }: { project: string; file?: HubAsset; cover?: string; type?: string }) {
  const image = file?.imageType && file.size <= assetLimit ? file.id : cover
  // Private files require the browser's session and must bypass public image optimization.
  // eslint-disable-next-line @next/next/no-img-element
  if (image) return <img src={assetHref(project, image, true)} loading="lazy" alt="" />
  const kind = file ? fileKind(file.path).type : type ?? ''
  const Icon = ({ '3D model': Box, Image: FileImage, Audio: Music, Video, Material: Palette, Animation: Film,
    Font: Type, '3d': Box, '2d': Layers, game: Gamepad2 } as Record<string, typeof File>)[kind] ?? File
  return <div className="hub-placeholder" data-kind={kind}><Icon size={48} strokeWidth={1.25} /></div>
}
