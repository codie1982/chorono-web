'use client'

import { useEffect, useRef, useState } from 'react'

export function DesktopReturn({ attempt }: { attempt: string }) {
  const started = useRef(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (started.current) return
    started.current = true
    async function openEditor() {
      try {
        const response = await fetch('/auth/desktop', {
          method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ attempt }),
        })
        if (!response.ok) {
          const data = await response.json().catch(() => null)
          throw new Error(data?.message || 'Start a new sign-in from Chorono Editor.')
        }
        const { data } = await response.json()
        const callback = new URL(data.callback)
        if (callback.protocol !== 'http:' || callback.hostname !== '127.0.0.1' || !callback.port ||
            callback.pathname !== '/oauth/callback' || callback.username || callback.password) {
          throw new Error('Start a new sign-in from Chorono Editor.')
        }
        window.location.replace(callback.href)
      } catch (failure) {
        setError(failure instanceof Error ? failure.message : 'Could not reach Chorono Editor.')
      }
    }
    void openEditor()
  }, [attempt])

  return error ? <p className="auth-error" role="alert">{error}</p>
    : <p className="auth-notice" role="status">Opening Chorono Editor…</p>
}
