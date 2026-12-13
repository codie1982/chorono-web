'use client'

import { useRouter } from 'next/navigation'
import { useId, useRef, useState, type ReactNode, type FormEvent } from 'react'
import { FolderPlus, Star, Plus, X } from 'lucide-react'
import { uploadLimitLabel, filename, parentFolder, projectHref, type HubFolder, type HubProject, type HubProjectDetail } from '@/lib/hub'
import { folderIndex } from '@/lib/hub-view'
import { announceHubChange } from '@/lib/hub-sync'
import { quotaSummary, storageSize, type Storage } from '@/lib/hub-storage'
import { uploadHubFile } from '@/lib/hub-upload'

type Settings = { kind: 'edit'; project: HubProject }
  | { kind: 'folder' | 'upload'; storage?: Storage; project: HubProject; folder: string; folders: HubFolder[] }
  | { kind: 'move'; project: HubProject; path: string; folders: HubFolder[] }

export function HubForm(props: Settings) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [selectedSize, setSelectedSize] = useState(0)
  const [progress, setProgress] = useState(0)
  const { kind } = props
  const isProject = kind === 'edit'
  const text = kind === 'edit' ? 'Save project' : kind === 'folder'
    ? 'Create folder' : kind === 'upload' ? 'Upload file' : 'Save location'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const name = String(fields.get('name') ?? '')
    const { project } = props
    const { revision } = project
    let href = '/api/hub/projects/' + project.id
    let method = 'POST'
    const destination = String(fields.get('destination') ?? '')
    let body: File | string
    setNotice('')
    setError('')
    if (props.kind === 'upload') {
      const file = fields.get('asset')
      if (!(file instanceof File) || !file.size) return setError('Choose a file with content.')
      setProgress(0)
      href += '/assets?' + new URLSearchParams({ folder: destination, name: file.name, revision: String(revision) })
      body = file
    } else if (props.kind === 'folder') {
      href += '/folders'
      body = JSON.stringify({ revision, name, parent: destination })
    } else if (props.kind === 'move') {
      href += '/items'
      method = 'PATCH'
      body = JSON.stringify({ revision, name, path: props.path, parent: fields.get('parent') })
    } else {
      method = 'PATCH'
      body = JSON.stringify({ revision, name, description: fields.get('description') })
    }

    setPending(true)
    try {
      const response = typeof body === 'string'
        ? await fetch(href, { method, headers: { 'Content-Type': 'application/json' }, body })
        : await uploadHubFile(href, body, setProgress, project.byteCount)
      if (response.status === 401) {
        router.replace('/login')
        return
      }
      const result = await response.json().catch(() => null)
      if (!response.ok) {
        setError(result?.message ?? (response.status === 413 ? 'The file is too large.' : 'This change could not be saved.'))
        if (response.status === 409 || result?.code === 'STORAGE_QUOTA_EXCEEDED') router.refresh()
        return
      }
      announceHubChange()
      setNotice(props.kind === 'upload' ? 'File uploaded.' : props.kind === 'folder' ? 'Folder created.' : 'Changes saved.')
      if (props.kind === 'folder' || props.kind === 'upload') {
        form.reset()
        setSelectedSize(0)
        const path = props.kind === 'folder' ? destination + '/' + name.trim().normalize('NFC') : destination
        href = projectHref(project.id, path)
      }
      form.closest('dialog')?.close()
      if (props.kind === 'move') {
        const path = String(fields.get('parent')) + '/' + name.trim().normalize('NFC')
        const asset = result?.data?.assets?.find((item: { id: string; path: string }) => item.path === path)
        const destination = asset ? projectHref(props.project.id, parentFolder(path), asset.id) : projectHref(props.project.id, path)
        router.replace(destination)
      }
      if (props.kind === 'folder' || props.kind === 'upload') router.push(href)
      router.refresh()
    } catch (failure) {
      if (props.kind === 'upload') router.refresh()
      setError(failure instanceof Error && !(failure instanceof TypeError) ? failure.message : 'Chorono Hub could not be reached. Try again.')
    } finally {
      setPending(false)
    }
  }

  const folders = props.kind === 'edit' ? [] : props.folders
  const { displayPath } = folderIndex(folders)
  const destinations = folders.filter(folder => folder.writable && (props.kind !== 'move' ||
    (folder.path !== props.path && !folder.path.startsWith(props.path + '/'))))
  return <form className="hub-form" onSubmit={submit}>
    {(props.kind === 'folder' || props.kind === 'upload') && <label>Destination folder
      <select name="destination" required defaultValue={props.folder}>
        {destinations.map(folder => <option key={folder.path} value={folder.path}>{displayPath(folder.path)}</option>)}
      </select>
    </label>}
    {props.kind === 'upload' ? <label>File
      <input type="file" name="asset" required disabled={pending} onChange={event => {
        setSelectedSize(event.target.files?.[0]?.size ?? 0)
        setError('')
      }} />
      <small aria-live="polite">{selectedSize > 0 && storageSize(selectedSize) + ' selected · '}
        Up to {uploadLimitLabel} per file{props.storage && ' · ' + quotaSummary(props.storage).message}</small>
    </label>
      : <label>{isProject ? 'Project name' : props.kind === 'move' ? 'Name' : 'Folder name'}
          <input name="name" required maxLength={120} defaultValue={props.kind === 'edit' ? props.project.name
            : props.kind === 'move' ? filename(props.path) : ''} />
        </label>}
    {isProject && <label>Description <span className="hub-optional">Optional</span>
      <textarea name="description" rows={3} maxLength={500} defaultValue={props.kind === 'edit' ? props.project.description : ''} />
    </label>}
    {props.kind === 'move' && <label>Destination folder
      <select name="parent" defaultValue={parentFolder(props.path)} required>
        {destinations
          .map(folder => <option value={folder.path} key={folder.path}>{displayPath(folder.path)}</option>)}
      </select>
    </label>}
    <button className="hub-button hub-primary" type="submit" disabled={pending}>
      {pending ? kind === 'upload' ? 'Uploading ' + progress + '%' : 'Saving…' : text}
    </button>
    {error && <p className="hub-error" role="alert">{error}</p>}
    {notice && <p className="hub-muted" role="status">{notice}</p>}
  </form>
}

