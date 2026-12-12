'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { BookmarkPlus, X } from 'lucide-react'
import { AuthForm } from '@/app/(account)/auth-form'

export type LibraryExampleSelection = { collection: string; slug: string; variant?: string }

export function AddExampleToLibrary({ example, className = 'al-button' }: {
  example: LibraryExampleSelection
  className?: string
}) {
  const [mode, setMode] = useState<'closed' | 'login' | 'save'>('closed')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const inFlight = useRef(false)
  const title = useId()

  useEffect(() => {
    if (mode !== 'closed' && dialog.current && !dialog.current.open) {
      dialog.current.showModal()
      dialog.current.querySelector<HTMLInputElement>('input[name="email"]')?.focus()
    }
  }, [mode])

  async function save() {
    if (inFlight.current) return
    inFlight.current = true
    setSaving(true)
    setError('')
    try {
      const response = await fetch('/api/hub/library/' + encodeURIComponent(example.collection) + '/' + encodeURIComponent(example.slug), {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ variant: example.variant ?? 'default' }),
      })
      if (response.status === 401) {
        setMode('login')
        return
      }
      if (!response.ok) {
        const result = await response.json().catch(() => null)
        throw new Error(result?.message || 'Chorono could not save this example.')
      }
      window.location.assign('/dashboard/library')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Chorono could not save this example.')
    } finally {
      inFlight.current = false
      setSaving(false)
    }
  }

  return <>
    <button ref={trigger} type="button" className={className} aria-haspopup="dialog" disabled={saving} onClick={() => void save()}>
      <BookmarkPlus size={17} aria-hidden="true" /> {saving ? 'Saving…' : 'Add to my library'}
    </button>
    {mode === 'closed' && error && <p className="al-library-save-error" role="alert">{error}</p>}
    <dialog ref={dialog} className="auth-dialog" aria-labelledby={title}
      onCancel={event => { if (saving) event.preventDefault() }}
      onClose={() => { setError(''); setMode('closed'); trigger.current?.focus() }}>
      <header className="auth-dialog-header">
        <h2 id={title}>{mode === 'save' ? 'Add to my library' : 'Sign in to save this example'}</h2>
        <button type="button" className="auth-dialog-close" aria-label="Close sign in" disabled={saving} onClick={() => dialog.current?.close()}>
          <X size={19} aria-hidden="true" />
        </button>
      </header>
      {mode === 'login' && <>
        <p>Sign in to add this animation to your Chorono library.</p>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <AuthForm mode="login" onSignedIn={async () => {
          if (!dialog.current?.open) return
          setMode('save')
          await save()
        }} />
      </>}
      {mode === 'save' && (error ? <>
        <p className="auth-error" role="alert">{error}</p>
        <button type="button" className="al-button" disabled={saving} onClick={() => void save()}>Try again</button>
      </> : <p role="status">Saving to your library…</p>)}
    </dialog>
  </>
}
