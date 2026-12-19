import { providerNotice, providerProblem } from '@/lib/login-providers'
import { AuthScreen, SignInProblem } from '../auth-screen'

export const metadata = { title: 'Create your Chorono account' }

export const dynamic = 'force-dynamic'

export default function AccountPage({ searchParams }: { searchParams: { providerError?: string | string[] } }) {
  const problem = providerProblem(searchParams.providerError)
  if (problem) return <SignInProblem problem={problem} register />
  return <AuthScreen mode="register" notice={providerNotice(searchParams.providerError)} />
}
