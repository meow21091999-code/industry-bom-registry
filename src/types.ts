/** Shared data model for the registry SPA.
 *  Everything the UI renders comes from these shapes, so a new industry is
 *  just one JSON file in src/data/industries/ — no component changes. */

export type Priority = 'high' | 'med' | 'low'

/** How a company sits on a node. D / I / S / C in the matrix. */
export type Exposure = 'direct' | 'indirect' | 'supplier' | 'conglomerate'

export interface CompanyRef {
  /** Legal / display name */
  name: string
  /** Exchange:SYMBOL, e.g. "NSE/BSE: APEXTR" */
  ticker?: string
  exposure: Exposure
  /** One-line position metric shown in the company panel */
  metrics?: string
  /** Source line for the claim above */
  evidence?: string
}

export interface DrillLink {
  slug: string
  label: string
}

export interface BomNode {
  id: string
  name: string
  /** 0 = industry, 1 = system, 2 = component, 3 = material */
  level: number
  priority: Priority
  /** True when the node is an import / capacity constraint */
  bottleneck?: boolean
  /** What this node does in the chain */
  fn?: string
  importDep?: string
  concentration?: string
  drill?: DrillLink
  companies: CompanyRef[]
}

export interface Metric {
  val: string
  label: string
  sub?: string
  tone?: 'gold' | 'high' | 'default'
  /** Evidence bullets revealed in the metric modal */
  bullets?: string[]
}

export interface DigestItem {
  h: string
  text?: string
  bullets?: string[]
}

export interface LadderRung {
  tier: string
  /** Bold lead + body copy (plain text, **bold** supported) */
  body: string
  /** Named suppliers on the rung */
  suppliers?: string
}

export interface MatrixColumn {
  id: string
  short: string
  name?: string
}

export type MatrixCell = 'D' | 'I' | 'S' | 'C' | '-'

export interface MatrixRow {
  company: string
  ticker?: string
  cells: Record<string, MatrixCell>
}

export interface Bottleneck {
  title: string
  risk: string
  oppTitle: string
  opp: string
}

export interface ValuePool {
  name: string
  /** Share of industry operating profit, 0-100 */
  share: number
  note?: string
  /** True when this pool leaks to imports */
  leaks?: boolean
}

export interface Industry {
  slug: string
  title: string
  scope: string
  sector: string
  analysis_date: string
  universe?: string
  interest?: string
  depth?: string
  /** Row description on the registry grid */
  summary: string
  derived_from?: DrillLink | null
  drill_downs?: DrillLink[]
  metrics: Metric[]
  digest: DigestItem[]
  /** Mermaid flowchart source for the system-overview diagram */
  diagram?: string
  ladder: LadderRung[]
  nodes: BomNode[]
  matrix?: { columns: MatrixColumn[]; rows: MatrixRow[] }
  bottlenecks: Bottleneck[]
  valuePools?: ValuePool[]
  /** categoryId -> 1..5, null when unscored */
  scores: Record<string, number | null>
  scoreBasis?: Record<string, string>
  scoreAsOf?: string
  footnote?: string
}

export interface Category {
  id: string
  name: string
  weight: number
  lens: 'structural' | 'current'
}

export interface WeightsFile {
  categories: Category[]
  risk: { id: string; name: string }
  scale: Record<string, string>
  overall: { structural: number; current: number }
}

/** A company rolled up across every industry that references it. */
export interface CompanyRollup {
  name: string
  ticker?: string
  industriesCount: number
  directCount: number
  nodesCount: number
  industries: {
    slug: string
    title: string
    sector: string
    positions: { exposure: Exposure; nodes: string[] }[]
  }[]
}

export interface RankedIndustry {
  slug: string
  title: string
  sector: string
  structural: number | null
  current: number | null
  resilience: number | null
  riskAdjusted: number | null
  overall: number | null
  coverage: number
  scores: Record<string, number | null>
}
