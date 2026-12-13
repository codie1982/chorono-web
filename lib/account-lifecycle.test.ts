import { expect, test } from 'vitest'
import { deadline, loginDestination, recoveryAction, type AccountStatus } from './account-lifecycle'

const pending: AccountStatus = {
  recoveryOnly: true, state: 'pending_deletion', canCancelDeletion: true, canReactivate: false,
  reauthenticationRequired: false, suspended: false, deletionDueAt: '2026-12-27T21:04:05Z',
}

test('recovery takes priority over desktop approval and settings redirects', () => {
  expect(loginDestination(true, 'desktop', true)).toBe('/account/recovery')
  expect(loginDestination(false, 'desktop')).toBe('/login?desktop=desktop')
  expect(loginDestination(false, undefined, true)).toBe('/dashboard/account')
  expect(loginDestination(false)).toBe('/dashboard')
})

test('only a current restricted session can act on its specific recovery state', () => {
  expect(recoveryAction(pending)).toBe('cancel-deletion')
  expect(recoveryAction({ ...pending, suspended: true })).toBe('cancel-deletion')
  expect(recoveryAction({ ...pending, state: 'deactivated', canReactivate: true })).toBe('reactivate')
  expect(recoveryAction({ ...pending, state: 'deletion_due' })).toBeNull()
  expect(recoveryAction({ ...pending, canCancelDeletion: false })).toBeNull()
  expect(recoveryAction({ ...pending, recoveryOnly: false })).toBeNull()
  expect(recoveryAction({ ...pending, reauthenticationRequired: true })).toBeNull()
})

test('the server deadline is preserved across time zones and date boundaries', () => {
  expect(deadline(pending.deletionDueAt, 'UTC')).toContain('27 December 2026')
  expect(deadline(pending.deletionDueAt, 'Europe/Istanbul')).toContain('28 December 2026')
  expect(deadline(null)).toBeNull()
})
