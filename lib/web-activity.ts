export type ActivityGate = { session: string; nextAt: number }

/** Report foreground page visits and real interactions. No input values,
 * page URL, user ID, client timestamp or idle heartbeat are sent. */
export function observeActivity(session: string, gate: ActivityGate, signal: AbortSignal) {
  if (gate.session !== session) {
    gate.session = session
    gate.nextAt = 0
  }
  const report = (event?: Event) => {
    if (signal.aborted || gate.session !== session || event?.isTrusted === false ||
        document.visibilityState !== 'visible' || !document.hasFocus()) return
    const now = performance.now()
    if (now < gate.nextAt) return
    gate.nextAt = now + 60_000
    void fetch('/auth/activity', {
      method: 'POST', headers: { 'x-activity-session': session }, referrerPolicy: 'no-referrer',
      cache: 'no-store', keepalive: true,
    }).catch(() => { /* Retry on the next interaction, never in the background. */ })
  }
  const options = { capture: true, passive: true, signal }
  for (const name of ['pointerdown', 'wheel', 'keydown']) window.addEventListener(name, report, options)
  window.addEventListener('focus', report, { signal })
  report()
}
