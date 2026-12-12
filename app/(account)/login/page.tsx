import { redirect } from 'next/navigation'
import { readWebAccount } from '@/lib/web-account'
import { DesktopReturn } from '../desktop-return'
import { AuthScreen } from '../auth-screen'

export const metadata = { title: 'Sign in to Chorono' }

export default async function Login({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const value = searchParams.desktop
  const desktop = typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value) ? value : undefined
  const account = await readWebAccount()
  if (account.kind === 'signed-in') {
    if (desktop) return <AuthScreen mode="login" desktop={desktop}><DesktopReturn attempt={desktop} /></AuthScreen>
    redirect('/dashboard')
  }
  const notice = searchParams.reset === '1' ? 'Password updated. Sign in with your new password.'
    : searchParams.created === '1' ? 'Account created. Sign in to continue.' : undefined
  return <AuthScreen mode="login" notice={notice} desktop={desktop} />
}
