import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowUpRight, ShieldCheck } from 'lucide-react'
import { HubNav } from '@/components/hub/hub-nav'
import { storageSize, type HubUsage } from '@/components/hub/hub-usage'
import { readLifecycle, readWebAccount } from '@/lib/web-account'
import { readHub } from '@/lib/hub-server'
import { LifecycleControl } from '../../lifecycle-controls'

export const metadata = { title: 'Account settings' }

export default async function AccountSettings() {
  const [session, account, usage] = await Promise.all([
    readLifecycle(), readWebAccount(), readHub<HubUsage>('dashboard'),
  ])
  if (session.kind === 'ready' && session.status.recoveryOnly) redirect('/account/recovery')
  if (session.kind === 'signed-out' || account.kind === 'signed-out') redirect('/login')
  if (session.kind !== 'ready' || account.kind !== 'signed-in' || session.status.state !== 'active') {
    return <><HubNav /><section className="hub-content"><div className="hub-empty">
      <h1>Account settings unavailable</h1>
      <p>We couldn’t verify your current account status.</p><a className="hub-button" href="/dashboard/account">Try again</a>
    </div></section></>
  }
  const { displayName, email } = account.profile
  const { status, binding } = session
  const contents = usage.status === 'ready'
    ? [usage.data.projects + (usage.data.projects === 1 ? ' project' : ' projects'),
      usage.data.files + (usage.data.files === 1 ? ' asset' : ' assets'), storageSize(usage.data.storage.usedBytes)].join(' · ')
    : undefined
  return <>
    <HubNav />
    <section className="hub-content">
      <header className="hub-heading"><div><h1>Account settings</h1><p>Manage access to your Chorono account and cloud data.</p></div></header>
      <div className="account-settings">
        <section className="account-row">
          <div><h2>{displayName || email}</h2>{displayName && <p>{email}</p>}{contents && <p>{contents}</p>}</div>
          <Link href="/dashboard/storage" className="hub-button">View storage <ArrowUpRight size={16} aria-hidden /></Link>
        </section>
        {status.reauthenticationRequired && <section className="account-row account-verify">
          <div><h2><ShieldCheck size={19} aria-hidden /> Confirm your identity</h2>
            <p>For account changes, sign in again and confirm your choice within five minutes.</p>
          </div>
          <a href="/login?confirm=account" className="hub-button hub-primary">Sign in again</a>
        </section>}
        <section className="account-row">
          <div><h2>Deactivate temporarily</h2>
            <p>Hide your account and pause sync. Your cloud files are kept, and you can return whenever you want.</p>
          </div>
          {!status.reauthenticationRequired && <LifecycleControl action="deactivate" binding={binding} />}
        </section>
        <section className="account-row">
          <div><h2>Delete account</h2>
            <p>Sign in and cancel within 14 days to keep your account. After that, your projects, assets and account data are permanently removed.</p>
          </div>
          {!status.reauthenticationRequired && <LifecycleControl action="request-deletion" binding={binding} email={email} contents={contents} />}
        </section>
      </div>
    </section>
  </>
}
