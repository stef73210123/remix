/**
 * Archive of the OpenNorthCastle monthly recap emails.
 *
 * Each issue is the email as sent, re-published as a web page. When adding one:
 *   - Copy the text as sent. If a fact turns out wrong, fix it in the body and
 *     log the fix in `corrections` (shown below the issue).
 *   - Resolve every link to its real destination. Never paste the email
 *     platform's click-tracking redirect, the open-tracking pixel, the
 *     "view in browser" mirror link, or the unsubscribe link (that one is tied
 *     to the subscriber who received the copy).
 *   - Download images into public/newsletter/<slug>/ rather than hot-linking
 *     the email platform's image CDN.
 *
 * `body` is a small markdown subset rendered by NewsletterBody.tsx:
 *   ## Section kicker      ### Headline
 *   ![alt](/path.jpg "caption")
 *   - bullet
 *   **bold**  _italic_  [text](https://…)
 *   Paragraphs are separated by a blank line; a single newline is a line break.
 */

export interface NewsletterStat {
  value: string
  label: string
  /** Highlight (red) rather than neutral (navy). */
  accent?: boolean
}

export interface NewsletterIssue {
  /** URL slug and sort key: the month the issue covers, YYYY-MM. */
  slug: string
  /** Month covered, for display ("November 2026"). */
  covers: string
  title: string
  /** Email subject line as sent. */
  subject: string
  /** Date the email went out, YYYY-MM-DD. */
  sentOn: string
  /** One-line preview (the email's preheader). */
  preview: string
  /** "The 30-second version" bullets (inline markdown). */
  summary: string[]
  /** "By the numbers" strip. */
  stats: NewsletterStat[]
  body: string
  /** Errors fixed after sending, listed below the archived copy. */
  corrections?: string[]
}

