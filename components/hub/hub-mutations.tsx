'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { Plus, Star, Upload } from 'lucide-react'
import { assetLimit, filename, folderName, modeLabels, parentFolder, projectHref, type HubFolder, type HubProject } from '@/lib/hub'

type Settings = { kind: 'create' }
  | { kind: 'edit'; project: HubProject }
  | { kind: 'folder' | 'upload'; project: HubProject; folder: string }
  | { kind: 'move'; project: HubProject; path: string; folders: HubFolder[] }

export function HubForm(props: Settings) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const { kind } = props
  const isProject = kind === 'create' || kind === 'edit'
  const text = kind === 'create' ? 'Create project' : kind === 'edit' ? 'Save project' : kind === 'folder'
    ? 'Create folder' : kind === 'upload' ? 'Upload file' : 'Save location'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const name = String(fields.get('name') ?? '')
    const project = props.kind === 'create' ? null : props.project
    const revision = project?.revision
    let href = '/api/hub/projects' + (project ? '/' + project.id : '')
    let method = 'POST'
    let contentType = 'application/json'
    let body: BodyInit
    setNotice('')
    setError('')
    if (props.kind === 'upload') {
      const file = fields.get('asset')
      if (!(file instanceof File) || !file.size) return setError('Choose a file with content.')
      if (file.size > assetLimit) return setError('Choose a file 4 MB or smaller.')
      href += '/assets?' + new URLSearchParams({ folder: props.folder, name: file.name, revision: String(revision) })
      contentType = 'application/octet-stream'
      body = file
    } else if (props.kind === 'folder') {
      href += '/folders'
      body = JSON.stringify({ revision, name, parent: props.folder })
    } else if (props.kind === 'move') {
      href += '/items'
      method = 'PATCH'
      body = JSON.stringify({ revision, name, path: props.path, parent: fields.get('parent') })
    } else if (props.kind === 'edit') {
      method = 'PATCH'
      body = JSON.stringify({ revision, name, description: fields.get('description') })
    } else {
      const modes = fields.getAll('modes')
      if (!modes.length) return setError('Choose at least one workspace.')
      body = JSON.stringify({ name, modes, description: fields.get('description') })
    }

    setPending(true)
    try {
      const response = await fetch(href, { method, headers: { 'Content-Type': contentType }, body })
      if (response.status === 401) {
        router.replace('/sign-in')
        return
      }
      const result = await response.json().catch(() => null)
      if (!response.ok) {
        setError(result?.message ?? (response.status === 413 ? 'The file is too large.' : 'This change could not be saved.'))
        if (response.status === 409) router.refresh()
        return
      }
      if (props.kind === 'create') {
        router.push(projectHref(result.data.id))
        return
      }
      setNotice(props.kind === 'upload' ? 'File uploaded.' : props.kind === 'folder' ? 'Folder created.' : 'Changes saved.')
      if (props.kind === 'folder' || props.kind === 'upload') form.reset()
      if (props.kind === 'move') {
        const path = String(fields.get('parent')) + '/' + name.trim().normalize('NFC')
        const asset = result?.data?.assets?.find((item: { id: string; path: string }) => item.path === path)
        const destination = asset ? projectHref(props.project.id, parentFolder(path), asset.id) : projectHref(props.project.id, path)
        router.replace(destination)
        if (window.location.pathname + window.location.search !== destination) return
      }
      router.refresh()
    } catch {
      setError('Chorono Hub could not be reached. Try again.')
    } finally {
      setPending(false)
    }
  }

  return <form className="hub-form" onSubmit={submit}>
    {props.kind === 'upload' ? <label>File<input type="file" name="asset" required /><small>Up to 4 MB per file</small></label>
      : <label>{isProject ? 'Project name' : props.kind === 'move' ? 'Name' : 'Folder name'}
          <input name="name" required maxLength={120} defaultValue={props.kind === 'edit' ? props.project.name
            : props.kind === 'move' ? filename(props.path) : ''} />
        </label>}
    {isProject && <label>Description <span className="hub-optional">Optional</span>
      <textarea name="description" rows={3} maxLength={500} defaultValue={props.kind === 'edit' ? props.project.description : ''} />
    </label>}
    {props.kind === 'create' && <fieldset>
      <legend>Workspaces</legend>
      <div className="hub-mode-options">{Object.entries(modeLabels).map(([mode, label]) =>
        <label key={mode}><input type="checkbox" name="modes" value={mode} defaultChecked={mode === '2d'} />{label}</label>,
      )}</div>
    </fieldset>}
    {props.kind === 'move' && <label>Destination folder
      <select name="parent" defaultValue={parentFolder(props.path)} required>
        {props.folders.filter(folder => folder.writable && folder.path !== props.path && !folder.path.startsWith(props.path + '/'))
          .map(folder => <option value={folder.path} key={folder.path}>{folder.path.split('/').map(folderName).join(' / ')}</option>)}
      </select>
    </label>}
    <button className="hub-button hub-primary" type="submit" disabled={pending}>{pending ? 'Saving…' : text}</button>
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
      if (response.status === 401) return router.replace('/sign-in')
      if (!response.ok) setError((await response.json().catch(() => null))?.message ?? 'Could not update favorite.')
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

export function FolderActions({ project, folder }: { project: HubProject; folder: string }) {
  return <div className="hub-actions hub-disclosures">
    <details><summary className="hub-button"><Plus size={16} />New folder</summary>
      <div className="hub-popover"><HubForm kind="folder" project={project} folder={folder} /></div>
    </details>
    <details><summary className="hub-button hub-primary"><Upload size={16} />Upload file</summary>
      <div className="hub-popover"><HubForm kind="upload" project={project} folder={folder} /></div>
    </details>
  </div>
}
