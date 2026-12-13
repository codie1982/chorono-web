'use client'

import { createContext, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { CheckCircle2, File, Folder, Trash2, X } from 'lucide-react'
import { filename } from '@/lib/hub'
import { storageSize } from '@/lib/hub-storage'
import { announceHubChange, deletedBytes, deleteRequest, type DeleteTarget } from '@/lib/hub-sync'

const OpenDelete = createContext<((item: DeleteTarget) => void) | null>(null)

export function DeleteButton({ target, compact }: { target: DeleteTarget; compact?: boolean }) {
  const open = useContext(OpenDelete)
  const label = target.kind === 'project' ? 'Delete project' : 'Delete asset'
  const name = target.kind === 'project' ? target.projectName : filename(target.path)
  return <button type="button" className={'hub-button hub-delete' + (compact ? ' hub-icon-button' : '')}
    aria-label={label + ' “' + name + '”'} aria-haspopup="dialog" title={label} onClick={() => open?.(target)}>
    <Trash2 size={17} aria-hidden />{!compact && label}
  </button>
}

// Keep one dialog outside the card grids. Its target is the version the user
// reviewed, even if a server component refreshes while the dialog is open.
export function HubDeletionProvider({ binding, children }: { binding: string; children: ReactNode }) {
  const router = useRouter()
  const route = usePathname() + '?' + useSearchParams().toString()
  const [target, setTarget] = useState<DeleteTarget>()
  const [notice, setNotice] = useState('')
  useEffect(() => { setTarget(undefined) }, [route])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 6000)
    return () => clearTimeout(timer)
  }, [notice])

  function complete(item: DeleteTarget, bytes: number) {
    setTarget(undefined)
    setNotice((item.kind === 'project' ? 'Project deleted.' : 'Asset deleted.') +
      (bytes ? ' ' + storageSize(bytes) + ' freed.' : ''))
    announceHubChange()
    if (item.returnTo) router.replace(item.returnTo)
    router.refresh()
  }

  return <OpenDelete.Provider value={item => { setNotice(''); setTarget(item) }}>
    {children}
    {target && <Confirmation item={target} binding={binding} cancel={() => setTarget(undefined)} complete={complete} />}
    {notice && <div className="hub-delete-notice">
      <CheckCircle2 size={19} aria-hidden /><span role="status">{notice}</span>
      <button type="button" aria-label="Dismiss notification" onClick={() => setNotice('')}><X size={17} aria-hidden /></button>
    </div>}
  </OpenDelete.Provider>
}

function Confirmation({ item, binding, cancel, complete }: {
  item: DeleteTarget; binding: string; cancel: () => void; complete: (item: DeleteTarget, bytes: number) => void
}) {
  const router = useRouter()
  const modal = useRef<HTMLDialogElement>(null)
  const sending = useRef(false)
  const [name, setName] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const project = item.kind === 'project'
  const label = project ? 'Delete project' : 'Delete asset'
  const matches = !project || name.normalize('NFC') === item.projectName.normalize('NFC')
  useEffect(() => { modal.current?.showModal() }, [])

  function close() {
    if (sending.current) return
    modal.current?.close()
    cancel()
    if (error) router.refresh()
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (sending.current || error || !matches) return
    sending.current = true
    setPending(true)
    const { href, body } = deleteRequest(item)
    try {
      const response = await fetch(href, {
        method: 'DELETE', body, headers: { 'Content-Type': 'application/json', 'X-Hub-Session': binding },
        cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(20000),
      })
      if (response.status === 401) {
        window.location.replace('/login')
        return
      }
      if (response.status === 404) return setError('This item is no longer available. Refresh to see the latest changes.')
      if (response.status === 409) {
        const result = await response.json().catch(() => null)
        return setError(result?.message || 'The project changed. Review it again before deleting.')
      }
      if (response.status === 403) return setError('You no longer have permission to delete this item.')
      const bytes = response.ok ? deletedBytes(item, (await response.json()).data) : null
      if (bytes === null) throw new Error()
      modal.current?.close()
      complete(item, bytes)
    } catch {
      setError('We could not confirm the deletion. Refresh to check the item before trying again.')
    } finally {
      sending.current = false
      setPending(false)
    }
  }

  return <dialog className="hub-modal hub-delete-modal" ref={modal} aria-labelledby="delete-title" aria-describedby="delete-impact"
    onCancel={event => { event.preventDefault(); close() }}>
    <form className="hub-form" onSubmit={submit} aria-busy={pending}>
      <h2 id="delete-title">{label} from Hub?</h2>
      <div className="hub-delete-item">
        {project ? <Folder size={21} aria-hidden /> : <File size={21} aria-hidden />}
        <div>
          <strong>{project ? item.projectName : filename(item.path)}</strong>
          <p>{project ? item.assetCount + (item.assetCount === 1 ? ' asset' : ' assets') : item.projectName} · {storageSize(item.bytes)}</p>
          {!project && <p>{item.path}</p>}
        </div>
      </div>
      <p id="delete-impact">{project
        ? 'This permanently deletes the cloud project and all its assets. Local copies in Editor will stay on your device.'
        : 'This permanently deletes the cloud file. Scenes that use it may lose access. Local copies in Editor will stay on your device.'}</p>
      {error ? <p className="hub-error" role="alert">{error}</p> : project &&
        <label>Type the project name to confirm
          <input type="text" required value={name} disabled={pending} onChange={event => setName(event.target.value)}
            autoComplete="off" spellCheck={false} autoCapitalize="off" />
        </label>}
      <div className="hub-actions">
        <button type="button" className="hub-button" disabled={pending} onClick={close}>{error ? 'Close and refresh' : 'Cancel'}</button>
        {!error && <button type="submit" className="hub-button hub-confirm-delete" disabled={!matches || pending}>
          <Trash2 size={16} aria-hidden />{pending ? 'Deleting…' : label}
        </button>}
      </div>
    </form>
  </dialog>
}
