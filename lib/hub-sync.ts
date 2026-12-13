import type { HubProject } from './hub'

export type ProjectVersion = Pick<HubProject, 'id' | 'revision'>
type AssetVersion = { projectId: string; revision: number }
export const hubChangeKey = 'chorono.hub-changed'

// A page contains at most 24 projects or 25 assets. Never send paths, names
// or account identifiers to the revision endpoint.
export function projectVersions(rows: (ProjectVersion | AssetVersion)[]): ProjectVersion[] {
  const projects = new Map<string, number>()
  for (const row of rows) {
    const id = 'projectId' in row ? row.projectId : row.id
    projects.set(id, row.revision)
  }
  return Array.from(projects, ([id, revision]) => ({ id, revision }))
}

// Hub returns one entry per requested project, in request order. An incomplete
// response must not make the page look current or redirect the user.
export function compareVersions(projects: ProjectVersion[], data: unknown, openProject?: string) {
  const items = data && typeof data === 'object' && 'items' in data ? data.items : null
  if (!Array.isArray(items) || items.length !== projects.length) throw new Error('Incomplete revision list.')
  let changed = false
  let removed = false
  for (const [i, { id, revision }] of projects.entries()) {
    const item = items[i]
    if (item?.id !== id || !['changed', 'unchanged', 'deleted', 'missing'].includes(item.status) ||
      (item.status !== 'missing' && (!Number.isSafeInteger(item.revision) || item.revision <= 0))) {
      throw new Error('Invalid project revision.')
    }
    if (item.status !== 'unchanged' || item.revision !== revision) changed = true
    if (openProject === id && ['deleted', 'missing'].includes(item.status)) removed = true
  }
  return { changed, removed }
}

export type DeleteTarget = {
  projectId: string
  projectName: string
  revision: number
  bytes: number
  returnTo?: string
} & ({ kind: 'project'; assetCount: number } | { kind: 'asset'; assetId: string; path: string })

export function projectTarget(project: Pick<HubProject, 'id' | 'name' | 'revision' | 'byteCount' | 'assetCount'>, returnTo?: string): DeleteTarget {
  return {
    kind: 'project', projectId: project.id, projectName: project.name, revision: project.revision,
    assetCount: project.assetCount, bytes: project.byteCount, returnTo,
  }
}

export function assetTarget(project: Pick<HubProject, 'id' | 'name' | 'revision'>,
  file: { id: string; path: string; size: number }, returnTo?: string): DeleteTarget {
  return {
    kind: 'asset', projectId: project.id, projectName: project.name, revision: project.revision,
    assetId: file.id, path: file.path, bytes: file.size, returnTo,
  }
}

export function deleteRequest(target: DeleteTarget) {
  const resource = '/api/hub/projects/' + target.projectId
  const confirmId = target.kind === 'asset' ? target.assetId : target.projectId
  return {
    href: target.kind === 'asset' ? resource + '/assets/' + target.assetId : resource,
    body: JSON.stringify({ revision: target.revision, confirmId }),
  }
}

// Limit the proxy to a single explicit target at the reviewed revision.
// The Server independently checks ownership, current revision and library rules.
export function validDeleteBody(raw: ArrayBuffer, target: string) {
  try {
    const value = JSON.parse(new TextDecoder().decode(raw))
    return value?.confirmId === target && Number.isSafeInteger(value.revision) &&
      value.revision > 0 && Object.keys(value).length === 2
  } catch { return false }
}

export function deletedBytes(target: DeleteTarget, result: {
  projectId?: string; assetId?: string; deleted?: string; revision?: number; freedBytes?: number
} | null) {
  if (result?.projectId !== target.projectId || result.deleted !== target.kind ||
    result.assetId !== (target.kind === 'asset' ? target.assetId : undefined) ||
    result.revision !== target.revision + 1 || typeof result.freedBytes !== 'number' ||
    !Number.isSafeInteger(result.freedBytes) || result.freedBytes < 0) return null
  return result.freedBytes
}

// A signal, never project or user data. Polling still works when storage is disabled.
export function announceHubChange() {
  try { localStorage.setItem(hubChangeKey, String(Date.now())) } catch {}
}
