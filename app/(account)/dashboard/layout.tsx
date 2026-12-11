import type { ReactNode } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ChevronUp, LogOut } from 'lucide-react'
import { HubNav } from '@/components/hub/hub-nav'
import { readWebAccount } from '@/lib/web-account'
import './hub.css'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Chorono Hub', robots: { index: false, follow: false } }

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const account = await readWebAccount()
  if (account.kind === 'signed-out') redirect('/sign-in')
  if (account.kind !== 'signed-in') return <section className="account-panel">
    <h1>Chorono Hub</h1>
    <p role="status">Account services are temporarily unavailable.</p>
    <a href="/dashboard">Try again</a>
  </section>
  const handle = account.profile.displayName || account.profile.email
  return <div className="hub">
    <aside className="hub-sidebar">
      <Link className="hub-brand" href="/dashboard" aria-label="Chorono Hub home">
        <span className="auth-mark" aria-hidden="true" /> <span>chorono <span>Hub</span></span>
      </Link>
      <HubNav />
      <details className="hub-profile">
        <summary aria-label="Account menu">
          <span className="hub-avatar" aria-hidden="true">{Array.from(handle)[0]?.toUpperCase()}</span>
          <span><strong>{handle}</strong>{account.profile.displayName && <small>{account.profile.email}</small>}</span>
          <ChevronUp size={14} aria-hidden="true" />
        </summary>
        <form action="/auth/logout" method="post">
          <button type="submit" className="hub-button"><LogOut size={16} />Sign out</button>
        </form>
      </details>
    </aside>
    <section className="hub-content">{children}</section>
  </div>
}
