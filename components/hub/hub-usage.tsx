import Link from 'next/link'
import { ArrowUpRight, ChevronDown, Cloud, Files, Folders, Globe, Monitor } from 'lucide-react'
import { projectHref } from '@/lib/hub'
import './hub-usage.css'

const kinds = { images: 'Images', models: '3D models', video: 'Video', audio: 'Audio', fonts: 'Fonts', scenes: 'Animations', other: 'Other files' }
export type HubUsage = {
  version: string
  files: number
  projects: number
  storage: { usedBytes: number; reservedBytes: number; availableBytes: number; limitBytes: number }
  largest: { id: string; name: string; assetCount: number; byteCount: number }[]
  categories: { kind: keyof typeof kinds; files: number; bytes: number }[]
  lastAccess: { web: string | null; desktop: string | null }
}

const number = new Intl.NumberFormat('en', { maximumFractionDigits: 2 })
export function storageSize(bytes: number) {
  const unit = bytes ? Math.min(4, Math.floor(Math.log10(bytes) / 3)) : 0
  return number.format(bytes / 1000 ** unit) + ' ' + ['B', 'KB', 'MB', 'GB', 'TB'][unit]
}

function Seen({ at }: { at: string | null }) {
  return at ? <time dateTime={at}>{new Date(at).toLocaleString('en-GB', {
    timeZone: 'UTC', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  })} UTC</time> : <span>No recent activity</span>
}

export function UsagePanel({ data }: { data: HubUsage }) {
  const { usedBytes, limitBytes, reservedBytes, availableBytes } = data.storage
  const percentage = limitBytes ? Math.min(100, (usedBytes + reservedBytes) * 100 / limitBytes) : 100
  const maximum = data.largest[0]?.byteCount || 1
  return <details className="hub-usage">
    <summary>
      <span className="usage-stat"><Folders size={19} /><span>Projects<strong>{number.format(data.projects)}</strong></span></span>
      <span className="usage-stat"><Files size={19} /><span>Files<strong>{number.format(data.files)}</strong></span></span>
      <span className="usage-space">
        <span><Cloud size={18} />Cloud storage <strong>{storageSize(usedBytes)} <span>of {storageSize(limitBytes)}</span></strong></span>
        <span className="usage-track" aria-hidden="true"><span style={{ width: percentage + '%' }} /></span>
        <span>{availableBytes === 0 ? 'Storage full' : storageSize(availableBytes) + ' available'}
          {reservedBytes > 0 && ' · ' + storageSize(reservedBytes) + ' reserved for uploads'}</span>
      </span>
      <span className="usage-toggle">Details <ChevronDown size={17} /></span>
    </summary>
    <div className="usage-breakdown">
      <section>
        <h2>Largest projects</h2>
        {data.largest.map(row => <Link key={row.id} href={projectHref(row.id)}>
          <span>{row.name}</span><span>{storageSize(row.byteCount)}</span><ArrowUpRight size={15} />
          <span className="usage-track" aria-hidden="true"><span style={{ width: 100 * row.byteCount / maximum + '%' }} /></span>
        </Link>)}
        {!data.largest.length && <p>Projects appear here once they reach the cloud.</p>}
      </section>
      <section><h2>Files by type</h2>
        {data.categories.map(item => <div key={item.kind}><span>{kinds[item.kind]} · {number.format(item.files)}</span><strong>{storageSize(item.bytes)}</strong></div>)}
        {!data.categories.length && <p>No files stored yet.</p>}
      </section>
      <section><h2>Last account access</h2>
        <div><Globe size={16} /> Web <Seen at={data.lastAccess.web} /></div>
        <div><Monitor size={16} /> Editor <Seen at={data.lastAccess.desktop} /></div>
        <p>Includes background activity over the past 90 days.</p>
      </section>
    </div>
  </details>
}
