/** Data access layer.
 *
 *  One JSON file per industry in ./industries is picked up at build time, so
 *  adding an industry is: drop a file in, rebuild. Everything else — the
 *  registry grid, the ranking table, the company master list — is derived from
 *  those files, which keeps a single source of truth. */

import type {
  CompanyRollup,
  Exposure,
  Industry,
  RankedIndustry,
  WeightsFile,
} from '../types'
import weights from './weights.json'

const modules = import.meta.glob('./industries/*.json', { eager: true }) as Record<
  string,
  { default: Industry }
>

export const WEIGHTS = weights as WeightsFile

export const CATEGORIES = WEIGHTS.categories
export const RISK = WEIGHTS.risk

const all: Industry[] = Object.values(modules)
  .map((m) => m.default)
  .filter((i) => Boolean(i?.slug))

/** Newest analysis first, then alphabetical — the registry's default order. */
export const INDUSTRIES: Industry[] = [...all].sort(
  (a, b) => (b.analysis_date || '').localeCompare(a.analysis_date || '') || a.title.localeCompare(b.title),
)

export const BY_SLUG = new Map(INDUSTRIES.map((i) => [i.slug, i]))

export function getIndustry(slug: string | undefined): Industry | undefined {
  return slug ? BY_SLUG.get(slug) : undefined
}

export interface SectorGroup {
  sector: string
  industries: Industry[]
}

/** Registry grid: sectors in first-seen order, industries newest first. */
export const SECTORS: SectorGroup[] = (() => {
  const map = new Map<string, Industry[]>()
  for (const i of INDUSTRIES) {
    const list = map.get(i.sector) ?? []
    list.push(i)
    map.set(i.sector, list)
  }
  return [...map.entries()]
    .map(([sector, industries]) => ({ sector, industries }))
    .sort((a, b) => b.industries.length - a.industries.length || a.sector.localeCompare(b.sector))
})()

/* ---------------------------------------------------------------- ranking */

function weightedScore(scores: Record<string, number | null>, lens: 'structural' | 'current'): number | null {
  const cats = CATEGORIES.filter((c) => c.lens === lens)
  let acc = 0
  let wsum = 0
  for (const c of cats) {
    const v = scores[c.id]
    if (typeof v === 'number') {
      acc += v * c.weight
      wsum += c.weight
    }
  }
  if (!wsum) return null
  // mean of the categories that actually have a score, on a 0-100 scale,
  // so an unscored category lowers coverage rather than the score itself
  return (acc / wsum) * 20
}

export function rankIndustry(i: Industry): RankedIndustry {
  const structural = weightedScore(i.scores, 'structural')
  const current = weightedScore(i.scores, 'current')
  const resilience = typeof i.scores[RISK.id] === 'number' ? (i.scores[RISK.id] as number) : null
  const base =
    structural !== null && current !== null
      ? structural * WEIGHTS.overall.structural + current * WEIGHTS.overall.current
      : structural ?? current
  const overall = base === null ? null : base * (resilience ? resilience / 5 : 1)
  const riskAdjusted = structural === null ? null : structural * (resilience ? resilience / 5 : 1)
  const scored = CATEGORIES.filter((c) => typeof i.scores[c.id] === 'number').length
  return {
    slug: i.slug,
    title: i.title,
    sector: i.sector,
    structural,
    current,
    resilience,
    riskAdjusted,
    overall,
    coverage: Math.round((scored / (CATEGORIES.length + 1)) * 100),
    scores: i.scores,
  }
}

export const RANKED: RankedIndustry[] = INDUSTRIES.map(rankIndustry).sort(
  (a, b) => (b.overall ?? -1) - (a.overall ?? -1),
)

/* --------------------------------------------------------------- companies */

const exposureOrder: Exposure[] = ['direct', 'indirect', 'supplier', 'conglomerate']

export const COMPANIES: CompanyRollup[] = (() => {
  const map = new Map<string, CompanyRollup>()
  for (const industry of INDUSTRIES) {
    for (const node of industry.nodes) {
      for (const c of node.companies) {
        let entry = map.get(c.name)
        if (!entry) {
          entry = {
            name: c.name,
            ticker: c.ticker,
            industriesCount: 0,
            directCount: 0,
            nodesCount: 0,
            industries: [],
          }
          map.set(c.name, entry)
        }
        if (!entry.ticker && c.ticker) entry.ticker = c.ticker
        let ind = entry.industries.find((x) => x.slug === industry.slug)
        if (!ind) {
          ind = { slug: industry.slug, title: industry.title, sector: industry.sector, positions: [] }
          entry.industries.push(ind)
          entry.industriesCount += 1
        }
        let pos = ind.positions.find((p) => p.exposure === c.exposure)
        if (!pos) {
          pos = { exposure: c.exposure, nodes: [] }
          ind.positions.push(pos)
        }
        if (!pos.nodes.includes(node.name)) {
          pos.nodes.push(node.name)
          entry.nodesCount += 1
        }
        if (c.exposure === 'direct') entry.directCount += 1
      }
    }
  }
  return [...map.values()]
    .map((c) => ({
      ...c,
      industries: c.industries.map((i) => ({
        ...i,
        positions: [...i.positions].sort(
          (a, b) => exposureOrder.indexOf(a.exposure) - exposureOrder.indexOf(b.exposure),
        ),
      })),
    }))
    .sort((a, b) => b.industriesCount - a.industriesCount || b.nodesCount - a.nodesCount || a.name.localeCompare(b.name))
})()

export const DATA_STATS = {
  industries: INDUSTRIES.length,
  sectors: SECTORS.length,
  companies: COMPANIES.length,
  mappings: INDUSTRIES.reduce((s, i) => s + i.nodes.reduce((n, node) => n + node.companies.length, 0), 0),
  nodes: INDUSTRIES.reduce((s, i) => s + i.nodes.length, 0),
  multiIndustry: COMPANIES.filter((c) => c.industriesCount > 1).length,
  latest: INDUSTRIES[0]?.analysis_date ?? '',
}

/** Simple, case-insensitive substring match across any of the given strings. */
export function matches(query: string, ...haystack: (string | undefined | null)[]): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return haystack.some((h) => (h ?? '').toLowerCase().includes(q))
}

export const EXPOSURE_LABEL: Record<Exposure, string> = {
  direct: 'Direct',
  indirect: 'Indirect',
  supplier: 'Supplier',
  conglomerate: 'Conglomerate',
}
