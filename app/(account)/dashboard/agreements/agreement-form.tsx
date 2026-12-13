'use client'

import { useState } from 'react'
import { dateLabel } from '@/lib/hub-view'

type Decision = 'accepted' | 'declined'
export type Agreement = {
  slug: string; title: string; version: string; digest: string; text: string; publishedAt: string
  receipt: { decision: Decision; receivedAt: string } | null
}

export function AgreementForm({ item }: { item: Agreement }) {
  const [receipt, setReceipt] = useState(item.receipt)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const { slug, digest, version } = item
  async function submit(decision: Decision) {
    setBusy(true)
    try {
      const result = await fetch('/api/hub/agreements', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, version, digest, decision, eventId: crypto.randomUUID() }),
      })
      if (result.status !== 204) throw new Error()
      const response = await fetch('/api/hub/agreements', { cache: 'no-store' })
      const updated = ((await response.json()).data as Agreement[]).find(row => row.digest === digest)
      if (!response.ok || !updated?.receipt) throw new Error()
      setReceipt(updated.receipt)
    } catch { setFailed(true) }
    finally { setBusy(false) }
  }

  return <section className="hub-agreement">
    <details>
      <summary><strong>{item.title}</strong>Review version {version}</summary>
      <p>Published {dateLabel(item.publishedAt)}</p>
      <article>{item.text}</article>
      {!receipt && !failed && <div className="hub-actions">
        <button type="button" className="hub-button" disabled={busy} onClick={() => submit('declined')}>Decline</button>
        <button type="button" className="hub-button primary" disabled={busy} onClick={() => submit('accepted')}>I accept this version</button>
      </div>}
    </details>
    <p role="status">{failed ? <>Could not confirm your decision. <a className="hub-text" href="/dashboard/agreements">Reload agreements</a></> :
      busy ? 'Saving…' : receipt ? (receipt.decision === 'accepted' ? 'Accepted' : 'Declined') + ' · ' + dateLabel(receipt.receivedAt) : 'No decision recorded'}</p>
  </section>
}
