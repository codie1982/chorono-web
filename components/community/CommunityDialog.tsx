'use client'

import { useCallback, useRef, useState, type FormEvent } from 'react'
import Image from 'next/image'
import { Button, Dialog, IconButton, Theme } from '@radix-ui/themes'
import { ArrowLeft, X } from 'lucide-react'
import '@radix-ui/themes/styles.css'
import { CommunityRequestError, modes, roles, subscribeToCommunityUpdates, type CommunityInvitation, type CommunityMode, type CommunityRole } from '@/lib/community'
import styles from './community.module.css'

type Props = {
  invitation: CommunityInvitation
  isOpen: boolean
  survey: boolean
  role?: CommunityRole
  mode?: CommunityMode
  savedVote?: CommunityMode
  pending?: 'role' | 'vote'
  error: string
  onOpenChange: (open: boolean) => void
  onReturnFocus: () => void
  onSurveyChange: (survey: boolean) => void
  onRoleChange: (role: CommunityRole) => Promise<void>
  onModeChange: (mode: CommunityMode) => void
  onVote: () => Promise<void>
}

export function CommunityDialog({
  invitation, isOpen, survey, role, mode, savedVote, pending, error,
  onOpenChange, onReturnFocus, onSurveyChange, onRoleChange, onModeChange, onVote,
}: Props) {
  const title = useRef<HTMLHeadingElement>(null)
  const subscriptionAttempt = useRef(0)
  const [email, setEmail] = useState('')
  const [subscription, setSubscription] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [subscriptionError, setSubscriptionError] = useState<{ message: string; invalidEmail: boolean }>()
  const hasVoted = Boolean(mode && mode === savedVote)
  const busy = Boolean(pending) || subscription === 'saving'

  const changeOpen = useCallback((open: boolean) => {
    if (!open) {
      subscriptionAttempt.current += 1
      setEmail('')
      setSubscription('idle')
      setSubscriptionError(undefined)
    }
    onOpenChange(open)
  }, [onOpenChange])

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (invitation.kind === 'vote' || busy) return
    const attempt = ++subscriptionAttempt.current
    setSubscriptionError(undefined)
    setSubscription('saving')
    try {
      await subscribeToCommunityUpdates(email, invitation.kind, role)
      if (attempt !== subscriptionAttempt.current) return
      setSubscription('saved')
    } catch (error) {
      if (attempt !== subscriptionAttempt.current) return
      const status = error instanceof CommunityRequestError ? error.status : undefined
      setSubscription('idle')
      setSubscriptionError(status === 400 || status === 422
        ? { message: 'Use an email address that can receive mail.', invalidEmail: true }
        : { message: 'Sign-up is temporarily unavailable. Please try again.', invalidEmail: false })
    }
  }

  function switchView(showSurvey: boolean) {
    onSurveyChange(showSurvey)
    title.current?.focus()
  }

  return <Theme appearance="light" accentColor="bronze" grayColor="sand" radius="medium" hasBackground={false} asChild>
    <div className={styles.theme}>
      <Dialog.Root open={isOpen} onOpenChange={changeOpen}>
        <Dialog.Content className={styles.dialog} maxWidth="456px"
          onCloseAutoFocus={event => { event.preventDefault(); onReturnFocus() }}>
          <div className={styles.heading}>
            <Dialog.Title ref={title} tabIndex={-1} className={styles.title} size="6" mb="0">
              {survey ? 'What should we build next?' : 'Stay in the loop'}
            </Dialog.Title>
            <Dialog.Close>
              <IconButton className={styles.close} color="gray" variant="ghost" type="button" aria-label="Close invitation">
                <X size={19} aria-hidden="true" />
              </IconButton>
            </Dialog.Close>
          </div>
          <Dialog.Description className={styles.intro} size="2">
            {survey ? 'Choose one area you’d like us to focus on.' : 'Get new releases, creative examples, and what’s next for Chorono in your inbox.'}
          </Dialog.Description>

          {!survey && <Image src="/community/newsletter-studio.jpg" alt="" width={1080} height={360}
            sizes="(max-width: 480px) 90vw, 420px" className={styles.newsletterArt} />}

          {survey ? <form className={styles.survey} onSubmit={event => { event.preventDefault(); void onVote() }}>
            <fieldset className={styles.choices} disabled={busy}>
              <legend className="sr-only">Choose one feature</legend>
              {modes.map(item => <label key={item.id}>
                <input type="radio" name="community-mode" value={item.id} checked={mode === item.id}
                  onChange={() => onModeChange(item.id)} />
                <span>{item.label}</span>
              </label>)}
            </fieldset>
            <fieldset className={styles.roles} disabled={busy}>
              <legend>How do you use Chorono? (optional)</legend>
              <div>
                {roles.map(item => <Button key={item.id} type="button" size="2" variant={role === item.id ? 'soft' : 'ghost'}
                  aria-pressed={role === item.id} onClick={() => void onRoleChange(item.id)}>
                  {item.label}
                </Button>)}
              </div>
            </fieldset>
            <div className={styles.voteActions}>
              <Button type="submit" size="2" disabled={!mode || busy || hasVoted}>
                {pending === 'vote' ? 'Saving vote…' : 'Save vote'}
              </Button>
              {hasVoted && <p className={styles.status} role="status">Vote saved. Thank you!</p>}
            </div>
          </form> : subscription === 'saved'
            ? <p className={styles.subscribed} role="status">You’re on the list. Thanks for following Chorono!</p>
            : <form className={styles.subscription} onSubmit={event => void subscribe(event)}>
              <label htmlFor="chorono-updates-email">Email address</label>
              <div className={styles.emailRow}>
                <input type="email" id="chorono-updates-email" name="email" value={email}
                  autoComplete="email" inputMode="email" maxLength={254} required disabled={busy}
                  aria-invalid={subscriptionError?.invalidEmail || undefined}
                  aria-describedby={subscriptionError ? 'chorono-email-error' : undefined}
                  onChange={event => { setEmail(event.target.value); setSubscriptionError(undefined) }} />
                <Button type="submit" size="2" disabled={busy}>
                  {subscription === 'saving' ? 'Signing up…' : 'Get updates'}
                </Button>
              </div>
              {subscriptionError && <p id="chorono-email-error" className={styles.error} role="alert">{subscriptionError.message}</p>}
            </form>}

          {pending === 'role' && <p className={styles.status} role="status">Saving your role…</p>}
          {error && <p className={styles.error} role="alert">{error}</p>}

          {invitation.kind !== 'vote' && <div className={styles.footer}>
            <Button type="button" color="gray" variant="ghost" disabled={busy}
              onClick={() => switchView(!survey)}>
              {survey ? <><ArrowLeft size={15} aria-hidden="true" /> Back</> : 'Vote for a feature'}
            </Button>
            {invitation.kind === 'exit' && <Dialog.Close>
              <Button type="button" color="gray" variant="soft">Keep browsing</Button>
            </Dialog.Close>}
          </div>}
        </Dialog.Content>
      </Dialog.Root>
    </div>
  </Theme>
}
