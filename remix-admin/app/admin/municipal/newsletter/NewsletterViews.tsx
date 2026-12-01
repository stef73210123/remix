'use client'

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import MuniHeader from '@/app/admin/municipal/MuniHeader'
import MuniTabs from '@/app/admin/municipal/MuniTabs'
import { listIssues, type NewsletterIssue } from '@/lib/municipal/newsletters'
import NewsletterBody, { Inline } from './NewsletterBody'
import SubscribeForm from './SubscribeForm'

function fmtSent(iso: string): string {
  const d = new Date(iso + 'T12:00:00Z')
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

const anchorId = (slug: string) => `recap-${slug}`

/** One issue, rendered in full. */
function IssueContent({ issue }: { issue: NewsletterIssue }) {
  return (
    <article id={anchorId(issue.slug)} className="nl-article">
      <h2 className="nl-title">{issue.title}</h2>
      <div className="muted" style={{ fontSize: 13.5, marginBottom: 16 }}>Sent {fmtSent(issue.sentOn)}</div>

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
    </article>
  )
}

/**
 * /recaps and /recaps/<month> — every monthly recap on one page.
 *
 * Left column: email signup, then the list of months, highlighting whichever
 * issue is in view. Right column: each issue in full, newest at the top.
 * On phones the columns stack and the month list becomes a sticky chip row.
 * /recaps/<month> opens the same page scrolled to that issue.
 */
export default function RecapsArchive({ initialSlug }: { initialSlug?: string }) {
  const issues = useMemo(() => listIssues(), [])
  const [active, setActive] = useState(initialSlug ?? issues[0]?.slug ?? '')
  const rootRef = useRef<HTMLDivElement>(null)
  const scrollingTo = useRef<string | null>(null)

  // Sticky offset = bottom of the masthead + tab strip, which vary in height.
  useLayoutEffect(() => {
    const update = () => {
      const tabs = document.querySelector('.board-tabs-sticky') as HTMLElement | null
      const header = document.querySelector('.muni-header') as HTMLElement | null
      const h = (header?.offsetHeight ?? 0) + (tabs?.offsetHeight ?? 0)
      rootRef.current?.style.setProperty('--recaps-top', `${h + 12}px`)
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  // Open /recaps/<month> at that issue. Deferred a tick so it lands after the
  // router's own scroll-to-top on navigation.
  useEffect(() => {
    if (!initialSlug || initialSlug === issues[0]?.slug) return
    scrollingTo.current = initialSlug
    const t = window.setTimeout(() => {
      document.getElementById(anchorId(initialSlug))?.scrollIntoView({ block: 'start' })
      window.setTimeout(() => { scrollingTo.current = null }, 300)
    }, 60)
    return () => window.clearTimeout(t)
  }, [initialSlug, issues])

  // Highlight the issue currently at the top of the reading area.
  useEffect(() => {
    const els = issues.map((i) => document.getElementById(anchorId(i.slug))).filter(Boolean) as HTMLElement[]
    if (els.length === 0) return
    const io = new IntersectionObserver(
      (entries) => {
        if (scrollingTo.current) return
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) {
          const slug = visible[0].target.id.replace(/^recap-/, '')
          setActive(slug)
        }
      },
      { rootMargin: '-25% 0px -65% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [issues])

  const jump = useCallback((e: React.MouseEvent, slug: string) => {
    e.preventDefault()
    const el = document.getElementById(anchorId(slug))
    if (!el) return
    setActive(slug)
    scrollingTo.current = slug
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    window.setTimeout(() => { scrollingTo.current = null }, 900)
  }, [])

  return (
    <div className="container">
      <MuniHeader />
      <MuniTabs muni="nc" active="recaps" />
      <div ref={rootRef} className="recaps-layout">
        <aside className="recaps-aside">
          <div className="card recaps-signup">
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8 }}>Get the recap by email</div>
            <SubscribeForm source="recaps" compact />
          </div>
          <nav className="recaps-months" aria-label="Recaps by month">
            {issues.map((iss) => (
              <a
                key={iss.slug}
                href={`/recaps/${iss.slug}`}
                onClick={(e) => jump(e, iss.slug)}
                className={active === iss.slug ? 'active' : undefined}
                aria-current={active === iss.slug ? 'true' : undefined}
              >
                {iss.covers}
              </a>
            ))}
          </nav>
          <p className="muted recaps-note">
            Summaries come from machine transcripts of public recordings, not official minutes.
          </p>
        </aside>
        <div className="recaps-issues">
          {issues.map((iss) => <IssueContent key={iss.slug} issue={iss} />)}
        </div>
      </div>
    </div>
  )
}
