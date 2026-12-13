export const lifecycleActions = ['deactivate', 'request-deletion', 'reactivate', 'cancel-deletion'] as const
export type AccountAction = typeof lifecycleActions[number]
export type AccountStatus = {
  state: 'active' | 'deactivated' | 'pending_deletion' | 'deletion_due'
  recoveryOnly: boolean
  suspended: boolean
  canReactivate: boolean
  canCancelDeletion: boolean
  reauthenticationRequired: boolean
  deletionDueAt: string | null
}

export function recoveryAction(status: AccountStatus): AccountAction | null {
  if (!status.recoveryOnly || status.reauthenticationRequired) return null
  if (status.state === 'pending_deletion' && status.canCancelDeletion) return 'cancel-deletion'
  if (status.state === 'deactivated' && status.canReactivate) return 'reactivate'
  return null
}

export function deadline(value: string | null, timeZone?: string) {
  if (!value || !Number.isFinite(Date.parse(value))) return null
  return new Intl.DateTimeFormat('en-GB', {
    year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit',
    timeZone, timeZoneName: 'short',
  }).format(new Date(value))
}

export function loginDestination(recovery: boolean, desktop?: string, confirmAccount = false) {
  if (recovery) return '/account/recovery'
  if (desktop) return '/login?desktop=' + encodeURIComponent(desktop)
  return confirmAccount ? '/dashboard/account' : '/dashboard'
}