export function FavoriteButton({ project }: { project: HubProject }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const label = (project.favorite ? 'Remove from favorites' : 'Add to favorites') + ': ' + project.name
  async function toggle() {
    setError('')
    setPending(true)
    try {
      const response = await fetch('/api/hub/projects/' + project.id, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ revision: project.revision, favorite: !project.favorite }),
      })
      if (response.status === 401) return router.replace('/login')
      if (!response.ok) setError((await response.json().catch(() => null))?.message ?? 'Could not update favorite.')
      else announceHubChange()
      router.refresh()
    } catch {
      setError('Could not update favorite.')
    } finally {
      setPending(false)
    }
  }
  return <div className="hub-favorite">
    <button type="button" className="hub-button hub-icon-button" title={label} aria-label={label} aria-pressed={project.favorite}
      disabled={pending} onClick={toggle}><Star size={19} fill={project.favorite ? 'currentColor' : 'none'} /></button>
    {error && <p className="hub-error" role="alert">{error}</p>}
  </div>
}

export function HubDialog({ label, icon, primary, children }: { label: string; icon: ReactNode; primary?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const title = useId()
  return <>
    <button className={'hub-button' + (primary ? ' hub-primary' : '')} aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>{icon}{label}</button>
    <dialog ref={ref} className="hub-modal" aria-labelledby={title}>
      <header><h2 id={title}>{label}</h2><button aria-label="Close" onClick={() => ref.current?.close()}><X size={19} /></button></header>
      {children}
    </dialog>
  </>
}

export function FolderActions({ project, folder, storage }: { storage?: Storage; project: Omit<HubProjectDetail, "assets">; folder: string }) {
  const destinations = project.folders.filter(entry => entry.writable)
  if (!destinations.length) return null
  const target = destinations.find(item => item.path === folder) ?? destinations.find(item => item.path === 'assets/raw') ?? destinations[0]
  return <>
    <HubDialog label="New folder" icon={<FolderPlus size={17} />}>
      <HubForm kind="folder" project={project} folder={target.path} folders={project.folders} />
    </HubDialog>
    <HubDialog label="Add content" icon={<Plus size={18} />} primary>
      <HubForm kind="upload" storage={storage} project={project} folder={target.path} folders={project.folders} />
    </HubDialog>
  </>
}
