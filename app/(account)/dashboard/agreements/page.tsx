import { redirect } from 'next/navigation'
import { HubNav } from '@/components/hub/hub-nav'
import { HubError } from '@/components/hub/hub-parts'
import { readHub } from '@/lib/hub-server'
import { AgreementForm, type Agreement } from './agreement-form'
import './agreements.css'

export default async function AgreementsPage() {
  const result = await readHub<Agreement[]>('agreements')
  if (result.status === 'signed-out') redirect('/login')
  if (result.status !== 'ready') return <HubError href="/dashboard/agreements" />
  return <>
    <HubNav />
    <section className="hub-content">
      <header className="hub-heading"><div><h1>Agreements</h1>
        <p>Review the current documents and your recorded decisions.</p>
      </div></header>
      {!result.data.length && <p>No agreements have been published for this account.</p>}
      {result.data.map(item => <AgreementForm key={item.digest} item={item} />)}
    </section>
  </>
}
