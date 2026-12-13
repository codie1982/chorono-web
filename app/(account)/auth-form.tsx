'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { loginDestination } from '@/lib/account-lifecycle'
import { AccountReceipt } from './lifecycle-controls'
import { ArrowRight, Eye, EyeOff, Mail } from 'lucide-react'

export type AuthMode = 'login' | 'register' | 'forgot-password' | 'verify-email' | 'reset-password'
const actions = {
  login: 'Sign in',
  register: 'Send verification link',
  'forgot-password': 'Send reset link',
  'verify-email': 'Create account',
  'reset-password': 'Save new password',
}

export function AuthForm({ mode, desktop, onSignedIn, confirmAccount }: {
  mode: AuthMode; desktop?: string; confirmAccount?: boolean; onSignedIn?(): Promise<void>
}) {
  const [ready, setReady] = useState(false)
  const [visible, setVisible] = useState(false)
  const [pending, setPending] = useState(false)
  const [sent, setSent] = useState(false)
  const [token, setToken] = useState<string>()
  const [error, setError] = useState('')
  const notice = useRef<HTMLDivElement>(null)
  const formError = useRef<HTMLParagraphElement>(null)
  const login = mode === 'login'
  const enroll = mode === 'register'
  const finish = mode === 'verify-email' || mode === 'reset-password'
  const showPassword = finish || login

  useEffect(() => { setReady(true) }, [])
  useEffect(() => {
    if (!finish) return
    const hash = window.location.hash.slice(1)
    setToken(/^[A-Za-z0-9_-]{43}$/.test(hash) ? hash : '')
    if (hash) window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search)
  }, [finish])
  useEffect(() => { if (error) formError.current?.focus() }, [error])
  useEffect(() => { if (sent) notice.current?.focus() }, [sent])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const fields = new FormData(event.currentTarget)
    const read = (key: string) => String(fields.get(key) ?? '')
    const password = read('password')
    if (finish && password !== read('passwordConfirm')) {
      setError('Passwords do not match.')
      return
    }
    const otp = read('otp').trim()
    const body = finish ? { token, password }
      : login ? { email: read('email'), password, remember: fields.has('remember'), ...(otp && { otp }) }
      : { email: read('email'), ...(enroll && { firstName: read('firstName'), lastName: read('lastName') }) }
    setPending(true)
    setError('')
    try {
      const response = await fetch('/auth/' + mode, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      })
      if (!response.ok) {
        const data = await response.json().catch(() => null)
        setError(data?.message || 'We couldn’t complete your request. Try again.')
        return
      }
      if (login) {
        const data = response.status === 204 ? null : (await response.json()).data
        const recovery = data?.recoveryOnly === true
        if (onSignedIn && !recovery) await onSignedIn()
        else window.location.replace(loginDestination(recovery, desktop, confirmAccount))
      } else if (finish) {
        const data = await response.json().catch(() => null)
        window.location.assign(mode === 'reset-password' ? '/login?reset=1'
          : data?.signedIn ? '/dashboard' : '/login?created=1')
      } else {
        setSent(true)
      }
    } catch {
      setError('We couldn’t reach Chorono. Check your connection and try again.')
    } finally {
      setPending(false)
    }
  }

  if (sent) return <div ref={notice} tabIndex={-1} className="auth-success">
    <span className="auth-success-icon"><Mail size={23} aria-hidden="true" /></span>
    <h2>Check your email</h2>
    <p>{enroll ? 'If this address can be registered, we’ve sent a verification link.' : 'If an account matches this address, we’ve sent a reset link.'}</p>
    <a className="auth-text-link" href="/login">Back to sign in</a>
    <button className="auth-text-link" type="button" onClick={() => setSent(false)}>Use a different email</button>
  </div>

  if (finish && token === '') return <div className="auth-success">
    <h2>This link is invalid</h2>
    <p>Request a new link to continue.</p>
    <a className="auth-text-link" href={mode === 'verify-email' ? '/register' : '/forgot-password'}>Request a new link</a>
  </div>

  return <>
    {login && !onSignedIn && <AccountReceipt />}
    <form method="post" onSubmit={submit} className="auth-form" aria-busy={pending}>
      {error && <p ref={formError} tabIndex={-1} role="alert" className="auth-error">{error}</p>}
      {enroll && <div className="auth-name-row">
        <label className="auth-field">First name<input name="firstName" autoComplete="given-name" maxLength={80} required /></label>
        <label className="auth-field">Last name<input name="lastName" autoComplete="family-name" maxLength={80} required /></label>
      </div>}
      {!finish && <label className="auth-field">Email address<input type="email" name="email" maxLength={254}
        autoComplete={login ? 'username' : 'email'} autoCapitalize="none" spellCheck={false} required /></label>}
      {showPassword && <div className="auth-field">
        <div className="auth-label-row">
          <label htmlFor="auth-password">{mode === 'reset-password' ? 'New password' : 'Password'}</label>
          {login && <a href="/forgot-password" target={onSignedIn ? '_blank' : undefined}>Forgot password?</a>}
        </div>
        <div className="auth-password">
          <input id="auth-password" name="password" type={visible ? 'text' : 'password'}
            autoComplete={login ? 'current-password' : 'new-password'} minLength={finish ? 12 : undefined}
            maxLength={finish ? 128 : 512} aria-describedby={finish ? 'auth-password-help' : undefined} required />
          <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(!visible)}>
            {visible ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
          </button>
        </div>
        {finish && <small id="auth-password-help">Use at least 12 characters.</small>}
      </div>}
      {finish && <label className="auth-field">Confirm password<input name="passwordConfirm"
        type={visible ? 'text' : 'password'} autoComplete="new-password" minLength={12} maxLength={128} required /></label>}
      {login && <>
        <label className="auth-choice"><input name="remember" type="checkbox" defaultChecked /> Stay signed in</label>
        <details className="auth-otp"><summary>Use a verification code</summary>
          <label className="auth-field">Verification code<input name="otp" inputMode="numeric" autoComplete="one-time-code"
            pattern="[0-9]{6,8}" maxLength={8} /></label>
        </details>
      </>}
      <button className="auth-submit" type="submit" disabled={!ready || pending || (finish && !token)}>
        {pending ? 'Please wait…' : onSignedIn ? 'Sign in and save' : actions[mode]} <ArrowRight size={19} aria-hidden="true" />
      </button>
    </form>
    <div className="auth-switch">
      {login ? <>New to Chorono? <a href="/register" target={onSignedIn ? '_blank' : undefined}>Create an account</a></>
        : enroll ? <>Already have an account? <a href="/login">Sign in</a></>
        : <a href="/login">Back to sign in</a>}
    </div>
  </>
}
