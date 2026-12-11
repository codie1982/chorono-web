import { redirect } from 'next/navigation'
import { readWebAccount } from '@/lib/web-account'
import { AuthScreen } from '../auth-screen'

export const metadata = { title: 'Sign in to Chorono' }

export default async function Login({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  if ((await readWebAccount()).kind === 'signed-in') redirect('/dashboard')
  const notice = searchParams.reset === '1' ? 'Password updated. Sign in with your new password.'
    : searchParams.created === '1' ? 'Account created. Sign in to continue.' : undefined
  return <AuthScreen mode="login" notice={notice} />
}
