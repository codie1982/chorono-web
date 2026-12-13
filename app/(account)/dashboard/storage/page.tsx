import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowDownWideNarrow } from 'lucide-react'
import { HubLive } from '@/components/hub/hub-live'
import { HubNav } from '@/components/hub/hub-nav'
import { HubError } from '@/components/hub/hub-parts'
import { StorageOverview, type HubUsage } from '@/components/hub/hub-usage'
import { readHub } from '@/lib/hub-server'

export const metadata = { title: 'Cloud storage' }

export default async function StoragePage() {
  const result = await readHub<HubUsage>('dashboard')
  if (result.status === 'signed-out') redirect('/login')
  if (result.status !== 'ready') return <HubError href="/dashboard/storage" />
  return <>
    <HubNav><HubLive resource="dashboard" version={result.data.version} /></HubNav>
    <section className="hub-content">
      <header className="hub-heading">
        <div><h1>Storage</h1><p>Space used by your cloud projects and assets across all devices.</p></div>
        <Link className="hub-button" href="/dashboard/assets?sort=size"><ArrowDownWideNarrow size={17} aria-hidden />Largest assets</Link>
      </header>
      <StorageOverview data={result.data} />
    </section>
  </>
}
