'use client'

import { useState } from 'react'
import { track } from '@/lib/analytics'

export const SUBSCRIBED_KEY = 'onc:subscribed'

/**
 * Email signup for the monthly recap. Posts to /admin/api/municipal/subscribe,
 * which appends the address to the signup Google Sheet.
 */
export default function SubscribeForm({
  source,
  compact = false,
  onDone,
}: {
  /** Where the signup came from, recorded in the sheet (e.g. "bumper", "recaps"). */
  source: string
  compact?: boolean
  onDone?: () => void
}) {
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('') // honeypot
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [error, setError] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (state === 'sending') return
    setState('sending')
    setError('')
    try {
      const res = await fetch('/admin/api/municipal/subscribe', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, website, source: `${source} ${window.location.pathname}` }),
      })
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string }
      if (!res.ok || !data.ok) throw new Error(data.error || 'Something went wrong. Please try again.')
      try { localStorage.setItem(SUBSCRIBED_KEY, '1') } catch { /* private mode */ }
      track('newsletter_subscribe', { source })
      setState('done')
      onDone?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setState('error')
    }
  }

  if (state === 'done') {
    return (
      <div role="status" style={{ fontSize: compact ? 13 : 14, fontWeight: 600 }}>
        You&apos;re on the list. The next recap arrives at the start of the month.
      </div>
    )
  }

  return (
    <form onSubmit={submit} className={compact ? 'subscribe-form compact' : 'subscribe-form'} noValidate>
      <label htmlFor={`sub-email-${source}`} className="sr-only">Email address</label>
      <input
        id={`sub-email-${source}`}
        type="email"
        inputMode="email"
        autoComplete="email"
        required
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="input"
      />
      {/* Honeypot: hidden from people and screen readers, filled only by bots. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        aria-hidden="true"
        style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
      />
      <button type="submit" className="btn" disabled={state === 'sending'}>
        {state === 'sending' ? 'Signing up…' : 'Subscribe'}
      </button>
      {state === 'error' && <div className="subscribe-error" role="alert">{error}</div>}
    </form>
  )
}