const ISSUES: NewsletterIssue[] = [
  {
    slug: '2026-11',
    covers: 'November 2026',
    title: 'North Castle, November 2026 recap',
    subject: 'North Castle, November: a 5.71% tax rate increase, and a sports complex hearing tomorrow',
    sentOn: '2026-12-01',
    preview: 'Speak Dec 2 on 1700 Old Orchard St; budget hearing continues Dec 9.',
    summary: [
      '**Tomorrow, Dec 2:** 7:30 p.m. public scoping session on the proposed sports complex at 1700 Old Orchard St. You can speak in person or on Zoom.',
      'The proposed 2027 budget raises the townwide tax rate 5.71%, about $1.7M over the state cap. The hearing continues Dec 9.',
      'Planning Board approved 5 projects and pushed back on parking for a proposed church at 636 North Broadway.',
      '6 Sterling Rd: the ZBA granted a variance 3–0, then the Planning Board found a second size issue.',
    ],
    corrections: [
      'Dec 3: the Dec 1 email listed the Planning Board’s first December meeting as Dec 14 and said 6 Sterling Rd, 636 North Broadway and 160 Lafayette Ave may return. The meeting is Mon, Dec 7 ([agenda](https://northcastleny.portal.civicclerk.com/event/2080/files)), and its agenda doesn’t list those three. Fixed above.',
    ],
    stats: [
      { value: '+5.71%', label: 'townwide tax rate', accent: true },
      { value: '$1.7M', label: 'over the state cap', accent: true },
      { value: '5', label: 'Planning Board approvals' },
      { value: '10 hrs', label: 'of meetings transcribed' },
    ],
    body: `**Welcome to the first issue.** OpenNorthCastle is an independent, resident-run project that reads North Castle's public record (agendas, votes and meeting video) and turns it into a short, plain-English recap. Expect one email at the start of each month.

## The lead

### The 2027 budget: a 5.71% tax rate increase, and a board split on cuts

![Town Board budget hearing, Nov 18](/newsletter/2026-11/budget-hearing.jpg "Nov 18 budget hearing. Still from the town's meeting video.")

**What happened.** On Nov 18 the Town Board heard public comment on the $46.5M tentative 2027 budget, up 6.29%. It kept the hearing open to Dec 9. It also voted 4–1 to postpone the hearing on a local law to exceed the state tax cap.

**How we got here.** The levy would be $28.3M, about $1.7M over the cap. The plan draws about $2.2M from savings; without $1.3M of that, the increase would be close to 12%. One council member proposed about $900K in cuts. The Supervisor said about $1.8M is needed to get under the cap.

**What it means for you** _(our read)_. About $206 more a year in town tax on a $1.2M home. The override would apply to 2027 only. All seven residents who spoke were critical, mainly of using savings for recurring costs.

**What's next.** Dec 9, the board's only December meeting. You can speak. [Watch the presentation →](https://cpmedia.azureedge.net/northcastleny/6a47c3a5-61ac-48dd-8be0-3b05a3e028ab.mp4#t=1971)

## Around the boards

### Town Board · Nov 4 & 18

![Town Board meeting, Nov 4](/newsletter/2026-11/town-board-nov4.jpg "Nov 4 meeting. Still from the town's meeting video.")

**Sports complex, 1700 Old Orchard St.** The applicant seeks a new Sports, Training, Academic and Community Facility (STAC) zoning district, with a field of up to 2,000 seats. The board required a full environmental impact statement. It set the Dec 2 scoping session 3–2, and a motion to return the petition failed 2–3. About 14 residents spoke; all but one opposed. The county planning board also raised concerns.

**Private stable, 35 Bedford-Banksville Rd.** Permit hearing opened and adjourned. The board wants a plan for 111 trees marked for removal, limits on lessons, and the case for 29 horses instead of 26.

**Rooster ban.** A proposed code change to prohibit roosters goes to a hearing Dec 9, set 3–2.

**Also approved:** Water District #4 well payment, two highway hires, and appointments to the Library, Ethics, and Parks & Rec boards. [Watch Nov 4 →](https://cpmedia.azureedge.net/northcastleny/fc1b0a382f.mp4)

### Planning Board · Nov 9 & 23

![Planning Board meeting](/newsletter/2026-11/planning-board.jpg "Planning Board in session. Still from the town's meeting video.")

**Approved:** a renovation and new garage at 4 Cedar Hill Rd (9 trees out, 9 replanted); a new house at 22 Nethermont Ave, drilled not blasted, with vibration monitoring; exterior stairs at 873 North Broadway; and re-approvals of lapsed plans at 60 Cox Ave (day camp) and 154 Lafayette Ave.

**636 North Broadway (proposed church).** No vote. Code counts off-site parking only within 250 ft; the leased lot is about 1,200 ft away. Board members cited an 18-space shortfall and Route 22 safety. The applicant will look for closer parking.

**6 Sterling Rd.** Hearing adjourned. The planned garage-and-guest building looks like about 40% of the house's size against a 25% cap. The applicant was asked to revise.

**160 Lafayette Ave.** An 18-space lot for an office across the street is out for traffic and crosswalk review. [Watch Nov 9 →](https://cpmedia.azureedge.net/northcastleny/5e79296c56.mp4) · [Nov 23 →](https://cpmedia.azureedge.net/northcastleny/474639cdb3.mp4)

### Zoning Board of Appeals · Nov 5

**6 Sterling Rd.** Granted a 276.5 sq ft lot-coverage increase to replace a four-car garage, 3–0. [Watch →](https://cpmedia.azureedge.net/northcastleny/a17efe7507.mp4)

### Other boards

The Architectural Review Board met Nov 12; no recording was posted. The Conservation Board asked the Town Board for a work session on the revised tree code.

## What's coming

**Town Board · Wed, Dec 2, 7:30 p.m. · Town Hall**
Special meeting: sports complex scoping session. Tell the town what the environmental study must cover. **You can speak** in person or on Zoom (meeting ID 849 8195 5673, passcode 2733000). Written comments are due about 30 days after.
[Join on Zoom →](https://northcastleny.zoom.us/j/84981955673) · [Agenda →](https://northcastleny.portal.civicclerk.com/event/2119/files)

**Zoning Board of Appeals · Thu, Dec 3, 7:30 p.m. · Town Hall**
Monthly meeting.
[Agenda →](https://northcastleny.portal.civicclerk.com/event/1941/files)

**Planning Board · Mon, Dec 7, 7:00 p.m. · Town Hall**
First December meeting. 6 Sterling Rd, 636 North Broadway and 160 Lafayette Ave aren’t on this agenda.
[Agenda →](https://northcastleny.portal.civicclerk.com/event/2080/files)

**Town Board · Wed, Dec 9, 7:30 p.m. · Town Hall**
Budget hearing continues, plus the rooster-ban hearing. **You can speak.**
[Agenda →](https://northcastleny.portal.civicclerk.com/event/2096/files)

**Planning Board · Mon, Dec 28, 7:00 p.m. · Town Hall**
Second December meeting.
[Agenda →](https://northcastleny.portal.civicclerk.com/event/2068/files)

## Around town in December

- **Fridays:** **Friday Bar Night** at American Legion Post 1097, 35 Bedford Rd. Next one Dec 4.
- **Sat, Dec 5:** **Mobile passport office** at Town Hall, 10 a.m.–2 p.m. New passports only.
- **Sun, Dec 6:** **Frosty Day** in downtown Armonk. Activities noon–3:30, parade at 4:00, lighting ceremony at 4:30. Same day: **Stuff the Truck** donation drive at DeCicco & Sons Armonk, 10 a.m.–3 p.m.
- **Sun, Dec 13:** **North White Plains Fire Department** children's holiday party, 1–4 p.m.
- **Dec 24–31:** **Byram Hills schools** holiday recess.
- **Thru Jan 3:** **Armonk Outdoor Art Show** online exhibition.
- **Now:** Winter **overnight parking restrictions** are in effect on town streets.

## In the news

**Byram Lake Road crash.** A Nov 14 single-car crash in Armonk killed one teenager and critically injured three others, police said. [News 12 →](https://hudsonvalley.news12.com/2026/11/14/1-child-killed-3-others-critically-injured-in-north-castle-single-car-crash/N3bKvKObQpKeREoz3FGit)

**North White Plains housing breaks ground.** Construction began in November on a $178M, 296-apartment development, 30 of them affordable, beside the North White Plains Metro-North station. [Governor's office →](https://www.governor.ny.gov/news/governor-hochul-announces-start-construction-178-million-housing-development-westchester)

**Shop local this season.** The Inside Press rounds up holiday shopping at Armonk-area businesses. [Inside Press →](https://www.theinsidepress.com/shop-local-spread-the-cheer/)`,
  },
]

/** Every issue, newest first. */
export function listIssues(): NewsletterIssue[] {
  return [...ISSUES].sort((a, b) => b.slug.localeCompare(a.slug))
}

export function getIssue(slug: string): NewsletterIssue | null {
  return ISSUES.find((i) => i.slug === slug) ?? null
}

export function latestIssue(): NewsletterIssue | null {
  return listIssues()[0] ?? null
}
