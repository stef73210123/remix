/**
 * Long-run home-value trend from the State's residential assessment ratio.
 *
 * North Castle has not revalued in decades, so a home's assessed value stays
 * put while its market value moves. Each year NYS Tax & Finance measures, from
 * actual sales, what share of market value the Town's residential assessments
 * represent (the residential assessment ratio, RAR). Holding a home's
 * assessment fixed, market value = assessed value ÷ RAR — so a falling RAR
 * means market values rose. This gives a 25-year trend from open data, ahead of
 * (and as a cross-check on) the parcel-level sales feed in sales.ts.
 *
 * Source: data.ny.gov "Residential Assessment Ratios: Beginning Rate Year 1982"
 * (dataset bsmp-6um6), SWIS 553800, pulled 2026-12-01. Rate year 2014 is
 * published as 0.00 (no ratio) and is omitted.
 */

export interface RarYear {
  /** Rate year the ratio applies to. It is measured from sales in the year or two before. */
  year: number
  /** Residential assessment ratio, as a fraction (1.48% → 0.0148). */
  rar: number
}

export const NC_RAR: RarYear[] = [
  { year: 2000, rar: 0.0328 }, { year: 2001, rar: 0.0300 }, { year: 2002, rar: 0.0268 },
  { year: 2003, rar: 0.0251 }, { year: 2004, rar: 0.0221 }, { year: 2005, rar: 0.0208 },
  { year: 2006, rar: 0.0181 }, { year: 2007, rar: 0.0179 }, { year: 2008, rar: 0.0178 },
  { year: 2009, rar: 0.0179 }, { year: 2010, rar: 0.0196 }, { year: 2011, rar: 0.0212 },
  { year: 2012, rar: 0.0208 }, { year: 2013, rar: 0.0218 }, { year: 2015, rar: 0.0225 },
  { year: 2016, rar: 0.0234 }, { year: 2017, rar: 0.0219 }, { year: 2018, rar: 0.0226 },
  { year: 2019, rar: 0.0230 }, { year: 2020, rar: 0.0238 }, { year: 2021, rar: 0.0224 },
  { year: 2022, rar: 0.0194 }, { year: 2023, rar: 0.0165 }, { year: 2024, rar: 0.0180 },
  { year: 2025, rar: 0.0162 }, { year: 2026, rar: 0.0148 },
]

export const NC_RAR_SOURCE = 'https://data.ny.gov/Government-Finance/Residential-Assessment-Ratios-Beginning-Rate-Year-/bsmp-6um6'

/** The Town's own "median home" example: assessed at $19,800 (2026/2027 budget tax-impact sheets). */
export const NC_REFERENCE_ASSESSMENT = 19800

export interface ValuePoint { year: number; value: number }

/** Implied market value of a home with a fixed assessment, by rate year. */
export function impliedValues(assessed = NC_REFERENCE_ASSESSMENT, series = NC_RAR): ValuePoint[] {
  return series.filter((r) => r.rar > 0).map((r) => ({ year: r.year, value: assessed / r.rar }))
}

/** % change in implied value between two rate years (null if either is missing). */
export function changeBetween(points: ValuePoint[], from: number, to: number): number | null {
  const a = points.find((p) => p.year === from)
  const b = points.find((p) => p.year === to)
  return a && b ? (b.value - a.value) / a.value : null
}
