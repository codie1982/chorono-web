'use client'

import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, PauseCircle, Trash2 } from 'lucide-react'
import { deadline, type AccountAction } from '@/lib/account-lifecycle'

const receiptKey = 'chorono.account.change'
const labels: Record<AccountAction, string> = {
  'deactivate': 'Deactivate account',
  'request-deletion': 'Request deletion',
  'reactivate': 'Reactivate account',
  'cancel-deletion': 'Cancel deletion',
}

function receipt(action: AccountAction, due: string | null, suspended: boolean) {
  switch (action) {
    case 'deactivate':
      return 'Your account is deactivated. Sign in and choose Reactivate account whenever you’re ready to return.'
    case 'request-deletion':
      return 'Deletion scheduled. Sign in and choose Cancel deletion before ' + (deadline(due) ?? 'the 14-day deadline') + ' to keep your account.'
    case 'reactivate':
      return 'Your account is active again. Sign in to open your projects.'
    case 'cancel-deletion':
      return 'Deletion cancelled. Your projects and assets are safe. ' + (suspended ? 'Account access is still suspended.' : 'Sign in to continue.')
  }
}

export function RecoveryDeadline({ due }: { due: string }) {
  // Render UTC on the server, then show the same instant in the browser's time zone.
  const [text, setText] = useState(() => deadline(due, 'UTC'))
  useEffect(() => { setText(deadline(due)) }, [due])
  return text && <p className="auth-notice">Cancel before<br /><strong><time dateTime={due}>{text}</time></strong></p>
}

export function AccountReceipt() {
  const [message, setMessage] = useState('')
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(receiptKey) || 'null')
      sessionStorage.removeItem(receiptKey)
      if (saved && Date.now() - saved.at < 60000 && typeof saved.message === 'string') setMessage(saved.message)
    } catch { /* Storage is optional. */ }
  }, [])
  return message ? <p className="auth-notice" role="status">{message}</p> : null
}

type Props = { action: AccountAction; binding: string; email?: string; contents?: string }

export function LifecycleControl({ action, binding, email, contents }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [reauth, setReauth] = useState(false)
  const [address, setAddress] = useState('')
  const [completed, setCompleted] = useState('')
  const submitted = useRef(false)
  const deleting = action === 'request-deletion'
  const recovery = action === 'reactivate' || action === 'cancel-deletion'
  const matched = !deleting || (!!email && address.trim() === email)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || submitted.current || reauth || !matched || completed) return
    setPending(true)
    setError('')
    try {
      const response = await fetch('/auth/lifecycle/' + action, {
        method: 'POST', cache: 'no-store', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-Account-Session': binding },
        body: JSON.stringify({ confirm: action }),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok || result?.data?.signedOut !== true) {
        const expired = response.status === 401 || result?.code === 'REAUTH_REQUIRED'
        setReauth(expired)
        setError(expired ? 'Sign in again to confirm this change.' : result?.message || 'Check your account status before trying again.')
        return
      }
      submitted.current = true
      const message = receipt(action, result.data.deletionDueAt, result.data.suspended)
      try {
        localStorage.setItem('chorono.signed-out', String(Date.now()))
        localStorage.removeItem('chorono.signed-out')
      } catch { /* The server has already ended all sessions. */ }
      try {
        sessionStorage.setItem(receiptKey, JSON.stringify({ message, at: Date.now() }))
        window.location.replace('/login')
      } catch {
        setCompleted(message)
      }
    } catch {
      setError('We couldn’t verify the result. Sign in to check your account before trying again.')
      setReauth(true)
    } finally {
      if (!submitted.current) setPending(false)
    }
  }

  const feedback = completed ? <p role="status">{completed} <a href="/login">Sign in</a></p> :
    error && <p className={recovery ? 'auth-error' : 'hub-error'} role="alert">{error}</p>
  const confirm = reauth ? <a className={recovery ? 'auth-text-link' : 'hub-button hub-primary'} href="/login?confirm=account">Sign in again</a> :
    <button disabled={pending || !matched} type="submit" className={recovery ? 'auth-submit' : 'hub-button ' + (deleting ? 'account-danger' : 'hub-primary')}>
      {pending ? 'Please wait…' : labels[action]}{recovery && <ArrowRight size={18} aria-hidden />}
    </button>

  if (recovery) return <form className="auth-form" onSubmit={submit} aria-busy={pending}>
    {feedback}{!completed && confirm}
  </form>

  return <>
    <button type="button" className={'hub-button' + (deleting ? ' account-danger' : '')} aria-haspopup="dialog"
      onClick={() => { setAddress(''); setError(''); dialog.current?.showModal() }}>
      {deleting ? <Trash2 size={17} aria-hidden /> : <PauseCircle size={17} aria-hidden />}{labels[action]}
    </button>
    <dialog ref={dialog} className="hub-modal account-modal" aria-labelledby={title} onClose={() => setAddress('')}
      onCancel={event => { if (pending || completed) event.preventDefault() }}>
      <form className="hub-form" onSubmit={submit} aria-busy={pending}>
        <h2 id={title}>{deleting ? 'Schedule account deletion?' : 'Pause your account?'}</h2>
        {!completed && <>
          <p>You’ll be signed out on all devices. Cloud sync will stop.</p>
          {deleting ? <>
            <p>You have <strong>14 days</strong> to sign in and cancel. After that, your account and all cloud content will be permanently deleted. Local files stay on your devices.</p>
            {contents && <strong>{contents}</strong>}
            <label>Type your email to confirm <span>{email}</span>
              <input type="text" inputMode="email" autoComplete="off" spellCheck={false} value={address} required
                disabled={pending} onChange={event => setAddress(event.target.value)} />
            </label>
          </> : <p>Your account will be hidden. Your projects and assets will stay in the cloud. Sign in to reactivate at any time.</p>}
        </>}
        {feedback}
        {!completed && <div className="hub-actions">
          <button className="hub-button" type="button" disabled={pending} onClick={() => dialog.current?.close()}>Go back</button>
          {confirm}
        </div>}
      </form>
    </dialog>
  </>
}
