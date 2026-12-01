/**
 * Reader polls — an informal Support/Oppose on the open Town Board and
 * Planning Board questions that matter town-wide.
 *
 * Kept current by the monthly OpenNorthCastle routine; the rules it follows
 * (what qualifies, wording, closing a poll) are in docs/reader-polls.md and are
 * checked by `npm run polls:check`. In short:
 *   - Policy questions and community-scale projects only: local laws, the
 *     budget, rezonings, large commercial or multi-home developments. Never one
 *     household's own application (a house, a garage, a pool, an addition).
 *   - Every poll points people to the official record ("Make it count"): the
 *     next hearing and the board's inbox. The poll itself is not a comment.
 *   - Results show only after you vote, and only once MIN_VOTES_TO_SHOW people
 *     have voted, so a handful of votes can't define the picture.
 *   - Never delete a poll: its key holds the votes. Close it (closesOn) and
 *     record the outcome; it drops off the site HIDE_AFTER_DAYS later.
 */

export interface PollLink {
  label: string
  href: string
  /** Hide the link after this day (YYYY-MM-DD), e.g. the hearing it points to. */
  until?: string
}

export interface ReaderPoll {
  key: string
  muni: string
  /** Board the question is before (for placement on its page). */
  body: string
  question: string
  /** One or two sentences of neutral context. */
  context: string
  /** Day the poll went up (YYYY-MM-DD). */
  addedOn: string
  /** Last day votes are accepted (YYYY-MM-DD, end of day ET). */
  closesOn: string
  /** What the board did, once it decided ("Adopted 3–2 on Dec 9"). Shown on the closed poll. */
  outcome?: string
  /** Official channels: hearing agenda, emailing the board. */
  makeItCount: PollLink[]
  /** Where the facts in `context` come from (agenda, minutes, recap). */
  sources: string[]
}

export const MIN_VOTES_TO_SHOW = 25
/** A closed poll stays up (with its result and outcome) this many days. */
export const HIDE_AFTER_DAYS = 30

/** Every sitting Town Board member's official Town address (from the Town's roster). */
const TOWN_BOARD_EMAILS = [
  'supervisor@northcastleny.gov',
  'bdigiacinto@northcastleny.gov',
  'shussain@northcastleny.gov',
  'jberra@northcastleny.gov',
  'svataj@northcastleny.gov',
]
function emailBoard(subject: string): string {
  return `mailto:${TOWN_BOARD_EMAILS.join(',')}?subject=${encodeURIComponent(subject)}`
}
/** The Planning Department's official address (lib/municipal/departments.ts). */
function emailPlanning(subject: string): string {
  return `mailto:planning@northcastleny.gov?subject=${encodeURIComponent(subject)}`
}
const agenda = (eventId: number) => `https://northcastleny.portal.civicclerk.com/event/${eventId}/files`
const NOV_RECAP = 'https://www.opennorthcastle.com/recaps/2026-11'

