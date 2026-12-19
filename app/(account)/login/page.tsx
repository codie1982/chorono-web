import { providerNotice, providerProblem } from '@/lib/login-providers'
import { redirect } from 'next/navigation'
import { readWebAccount, readLifecycle } from '@/lib/web-account'
import { DesktopReturn } from '../desktop-return'
import { AuthScreen, SignInProblem } from '../auth-screen'

export const metadata = { title: 'Sign in to Chorono' }

export default async function Login({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const value = searchParams.desktop
  const desktop = typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value) ? value : undefined
  const confirmAccount = !desktop && searchParams.confirm === 'account'
  // Show failed re-authentication even when an older session is still active.
  const problem = providerProblem(searchParams.providerError)
  const account = await readWebAccount()
  if (problem) return <SignInProblem problem={problem} desktop={desktop}
    confirmAccount={confirmAccount || (!desktop && account.kind === 'signed-in')} />
  if (account.kind === 'signed-out') {
    const session = await readLifecycle()
    if (session.kind === 'ready' && session.status.recoveryOnly) redirect('/account/recovery')
  }
  if (account.kind === 'signed-in') {
    if (desktop) return <AuthScreen mode="login" desktop={desktop}><DesktopReturn attempt={desktop} /></AuthScreen>
    if (!confirmAccount) redirect('/dashboard')
  }
  const notice = providerNotice(searchParams.providerError) ?? (confirmAccount ? 'Sign in again to review your account settings. No changes will be made automatically.'
    : searchParams.reset === '1' ? 'Password updated. Sign in with your new password.'
    : searchParams.created === '1' ? 'Account created. Sign in to continue.' : undefined)
  return <AuthScreen mode="login" notice={notice} desktop={desktop} confirmAccount={confirmAccount} />
}
