import { beginAccount } from '@/lib/web-account'

export const dynamic = 'force-dynamic'

export function GET(request: Request) {
  return beginAccount('forgot-password', request)
}
