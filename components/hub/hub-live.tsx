'use client'

import { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { RefreshCw, CloudOff, Cloud, FolderPlus } from 'lucide-react'
import { snapshot } from '@/lib/hub-view'
import { compareVersions, hubChangeKey, type ProjectVersion } from '@/lib/hub-sync'

type LiveProps = {
  resource: string
  version: string
  newestId?: string
  usageVersion?: string
  projects?: ProjectVersion[]
  openProject?: string
}

export function HubLive({ resource, version, newestId, usageVersion, projects, openProject }: LiveProps) {
  const router = useRouter()
  const [failed, setFailed] = useState(false)
  const [newProject, setNewProject] = useState(false)
  const [pending, start] = useTransition()
  const batch = projects?.length ? JSON.stringify({ projects }) : ''
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    let current = true
    let busy = false
    let delay = 5000
    let nextBatch = Boolean(batch)
    let notified = false
    const controller = new AbortController()
    const watched: ProjectVersion[] = batch ? JSON.parse(batch).projects : []
    // Alternate a single batch with the page/account summary. The latter also
    // sees arrivals outside this filter, quota edits and reserved upload space.
    const check = async () => {
      clearTimeout(timer)
      if (busy || document.hidden || !navigator.onLine || !current) return
      busy = true
      try {
        if (document.querySelector('.hub dialog[open], .hub-form:focus-within')) return
        const signaled = notified
        notified = false
        const pollProjects = signaled ? Boolean(openProject && batch) : nextBatch
        // A temporary failure on one endpoint must not stall the other.
        nextBatch = Boolean(batch) && !pollProjects
        const url = new URL('/api/hub/' + (pollProjects ? 'projects/revisions' : resource), location.origin)
        if (!pollProjects) {
          url.searchParams.set('summary', '1')
          if (usageVersion !== undefined) url.searchParams.set('overview', '1')
        }
        const response = await fetch(url, {
          cache: 'no-store',
          signal: AbortSignal.any?.([controller.signal, AbortSignal.timeout(15000)]) ?? controller.signal,
          ...(pollProjects && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: batch }),
        })
        if (!current) return
        if (response.status === 401) return router.replace('/login')
        if (!response.ok) throw new Error()
        const { data } = await response.json()
        if (!current) return
        const result = pollProjects ? compareVersions(watched, data, openProject) : null
        const changed = signaled || (result ? result.changed :
          (resource === 'dashboard' ? data.version : snapshot(data)) !== version ||
          (usageVersion !== undefined && data.usageVersion !== undefined && usageVersion !== data.usageVersion))
        setFailed(false)
        delay = changed ? 5000 : Math.min(batch ? 7500 : 15000, delay + 2500)
        if (changed && !document.hidden && !document.querySelector('.hub dialog[open], .hub-form:focus-within')) {
          if (result?.removed) {
            router.replace('/dashboard')
            router.refresh()
            return
          }
          if (data.newestId && data.newestId !== newestId && !data.items.some((item: ProjectVersion) => item.id === data.newestId)) setNewProject(true)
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
    const onStorage = (event: StorageEvent) => {
      if (event.key !== hubChangeKey) return
      notified = true
      void check()
    }
    timer = setTimeout(check, delay)
    document.addEventListener('visibilitychange', check)
    window.addEventListener('online', check)
    window.addEventListener('focus', check)
    window.addEventListener('storage', onStorage)
    return () => {
      current = false
      controller.abort()
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('online', check)
      window.removeEventListener('focus', check)
      window.removeEventListener('storage', onStorage)
    }
  }, [resource, router, version, newestId, usageVersion, batch, openProject])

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
