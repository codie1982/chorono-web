import Link from 'next/link'
import { ArrowUpRight, ChevronDown, Cloud, Files, Folders, Globe, Monitor } from 'lucide-react'
import { projectHref } from '@/lib/hub'
import { assetKinds, quotaSummary, storageSize, type AssetKind, type Storage } from '@/lib/hub-storage'
import './hub-usage.css'

export { storageSize }
export type HubUsage = {
  version: string
  files: number
  projects: number
  storage: Storage
  largest: { id: string; name: string; assetCount: number; byteCount: number }[]
  categories: { kind: AssetKind; files: number; bytes: number }[]
  lastAccess: { web: string | null; desktop: string | null }
}

const number = new Intl.NumberFormat('en')
function Seen({ at }: { at: string | null }) {
  return at ? <time dateTime={at}>{new Date(at).toLocaleString('en-GB', {
    timeZone: 'UTC', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  })} UTC</time> : <span>No recent activity</span>
}

function Meter({ storage }: { storage: Storage }) {
  const { used, reserved } = quotaSummary(storage)
  return <span className="usage-track quota-meter" aria-hidden="true">
    <span style={{ width: used + '%' }} />
    <span style={{ width: reserved + '%' }} />
  </span>
}

export function UsagePanel({ data }: { data: HubUsage }) {
  const { usedBytes, limitBytes, reservedBytes } = data.storage
  const { blocked, message } = quotaSummary(data.storage)
  return <details className="hub-usage">
    <summary>
      <span className="usage-stat"><Folders size={19} aria-hidden /><span>Projects<strong>{number.format(data.projects)}</strong></span></span>
      <span className="usage-stat"><Files size={19} aria-hidden /><span>Assets<strong>{number.format(data.files)}</strong></span></span>
      <span className="usage-space">
        <span><Cloud size={18} aria-hidden />Cloud storage <strong>{storageSize(usedBytes)} <span>of {storageSize(limitBytes)}</span></strong></span>
        <Meter storage={data.storage} />
        <span className={blocked ? 'quota-warning' : undefined}>{message}
          {reservedBytes > 0 && ' · ' + storageSize(reservedBytes) + ' reserved for uploads'}</span>
      </span>
      <span className="usage-toggle">Details <ChevronDown size={17} aria-hidden /></span>
    </summary>
    <div className="hub-row usage-shortcuts">
      <Link href="/dashboard/storage" className="hub-text">Storage overview <ArrowUpRight size={15} aria-hidden /></Link>
      <Link href="/dashboard/assets?sort=size" className="hub-text">Largest assets <ArrowUpRight size={15} aria-hidden /></Link>
    </div>
    <Breakdown data={data} />
  </details>
}

export function StorageOverview({ data }: { data: HubUsage }) {
  const { usedBytes, limitBytes, reservedBytes, availableBytes } = data.storage
  const { blocked, message } = quotaSummary(data.storage)
  const percentage = limitBytes ? Math.floor(100 * usedBytes / limitBytes) : 0
  return <>
    <section className="storage-capacity" aria-labelledby="capacity-title">
      <div className="capacity-title">
        <div><h2 id="capacity-title"><Cloud size={19} aria-hidden />Cloud storage</h2>
          <p><strong>{storageSize(usedBytes)}</strong> of {storageSize(limitBytes)} used</p>
        </div>
        <span className={blocked ? 'quota-warning' : undefined}>{blocked || !limitBytes ? message : number.format(percentage) + '% used'}</span>
      </div>
      <Meter storage={data.storage} />
      <dl className="capacity-stats">
        <div><dt>Available</dt><dd>{storageSize(availableBytes)}</dd></div>
        <div><dt className="reserved-label">Reserved for uploads</dt><dd>{storageSize(reservedBytes)}</dd></div>
        <div><dt>Projects</dt><dd><Link href="/dashboard">{number.format(data.projects)} <ArrowUpRight size={16} aria-hidden /></Link></dd></div>
        <div><dt>Assets</dt><dd><Link href="/dashboard/assets">{number.format(data.files)} <ArrowUpRight size={16} aria-hidden /></Link></dd></div>
      </dl>
      {blocked && <p className="quota-warning" role="status">New uploads are paused. You can still open and download your files.</p>}
    </section>
    <div className="storage-detail"><Breakdown data={data} /></div>
  </>
}

function Breakdown({ data }: { data: HubUsage }) {
  const maximum = data.largest[0]?.byteCount || 1
  return <div className="usage-breakdown">
    <section>
      <h2>Largest projects</h2>
      {data.largest.map(row => <Link key={row.id} href={projectHref(row.id)}>
        <span>{row.name}</span><span>{storageSize(row.byteCount)}</span><ArrowUpRight size={15} aria-hidden />
        <span className="usage-track" aria-hidden="true"><span style={{ width: 100 * row.byteCount / maximum + '%' }} /></span>
      </Link>)}
      {!data.largest.length && <p>Projects appear here once they reach the cloud.</p>}
    </section>
    <section><h2>Assets by type</h2>
      {data.categories.map(item => <Link key={item.kind} href={'/dashboard/assets?kind=' + item.kind}>
        <span>{assetKinds[item.kind]} · {number.format(item.files)}</span><strong>{storageSize(item.bytes)}</strong><ArrowUpRight size={15} aria-hidden />
      </Link>)}
      {!data.categories.length && <p>No assets stored yet.</p>}
    </section>
    <section><h2>Last account access</h2>
      <div><Globe size={16} aria-hidden /> Web <Seen at={data.lastAccess.web} /></div>
      <div><Monitor size={16} aria-hidden /> Editor <Seen at={data.lastAccess.desktop} /></div>
      <p>Includes background activity over the past 90 days.</p>
    </section>
  </div>
}
