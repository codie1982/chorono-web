'use client'

import { useEffect, useState, useTransition, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowDown, ArrowUp, ChevronRight, Search, SlidersHorizontal, X } from 'lucide-react'
import { projectModes } from '@/lib/hub'
import { assetKinds, type AssetKind } from '@/lib/hub-storage'
import { dateFilters, searchHref, searchPath, searchSorts, units, type SearchValues } from '@/lib/hub-search'

const labels: Record<string, string> = {
  name: 'Name', mode: 'Mode', favorite: 'Favorites', minSize: 'Min', maxSize: 'Max',
  projectName: 'Project', projectId: 'Project ID', assetId: 'Asset ID', kind: 'Type', extension: 'Extension',
  path: 'Path', ...dateFilters,
}

function chip(values: SearchValues, key: string) {
  const raw = values[key]
  if (key === 'favorite') return raw === 'true' ? 'Favorites only' : 'Not in favorites'
  const value = key === 'mode' ? projectModes.find(([id]) => id === raw)?.[1] ?? raw
    : key === 'kind' && Object.prototype.hasOwnProperty.call(assetKinds, raw) ? assetKinds[raw as AssetKind]
    : key.endsWith('Size') ? raw + ' ' + values.unit : raw
  return labels[key] + ' · ' + value
}