export const READER_POLLS: ReaderPoll[] = [
  {
    key: 'nc-2027-tax-cap-override',
    muni: 'nc',
    body: 'town_board',
    question: 'Should the Town Board pass the local law letting the 2027 tax levy exceed the state cap?',
    context:
      'The proposed 2027 levy is $28.3M, about $1.7M over the cap — roughly $206 more a year in town tax on a ' +
      '$1.2M home. On Nov 18 the Board voted 4–1 to postpone the override hearing; the budget hearing continues Dec 9.',
    addedOn: '2026-12-01',
    closesOn: '2026-12-20',
    makeItCount: [
      { label: 'Speak at the Dec 9 hearing', href: agenda(2096), until: '2026-12-09' },
      { label: 'Email the Town Board', href: emailBoard('2027 budget and the tax cap override') },
    ],
    sources: [agenda(1990), NOV_RECAP],
  },
  {
    key: 'nc-rooster-ban',
    muni: 'nc',
    body: 'town_board',
    question: 'Should the Town Board adopt the proposed ban on keeping roosters?',
    context:
      'A proposed local law would amend the Town Code (§355-21) to prohibit roosters. On Nov 18 the Board set ' +
      'the public hearing 3–2 for Wed, Dec 9, 7:30 p.m. at Town Hall.',
    addedOn: '2026-12-01',
    closesOn: '2026-12-31',
    makeItCount: [
      { label: 'Speak at the Dec 9 hearing', href: agenda(2096), until: '2026-12-09' },
      { label: 'Email the Town Board', href: emailBoard('Proposed rooster ban') },
    ],
    sources: [agenda(1990), NOV_RECAP],
  },
  {
    key: 'nc-1700-old-orchard-stac-rezoning',
    muni: 'nc',
    body: 'town_board',
    question: 'Should the Town Board create the new sports-complex zoning district for 1700 Old Orchard St?',
    context:
      'Project North (Cranlake Berry LLC) asks the Board to create a Sports, Training, Academic and Community ' +
      'Facility (STAC) district and map it onto the property, for a complex with a field of up to 2,000 seats. ' +
      'On Nov 4 the Board required a full environmental impact statement; no vote on the rezoning itself is scheduled.',
    addedOn: '2026-12-01',
    closesOn: '2027-06-30',
    makeItCount: [
      { label: 'Speak at the Dec 2 scoping session', href: agenda(2119), until: '2026-12-02' },
      { label: 'Join on Zoom', href: 'https://northcastleny.zoom.us/j/84981955673', until: '2026-12-02' },
      { label: 'Email the Town Board', href: emailBoard('Project North sports complex, 1700 Old Orchard St') },
    ],
    sources: [agenda(1978), agenda(2119), NOV_RECAP],
  },
  {
    key: 'nc-111-lafayette-amazon-hub',
    muni: 'nc',
    body: 'planning',
    question: 'Should the Planning Board approve the 24/7 Amazon delivery hub at 111 Lafayette Ave?',
    context:
      'Amazon plans a round-the-clock delivery station (not open to the public) in North White Plains, with box ' +
      'trucks overnight and about 50 driver pickups at the peak hour. Neighbors raised truck noise and traffic on ' +
      'Lafayette, Route 22 and Virginia Rd. The hearing opened Oct 15 and is still open; the Board expects an ' +
      'Amazon-funded traffic study. No return date is set.',
    addedOn: '2026-12-01',
    closesOn: '2027-06-30',
    makeItCount: [
      { label: 'Email the Planning Board', href: emailPlanning('Amazon delivery station, 111 Lafayette Ave') },
      { label: 'Planning Board agendas', href: 'https://northcastleny.portal.civicclerk.com/' },
    ],
    sources: [agenda(2078), agenda(2066)],
  },
]

export function getPoll(key: string): ReaderPoll | null {
  return READER_POLLS.find((p) => p.key === key) ?? null
}

/** End of a YYYY-MM-DD day, New York time (EST offset; an hour's slack in summer is fine). */
function endOfDay(day: string): number {
  return new Date(`${day}T23:59:59-05:00`).getTime()
}

/** Open through the end of closesOn, New York time. */
export function isOpenPoll(p: ReaderPoll, now = new Date()): boolean {
  return now.getTime() <= endOfDay(p.closesOn)
}

/** Open, or closed within the last HIDE_AFTER_DAYS. */
export function isVisiblePoll(p: ReaderPoll, now = new Date()): boolean {
  return now.getTime() <= endOfDay(p.closesOn) + HIDE_AFTER_DAYS * 86_400_000
}

/** Links still worth showing (a hearing link disappears after the hearing). */
export function liveLinks(p: ReaderPoll, now = new Date()): PollLink[] {
  return p.makeItCount.filter((l) => !l.until || now.getTime() <= endOfDay(l.until))
}

/** Polls to show for a town (and optionally one board): open ones first, soonest-closing first. */
export function pollsFor(muni: string, body?: string, now = new Date()): ReaderPoll[] {
  return READER_POLLS
    .filter((p) => p.muni === muni && (!body || p.body === body) && isVisiblePoll(p, now))
    .sort((a, b) => Number(isOpenPoll(b, now)) - Number(isOpenPoll(a, now)) || a.closesOn.localeCompare(b.closesOn))
}
