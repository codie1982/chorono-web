import { providerNotice } from '@/lib/login-providers'
import { AuthScreen } from '../auth-screen'

export const metadata = { title: 'Create your Chorono account' }

export const dynamic = 'force-dynamic'

export default function AccountPage({ searchParams }: { searchParams: { providerError?: string | string[] } }) {
  return <AuthScreen mode="register" notice={providerNotice(searchParams.providerError)} />
}
