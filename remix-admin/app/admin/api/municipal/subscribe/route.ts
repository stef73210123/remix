/**
 * Newsletter signup for the monthly OpenNorthCastle recap.
 *
 *   POST /admin/api/municipal/subscribe  { email, source?, website? }
 *   → { ok: true } | { error }
 *
 * Appends the address to the signup Google Sheet through an Apps Script web
 * app (apps-script/NewsletterSignups.gs), configured with SUBSCRIBE_SHEET_URL
 * and SUBSCRIBE_SHEET_SECRET. The sheet is the list of record; addresses are
 * moved into the email platform from there.
 *
 * `website` is a honeypot: real visitors never see or fill it, so a request
 * that does is answered "ok" and dropped.
 */
import { NextResponse } from 'next/server'
import { isOpen } from '@/lib/flavor'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Best-effort per-instance throttle: 5 signups per IP per 10 minutes.
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 5
const hits = new Map<string, number[]>()
function throttled(ip: string): boolean {
  const now = Date.now()
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) hits.clear()
  return recent.length > MAX_PER_WINDOW
}

export async function POST(req: Request) {
  if (!isOpen) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  let body: { email?: unknown; source?: unknown; website?: unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Bad request' }, { status: 400 })
  }

  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return NextResponse.json({ ok: true })
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
  }
  const source = typeof body.source === 'string' ? body.source.slice(0, 200) : ''

  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown'
  if (throttled(ip)) {
    return NextResponse.json({ error: 'Too many attempts. Please try again in a few minutes.' }, { status: 429 })
  }

  const url = process.env.SUBSCRIBE_SHEET_URL
  const secret = process.env.SUBSCRIBE_SHEET_SECRET
  if (!url || !secret) {
    console.error('subscribe: SUBSCRIBE_SHEET_URL / SUBSCRIBE_SHEET_SECRET not set')
    return NextResponse.json({ error: 'Signups are temporarily unavailable. Please try again later.' }, { status: 503 })
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ secret, email, source }),
      // Apps Script /exec redirects to a googleusercontent URL; follow it.
      redirect: 'follow',
      signal: AbortSignal.timeout(15000),
    })
    const text = await res.text()
    let data: { ok?: boolean; error?: string } = {}
    try { data = JSON.parse(text) } catch { /* handled below */ }
    if (!res.ok || !data.ok) {
      console.error('subscribe: sheet write failed', res.status, data.error || text.slice(0, 200))
      return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 502 })
    }
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('subscribe: sheet write error', e instanceof Error ? e.message : e)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 502 })
  }
}