type Props = { values: SearchValues; active: string[]; error: string }
export function SearchForm({ values, active, error }: Props) {
  const router = useRouter()
  const [expanded, setExpanded] = useState(Boolean(error))
  const [pending, start] = useTransition()
  useEffect(() => { setExpanded(Boolean(error)) }, [error])
  const assets = values.scope === 'assets'
  const ascending = values.direction === 'asc'
  const placeholder = assets ? 'File, path or ID' : values.scope === 'projects' ? 'Project name or ID' : 'Project, file or ID'

  function apply(form: HTMLFormElement, changes: Record<string, string> = {}) {
    const fields: Record<string, string> = {}
    new FormData(form).forEach((value, key) => { fields[key] = String(value).trim() })
    const href = searchHref(fields, changes)
    start(() => router.push(href, { scroll: false }))
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!error) setExpanded(false)
    // On mobile the last filter can be more than a screen below the results heading.
    if (event.currentTarget.getBoundingClientRect().top < 0) window.scrollTo(0, 0)
    apply(event.currentTarget)
  }
  const reset = searchHref({ scope: values.scope, q: values.q })
  return <form key={JSON.stringify(values)} className="hub-form find-form" role="search" action={searchPath} onSubmit={submit} aria-busy={pending}>
    <input type="hidden" name="scope" value={values.scope} />
    <input type="hidden" name="direction" value={values.direction} />
    <div className="find-main">
      <div className="find-input"><Search size={20} aria-hidden />
        <input id="workspace-query" aria-label="Search workspace" type="search" name="q" maxLength={120}
          placeholder={placeholder} defaultValue={values.q} aria-describedby={error ? 'find-error' : undefined} />
      </div>
      <button className="hub-button find-filters" type="button" aria-expanded={expanded} aria-controls="find-options"
        onClick={() => setExpanded(!expanded)}><SlidersHorizontal size={17} aria-hidden />Filters{active.length > 0 && <span>{active.length}</span>}</button>
      <button type="submit" className="hub-button hub-primary" disabled={pending}>{pending ? 'Searching…' : 'Search'}</button>
    </div>
    <div className="find-toolbar">
      <div className="hub-tabs" role="group" aria-label="Search in">
        {(['all', 'projects', 'assets'] as const).map(scope =>
          <button key={scope} type="button" aria-pressed={values.scope === scope} disabled={pending}
            onClick={event => apply(event.currentTarget.form!, { scope })}>
            {{ all: 'All results', projects: 'Projects', assets: 'Assets' }[scope]}
          </button>)}
      </div>
      <div className="find-order">
        <select name="sort" defaultValue={values.sort} aria-label="Sort by"
          onChange={event => apply(event.currentTarget.form!, { direction: event.currentTarget.value === 'name' ? 'asc' : 'desc' })}>
          {Object.entries(searchSorts).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
        </select>
        <button type="button" className="hub-button hub-icon-button" aria-label={ascending ? 'Sort descending' : 'Sort ascending'}
          title={ascending ? 'Sort descending' : 'Sort ascending'} onClick={event => apply(event.currentTarget.form!, { direction: ascending ? 'desc' : 'asc' })}>
          {ascending ? <ArrowUp size={17} aria-hidden /> : <ArrowDown size={17} aria-hidden />}
        </button>
      </div>
    </div>
    {active.length > 0 && <div className="find-chips" aria-label="Active filters">
      {active.map(key => {
        const text = chip(values, key)
        return <Link key={key} href={searchHref(values, { [key]: '' })} scroll={false}
          aria-label={'Remove ' + text} title={text}><span>{text}</span><X size={14} aria-hidden /></Link>
      })}
      <Link className="hub-text" href={reset} scroll={false}>Clear filters</Link>
    </div>}
    {error && <p id="find-error" role="alert" className="hub-error">{error}</p>}
    <div id="find-options" hidden={!expanded}>
      <div className="find-fields">
        <label>{assets ? 'File name' : values.scope === 'projects' ? 'Project name' : 'Name contains'}
          <input name="name" defaultValue={values.name} maxLength={120} placeholder="Any name" />
        </label>
        <label>Project mode<select name="mode" defaultValue={values.mode}><option value="">Any mode</option>
          {projectModes.map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select></label>
        <label>Favorites<select name="favorite" defaultValue={values.favorite}><option value="">All projects</option>
          <option value="true">Favorites only</option><option value="false">Not in favorites</option></select></label>
        {assets && <>
          <label>Project name<input name="projectName" maxLength={120} defaultValue={values.projectName} placeholder="Any project" /></label>
          <label>File type<select name="kind" defaultValue={values.kind}><option value="">Any type</option>
            {Object.entries(assetKinds).map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select></label>
          <label>Extension<input name="extension" maxLength={33} defaultValue={values.extension} placeholder="e.g. png" /></label>
          <label className="find-wide">Path contains<input name="path" maxLength={768} defaultValue={values.path} placeholder="assets/raw" /></label>
        </>}
      </div>
      <div className="find-fields">
        <label>Minimum size<input name="minSize" type="number" min="0" step="any" placeholder="0" defaultValue={values.minSize} /></label>
        <label>Maximum size<input name="maxSize" type="number" min="0" step="any" placeholder="No limit" defaultValue={values.maxSize} /></label>
        <label>Size unit<select name="unit" defaultValue={values.unit}>{Object.keys(units).map(key => <option key={key}>{key}</option>)}</select></label>
      </div>
      <div className="find-fields find-dates">
        {Object.entries(dateFilters).map(([key, text]) => <label key={key}>{text}
          <input type="date" name={key} defaultValue={values[key]} /></label>)}
      </div>
      <p>Dates include the entire day in UTC.{assets && ' Updated dates refer to the project.'}</p>
      <details open={Boolean(values.projectId || values.assetId)}>
        <summary><ChevronRight size={15} aria-hidden />Exact IDs</summary>
        <div className="find-fields find-ids">
          <label>Project ID<input name="projectId" maxLength={36} defaultValue={values.projectId} placeholder="Project UUID" /></label>
          {assets && <label>Asset ID<input name="assetId" maxLength={36} defaultValue={values.assetId} placeholder="Asset UUID" /></label>}
        </div>
      </details>
      <div className="hub-row">
        {!assets ? <button type="button" className="hub-text" onClick={event => apply(event.currentTarget.form!, { scope: 'assets' })}>
          Filter assets by type or path <ChevronRight size={16} aria-hidden /></button> : <span />}
        <div className="hub-actions">
          <button type="button" className="hub-button" onClick={event => {
            event.currentTarget.form?.reset()
            router.push(reset, { scroll: false })
            setExpanded(false)
          }}>Reset filters</button>
          <button className="hub-button hub-primary" type="submit" disabled={pending}>{pending ? 'Searching…' : 'Apply filters'}</button>
        </div>
      </div>
    </div>
    {pending && <span role="status" className="find-progress">Updating results…</span>}
  </form>
}
