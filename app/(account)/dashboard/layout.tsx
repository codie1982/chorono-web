import type { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import { HubHeader, HubShell } from '@/components/hub/hub-nav'
import { headers } from 'next/headers'
import { HubDeletionProvider } from '@/components/hub/hub-delete'
import { hubDeleteBinding, readWebAccount } from '@/lib/web-account'
import './hub.css'
import './workspace.css'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Chorono Hub', robots: { index: false, follow: false } }

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const account = await readWebAccount()
  if (account.kind === 'signed-out') redirect('/login')
  if (account.kind !== 'signed-in') return <section className="account-panel">
    <h1>Chorono Hub</h1>
    <p role="status">Account services are temporarily unavailable.</p>
    <a href="/dashboard">Try again</a>
  </section>
  const binding = hubDeleteBinding(headers().get('cookie'))
  if (!binding) redirect('/login')
  return <HubShell>
    <HubHeader {...account.profile} />
    <HubDeletionProvider key={binding} binding={binding}>{children}</HubDeletionProvider>
  </HubShell>
}
