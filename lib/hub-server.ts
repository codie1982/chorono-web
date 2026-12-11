import 'server-only'

import { headers } from 'next/headers'
import { accountRequest } from '@/lib/web-account'

export async function readHub<T>(resource: string): Promise<
  { status: 'ready'; data: T } | { status: 'missing' | 'signed-out' | 'unavailable' }
> {
  try {
    const response = await accountRequest('hub/' + resource, headers().get('cookie'))
    if (response.status === 401) return { status: 'signed-out' }
    if (response.status === 404) return { status: 'missing' }
    if (!response.ok) return { status: 'unavailable' }
    const result = await response.json()
    return { status: 'ready', data: result.data }
  } catch {
    return { status: 'unavailable' }
  }
}
