import { redirect } from 'next/navigation'
import { readWebAccount } from '@/lib/web-account'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Chorono Dashboard' }

export default async function Dashboard() {
  const account = await readWebAccount()
  if (account.kind === 'signed-out') redirect('/login')
  if (account.kind !== 'signed-in') return <section className="account-panel">
    <h1>Dashboard</h1>
    <p role="status">Account services are temporarily unavailable.</p>
    <a href="/dashboard">Try again</a>
  </section>

  return <section className="account-panel" aria-labelledby="dashboard-title">
    <h1 id="dashboard-title">Dashboard</h1>
    {account.profile.displayName && <p>{account.profile.displayName}</p>}
    <p>{account.profile.email}</p>
    <form action="/auth/logout" method="post">
      <button className="account-primary" type="submit">Sign out</button>
    </form>
  </section>
}
