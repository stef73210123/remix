'use client'

import { useEffect, useState } from 'react'
import { ThumbsUp, ThumbsDown } from 'lucide-react'
import { pollsFor, liveLinks, MIN_VOTES_TO_SHOW, type ReaderPoll } from '@/lib/municipal/polls'
import { track } from '@/lib/analytics'

type Vote = 'support' | 'oppose'
const BOARD_LABEL: Record<string, string> = { town_board: 'Town Board', planning: 'Planning Board' }
interface PollState { open: boolean; myVote: Vote | null; total?: number; support?: number; oppose?: number }

/**
 * Reader polls for a board's open policy questions (lib/municipal/polls.ts).
 * Renders nothing for a board with no polls, or if voting is unavailable.
 */
export default function ReaderPolls({ muni, body, title = 'Weigh in' }: { muni: string; body?: string; title?: string }) {
  const polls = pollsFor(muni, body)
  const [state, setState] = useState<Record<string, PollState> | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (polls.length === 0) return
    fetch(`/admin/api/municipal/poll?keys=${encodeURIComponent(polls.map((p) => p.key).join(','))}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('load'))))
      .then((d: { polls: Record<string, PollState> }) => setState(d.polls))
      .catch(() => setFailed(true))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [muni, body])

  if (polls.length === 0 || failed) return null

  return (
    <section id="weigh-in" style={{ marginBottom: 30 }}>
      <h2 style={{ fontSize: 16, margin: '0 0 12px' }}>{title}</h2>
      <div className="poll-grid">
        {polls.map((p) => (
          <PollCard
            key={p.key}
            poll={p}
            state={state?.[p.key] ?? null}
            onState={(s) => setState((cur) => ({ ...(cur || {}), [p.key]: s }))}
          />
        ))}
      </div>
    </section>
  )
}

function PollCard({ poll, state, onState }: { poll: ReaderPoll; state: PollState | null; onState: (s: PollState) => void }) {
  const [sending, setSending] = useState<Vote | null>(null)
  const [error, setError] = useState('')
  const [changing, setChanging] = useState(false)

  async function withdraw() {
    if (sending) return
    setError('')
    try {
      const res = await fetch('/admin/api/municipal/poll', {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ key: poll.key }),
      })
      const d = (await res.json().catch(() => ({}))) as { poll?: PollState; error?: string }
      if (!res.ok || !d.poll) throw new Error(d.error || 'Something went wrong. Please try again.')
      onState(d.poll)
      setChanging(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.')
    }
  }

  async function vote(v: Vote) {
    if (sending) return
    setSending(v)
    setError('')
    try {
      const res = await fetch('/admin/api/municipal/poll', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ key: poll.key, vote: v }),
      })
      const d = (await res.json().catch(() => ({}))) as { poll?: PollState; error?: string }
      if (!res.ok || !d.poll) throw new Error(d.error || 'Something went wrong. Please try again.')
      track('poll_vote', { poll: poll.key })
      onState(d.poll)
      setChanging(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.')
    } finally {
      setSending(null)
    }
  }

  const voted = !!state?.myVote && !changing
  const closed = state ? !state.open : false
  const showButtons = !closed && (!state?.myVote || changing)
  const links = closed ? [] : liveLinks(poll)

  return (
    <div className="card poll-card">
      <div className="poll-kicker">Reader poll · {BOARD_LABEL[poll.body] ?? 'Town'}{closed ? ' · closed' : ''}</div>
      <div className="poll-q">{poll.question}</div>
      <div className="muted poll-context">{poll.context}</div>
      {closed && poll.outcome && <div className="poll-outcome"><strong>Outcome:</strong> {poll.outcome}</div>}

      {showButtons && (
        <div className="poll-btns">
          <button type="button" className="poll-btn" disabled={!!sending || !state} onClick={() => vote('support')}>
            <ThumbsUp size={16} aria-hidden /> {sending === 'support' ? 'Voting…' : 'Support'}
          </button>
          <button type="button" className="poll-btn" disabled={!!sending || !state} onClick={() => vote('oppose')}>
            <ThumbsDown size={16} aria-hidden /> {sending === 'oppose' ? 'Voting…' : 'Oppose'}
          </button>
        </div>
      )}
      {error && <div className="subscribe-error" role="alert" style={{ marginTop: 8 }}>{error}</div>}

      {(voted || closed) && state && state.total != null && <Results state={state} />}
      {voted && (
        <div className="muted poll-fine">
          You voted <strong>{state!.myVote === 'support' ? 'Support' : 'Oppose'}</strong>
          {!closed && (
            <>
              {' · '}<button type="button" className="poll-link" onClick={() => setChanging(true)}>change</button>
              {' · '}<button type="button" className="poll-link" onClick={withdraw}>remove</button>
            </>
          )}
        </div>
      )}
      {showButtons && (
        <div className="muted poll-fine">
          Results appear after you vote. One vote per device. An informal poll of site visitors — not a survey and not an official comment.
        </div>
      )}

      <div className="poll-spacer" />
      {links.length > 0 && (
        <div className="poll-cta">
          <strong>Make it count.</strong>{' '}
          {links.map((l, i) => (
            <span key={l.href}>
              {i > 0 && ' · '}
              <a href={l.href} target={l.href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">{l.label} →</a>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function Results({ state }: { state: PollState }) {
  const total = state.total ?? 0
  if (total < MIN_VOTES_TO_SHOW) {
    return (
      <div className="muted" style={{ fontSize: 12.5, marginTop: 10 }}>
        {total} vote{total === 1 ? '' : 's'} so far — results show once {MIN_VOTES_TO_SHOW} people have voted.
      </div>
    )
  }
  const s = Math.round(((state.support ?? 0) / total) * 100)
  return (
    <div style={{ marginTop: 10 }}>
      <div className="poll-bar" role="img" aria-label={`${s}% support, ${100 - s}% oppose, ${total} votes`}>
        <span className="s" style={{ width: `${s}%` }} />
        <span className="o" style={{ width: `${100 - s}%` }} />
      </div>
      <div className="poll-split">
        <span className="s">Support {s}%</span>
        <span className="muted">{total} votes</span>
        <span className="o">Oppose {100 - s}%</span>
      </div>
    </div>
  )
}
