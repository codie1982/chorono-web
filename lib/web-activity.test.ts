import { afterEach, expect, test, vi } from 'vitest'
import { observeActivity } from './web-activity'

afterEach(() => vi.unstubAllGlobals())

test('only visible foreground visits and trusted interactions emit throttled, session-bound signals', () => {
  const emit = new Map<string, (e: { isTrusted: boolean }) => void>()
  const post = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
  const page = { visibilityState: 'hidden', hasFocus: () => true }
  const clock = { now: () => 0 }
  vi.stubGlobal('fetch', post)
  vi.stubGlobal('window', { addEventListener: (name: string, callback: () => void) => emit.set(name, callback) })
  vi.stubGlobal('document', page)
  vi.stubGlobal('performance', clock)
  const gate = { session: '', nextAt: 0 }
  const first = new AbortController()
  observeActivity('first', gate, first.signal)
  emit.get('keydown')!({ isTrusted: true })
  page.visibilityState = 'visible'
  emit.get('wheel')!({ isTrusted: false })
  expect(post).not.toHaveBeenCalled()
  emit.get('focus')!({ isTrusted: true })
  emit.get('pointerdown')!({ isTrusted: true })
  expect(post).toHaveBeenCalledTimes(1)
  expect(post.mock.calls[0][0]).toBe('/auth/activity')
  expect(post.mock.calls[0][1].body).toBeUndefined()
  expect(post.mock.calls[0][1].headers).toEqual({ 'x-activity-session': 'first' })
  clock.now = () => 60000
  page.hasFocus = () => false
  emit.get('keydown')!({ isTrusted: true })
  expect(post).toHaveBeenCalledTimes(1)
  page.hasFocus = () => true
  emit.get('wheel')!({ isTrusted: true })
  expect(post).toHaveBeenCalledTimes(2)
  const oldListener = emit.get('pointerdown')!
  first.abort()
  observeActivity('second', gate, new AbortController().signal)
  clock.now = () => 200000
  oldListener({ isTrusted: true })
  expect(post).toHaveBeenCalledTimes(3)
  expect(post.mock.calls[2][1].headers).toEqual({ 'x-activity-session': 'second' })
})
