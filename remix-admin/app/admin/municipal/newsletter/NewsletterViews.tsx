'use client'

import MuniHeader from '@/app/admin/municipal/MuniHeader'
import MuniTabs from '@/app/admin/municipal/MuniTabs'
import { listIssues, type NewsletterIssue } from '@/lib/municipal/newsletters'
import SubscribeForm from './SubscribeForm'
import NewsletterBody, { Inline } from './NewsletterBody'

function fmtSent(iso: string): string {
  const d = new Date(iso + 'T12:00:00Z')
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

function SignupBox({ source }: { source: string }) {
  return (
    <div className="card" style={{ padding: 16 }}>
      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>Get the next recap by email</div>
      <div className="muted" style={{ fontSize: 13, marginBottom: 10 }}>One email at the start of each month. Unsubscribe anytime.</div>
      <SubscribeForm source={source} />
    </div>
  )
}

/** /recaps — every monthly recap, newest first. */
export function NewsletterIndex() {
  const issues = listIssues()
  return (
    <div className="container">
      <MuniHeader />
      <MuniTabs muni="nc" active="recaps" />
      <div style={{ maxWidth: 720 }}>
        <h1 className="page-title" style={{ marginBottom: 6 }}>Monthly recaps</h1>
        <p className="muted" style={{ fontSize: 14, lineHeight: 1.55, margin: '0 0 16px' }}>
          Every month&apos;s email, in one place: what North Castle&apos;s boards did, what&apos;s coming up, and
          when you can speak.
        </p>
        <div style={{ marginBottom: 20 }}><SignupBox source="recaps-index" /></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {issues.map((iss) => (
            <a key={iss.slug} href={`/recaps/${iss.slug}`} className="card nl-card">
              <div className="muted" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {iss.covers} · sent {fmtSent(iss.sentOn)}
              </div>
              <div style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.3, margin: '4px 0 6px' }}>{iss.subject}</div>
              <div className="muted" style={{ fontSize: 13.5, lineHeight: 1.5 }}>{iss.preview}</div>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}

/** /recaps/<slug> — one issue, as sent. */
export function NewsletterIssueView({ issue }: { issue: NewsletterIssue }) {
  const all = listIssues()
  const idx = all.findIndex((i) => i.slug === issue.slug)
  const newer = idx > 0 ? all[idx - 1] : null
  const older = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : null

  return (
    <div className="container">
      <MuniHeader />
      <MuniTabs muni="nc" active="recaps" />
      <article className="nl-article">
        <a href="/recaps" className="muted" style={{ fontSize: 13, textDecoration: 'none' }}>← All recaps</a>
        <h1 className="nl-title">{issue.title}</h1>
        <div className="muted" style={{ fontSize: 13.5, marginBottom: 16 }}>
          Monthly recap of your town boards · sent {fmtSent(issue.sentOn)}
        </div>

        {issue.corrections && issue.corrections.length > 0 && (
          <div className="nl-corrections">
            <strong>Corrections since this was sent</strong>
            <ul>{issue.corrections.map((c, i) => <li key={i}><Inline text={c} /></li>)}</ul>
          </div>
        )}

        <div className="nl-summary">
          <div className="nl-summary-kicker">The 30-second version</div>
          <ul>{issue.summary.map((s, i) => <li key={i}><Inline text={s} /></li>)}</ul>
        </div>

        {issue.stats.length > 0 && (
          <div className="nl-stats">
            {issue.stats.map((s) => (
              <div key={s.label}>
                <div className="nl-stat-value" data-accent={s.accent ? '' : undefined}>{s.value}</div>
                <div className="nl-stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        <NewsletterBody markdown={issue.body} />

        <div className="nl-footnote muted">
          Summaries come from machine transcripts of public recordings, not official minutes. Spot an error?
          Use <strong>Contact</strong> below and we&apos;ll correct it at the top of next month&apos;s issue.
        </div>

        <div style={{ marginTop: 24 }}><SignupBox source={`recap-${issue.slug}`} /></div>

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginTop: 20 }}>
          {older ? <a href={`/recaps/${older.slug}`} className="btn secondary" style={{ textDecoration: 'none' }}>← {older.covers}</a> : <span />}
          {newer ? <a href={`/recaps/${newer.slug}`} className="btn secondary" style={{ textDecoration: 'none' }}>{newer.covers} →</a> : <span />}
        </div>
      </article>
    </div>
  )
}
