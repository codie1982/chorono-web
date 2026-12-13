'use client'

import { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { RefreshCw, CloudOff, Cloud, FolderPlus } from 'lucide-react'
import { snapshot } from '@/lib/hub-view'

export function HubLive({ resource, version, newestId, usageVersion }: { resource: string; version: string; newestId?: string; usageVersion?: string }) {
  const router = useRouter()
  const [failed, setFailed] = useState(false)
  const [newProject, setNewProject] = useState(false)
  const [pending, start] = useTransition()
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    let current = true
    let busy = false
    let delay = 5000
    const controller = new AbortController()
    const check = async () => {
      clearTimeout(timer)
      if (busy || document.hidden || !navigator.onLine || !current) return
      busy = true
      try {
        const url = new URL('/api/hub/' + resource, location.origin)
        url.searchParams.set('summary', '1')
        if (usageVersion) url.searchParams.set('overview', '1')
        const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.any?.([controller.signal, AbortSignal.timeout(15000)]) ?? controller.signal })
        if (!current) return
        if (response.status === 401) return router.replace('/login')
        if (response.status === 404 && resource.startsWith('projects/')) return router.replace('/dashboard')
        if (!response.ok) throw new Error()
        const { data } = await response.json()
        if (!current) return
        const changed = snapshot(data) !== version || Boolean(usageVersion && data.usageVersion && usageVersion !== data.usageVersion)
        setFailed(false)
        delay = changed ? 5000 : Math.min(15000, delay + 2500)
        if (changed && !document.querySelector('.hub dialog[open], .hub-form:focus-within')) {
          if (data.newestId && data.newestId !== newestId && !data.items.some((item: { id: string }) => item.id === data.newestId)) setNewProject(true)
          start(() => router.refresh())
        }
      } catch {
        if (current) {
          setFailed(true)
          delay = Math.min(60000, delay * 2)
        }
      } finally {
        busy = false
        if (current && !document.hidden) timer = setTimeout(check, delay)
      }
    }
    timer = setTimeout(check, delay)
    document.addEventListener('visibilitychange', check)
    window.addEventListener('online', check)
    window.addEventListener('focus', check)
    return () => {
      current = false
      controller.abort()
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('online', check)
      window.removeEventListener('focus', check)
    }
  }, [resource, router, version, newestId, usageVersion])

  return <div className="hub-live">
    {newProject && <Link href="/dashboard" title="New project · View all" aria-label="New project · View all" onClick={() => setNewProject(false)}>
      <FolderPlus size={17} aria-hidden /><span>New project · View all</span>
    </Link>}
    <button type="button" aria-label="Refresh from Hub" title="Refresh from Hub" onClick={() => start(() => router.refresh())} disabled={pending}>
      {failed ? <CloudOff size={17} /> : <Cloud size={17} />}
      <span role="status">{failed ? 'Update failed · Retry' : pending ? 'Refreshing…' : 'Auto-refresh on'}</span>
      <RefreshCw size={15} />
    </button>
  </div>
}
