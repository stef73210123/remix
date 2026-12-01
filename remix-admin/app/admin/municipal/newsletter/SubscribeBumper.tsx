'use client'

import { useEffect, useState } from 'react'
import { Mail, X } from 'lucide-react'
import { latestIssue } from '@/lib/municipal/newsletters'
import SubscribeForm, { SUBSCRIBED_KEY } from './SubscribeForm'

const DISMISS_KEY = 'onc:bumper-dismissed'

/**
 * Thin announcement strip above the masthead inviting readers to get the
 * monthly recap by email. Not sticky, so it scrolls away instead of holding
 * screen space. Hidden once someone subscribes or dismisses it (per browser);
 * the recaps page keeps its own signup form either way.
 */
export default function SubscribeBumper() {
  const [visible, setVisible] = useState(false)
  const [open, setOpen] = useState(false)
  const latest = latestIssue()

  useEffect(() => {
    try {
      const hide = localStorage.getItem(SUBSCRIBED_KEY) === '1' || localStorage.getItem(DISMISS_KEY) === '1'
      setVisible(!hide)
    } catch {
      setVisible(true)
    }
  }, [])

  if (!visible) return null

  function dismiss() {
    try { localStorage.setItem(DISMISS_KEY, '1') } catch { /* private mode */ }
    setVisible(false)
  }

  return (
    <div className="onc-bumper" role="region" aria-label="Monthly email signup">
      <div className="onc-bumper-row">
        <Mail size={15} aria-hidden style={{ flexShrink: 0 }} />
        <span className="onc-bumper-text">
          <strong>Get the monthly recap</strong>
          <span className="lbl-long"> — one email a month on what North Castle&apos;s boards did and when you can speak.</span>
          {latest && (
            <>
              {' '}
              <a href={`/recaps/${latest.slug}`} className="onc-bumper-link">Read {latest.covers.split(' ')[0]}&apos;s</a>
            </>
          )}
        </span>
        {!open && (
          <button type="button" className="btn onc-bumper-cta" onClick={() => setOpen(true)} aria-expanded={false}>
            Subscribe
          </button>
        )}
        <button type="button" className="onc-bumper-close" onClick={dismiss} aria-label="Dismiss">
          <X size={15} aria-hidden />
        </button>
      </div>
      {open && (
        <div className="onc-bumper-form">
          <SubscribeForm source="bumper" compact />
        </div>
      )}
    </div>
  )
}
