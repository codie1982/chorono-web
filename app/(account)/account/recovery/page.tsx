import { redirect } from 'next/navigation'
import { recoveryAction } from '@/lib/account-lifecycle'
import { readLifecycle } from '@/lib/web-account'
import { AuthScreen } from '../../auth-screen'
import { LifecycleControl, RecoveryDeadline } from '../../lifecycle-controls'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Recover your account' }

export default async function Recovery() {
  const session = await readLifecycle()
  if (session.kind === 'signed-out') redirect('/login')
  if (session.kind !== 'ready') return <section className="account-panel">
    <h1>Account recovery unavailable</h1>
    <p>We couldn’t check your account status.</p><a href="/account/recovery">Try again</a>
  </section>
  const { status, binding } = session
  if (!status.recoveryOnly) redirect('/dashboard/account')
  const action = recoveryAction(status)
  const due = status.deletionDueAt
  const intro = action === 'reactivate' ? {
    title: 'Your account is paused',
    description: 'Your projects and assets are still saved. Reactivate your account, then sign in again to resume cloud sync.',
  } : action === 'cancel-deletion' ? {
    title: 'Deletion scheduled',
    description: 'Keep your projects and assets by cancelling deletion before the deadline. Signing in alone does not cancel deletion.',
  } : {
    title: 'Recovery unavailable',
    description: 'This session can no longer restore your account. Sign out to check your account status again.',
  }

  return <AuthScreen mode="login" intro={intro}>
    {action === 'cancel-deletion' && due && <RecoveryDeadline due={due} />}
    {status.suspended && <p className="auth-notice">Cancelling deletion will keep your data. Account access will remain suspended.</p>}
    {action && <LifecycleControl binding={binding} action={action} />}
    <form className="auth-switch" action="/auth/logout" method="post">
      <button type="submit" className="auth-text-link">Sign out without changes</button>
    </form>
  </AuthScreen>
}
