import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BY_SLUG, CATEGORIES, RANKED, RISK, WEIGHTS, matches } from '../data'
import { fmt, useTitle } from '../lib/text'
import type { RankedIndustry } from '../types'

type SortKey =
  | 'title'
  | 'structural'
  | 'current'
  | 'resilience'
  | 'riskAdjusted'
  | 'overall'
  | 'coverage'
  | string

const num = (v: number | null | undefined) => (typeof v === 'number' ? v : -1)

const SHORT: Record<string, string> = {
  economics: 'Econ',
  opportunity: 'Opp',
  competitive: 'Comp',
  value_chain: 'Chain',
  capital: 'Cap',
  technology: 'Tech',
  cycle: 'Cycle',
  valuation: 'Val',
}

export default function Ranked() {
  useTitle('Industries ranked — Industry BOM Registry')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'overall', dir: -1 })
  const [showBasis, setShowBasis] = useState(false)

  const rows = useMemo(() => {
    const list = RANKED.filter((r) => matches(query, r.title, r.sector, r.slug))
    const value = (r: RankedIndustry) => {
      if (sort.key === 'title') return r.title
      if (sort.key === 'structural') return num(r.structural)
      if (sort.key === 'current') return num(r.current)
      if (sort.key === 'resilience') return num(r.resilience)
      if (sort.key === 'riskAdjusted') return num(r.riskAdjusted)
      if (sort.key === 'overall') return num(r.overall)
      if (sort.key === 'coverage') return r.coverage
      return num(r.scores[sort.key])
    }
    return [...list].sort((a, b) => {
      const av = value(a)
      const bv = value(b)
      if (typeof av === 'string' || typeof bv === 'string') {
        return String(av).localeCompare(String(bv)) * sort.dir
      }
      return (av - bv) * sort.dir
    })
  }, [query, sort])

  const toggleSort = (key: SortKey) =>
    setSort((s) => ({ key, dir: s.key === key && s.dir === -1 ? 1 : -1 }))

  const Th = ({ k, label, className = '' }: { k: SortKey; label: string; className?: string }) => (
    <th
      className={`sortable ${className}`}
      onClick={() => toggleSort(k)}
      aria-sort={sort.key === k ? (sort.dir === -1 ? 'descending' : 'ascending') : 'none'}
      title={`Sort by ${label}`}
    >
      {label}
      {sort.key === k ? <span className="sort-ind">{sort.dir === -1 ? '▼' : '▲'}</span> : null}
    </th>
  )

  return (
    <>
      <div className="masthead">
        <div className="eyebrow">Views · ranking</div>
        <h1>
          Industries <span>ranked</span>
        </h1>
        <div className="subtitle">
          Composite scores from the nine-category framework · weights in weights.json · click a header to sort
        </div>
        <div className="scope-bar">
          {CATEGORIES.map((c) => (
            <span className="chip" key={c.id}>
              {c.id} {Math.round(c.weight * 100)}%
            </span>
          ))}
          <span className="chip chip--gold">{RISK.name}</span>
        </div>
      </div>

      <div className="controls">
        <input
          className="q"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by industry or sector…"
          aria-label="Filter industries"
        />
        <button
          type="button"
          className={`ctrl-btn${showBasis ? ' is-active' : ''}`}
          onClick={() => setShowBasis((v) => !v)}
        >
          {showBasis ? 'Hide' : 'Show'} score notes
        </button>
        <span className="filter-count">
          {rows.length} of {RANKED.length}
        </span>
      </div>

      <div className="legend">
        <span className="legend-item">
          <span className="dot dot--high" /> 5 highly attractive
        </span>
        <span className="legend-item">
          <span className="dot dot--med" /> 3 mixed
        </span>
        <span className="legend-item">
          <span className="dot dot--low" /> 1 very unattractive
        </span>
        <span className="legend-item">— = not scored</span>
      </div>

      <div className="table-wrap">
        <div className="table-scroll">
          <table className="data">
            <thead>
              <tr>
                <th className="c">#</th>
                <Th k="title" label="Industry" />
                <th className="c" colSpan={CATEGORIES.filter((c) => c.lens === 'structural').length + 1}>
                  Structural attractiveness
                </th>
                <th className="c" colSpan={CATEGORIES.filter((c) => c.lens === 'current').length + 1}>
                  Current
                </th>
                <Th k="resilience" label="Resilience" className="c" />
                <Th k="riskAdjusted" label="Risk-adj" className="c" />
                <Th k="overall" label="Overall" className="c" />
                <Th k="coverage" label="Coverage" className="c" />
              </tr>
              <tr>
                <th className="c" />
                <th />
                {CATEGORIES.filter((c) => c.lens === 'structural').map((c) => (
                  <Th
                    key={c.id}
                    k={c.id}
                    label={`${SHORT[c.id] ?? c.id} ${Math.round(c.weight * 100)}%`}
                    className="c"
                  />
                ))}
                <Th k="structural" label="Score" className="c" />
                {CATEGORIES.filter((c) => c.lens === 'current').map((c) => (
                  <Th
                    key={c.id}
                    k={c.id}
                    label={`${SHORT[c.id] ?? c.id} ${Math.round(c.weight * 100)}%`}
                    className="c"
                  />
                ))}
                <Th k="current" label="Score" className="c" />
                <th className="c" />
                <th className="c" />
                <th className="c" />
                <th className="c" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.slug}>
                  <td className="c num">{i + 1}</td>
                  <td className="industry-cell">
                    <Link to={`/industry/${r.slug}`} style={{ fontWeight: 600 }}>
                      {r.title}
                    </Link>
                    <div className="pool__note" style={{ marginTop: 2 }}>
                      {r.sector}
                    </div>
                    {showBasis ? <ScoreNotes slug={r.slug} /> : null}
                  </td>
                  {CATEGORIES.filter((c) => c.lens === 'structural').map((c) => {
                    const v = r.scores[c.id]
                    return (
                      <td key={c.id} className={`c num${typeof v === 'number' ? ` sc-val--${v}` : ' sc-val--null'}`}>
                        {typeof v === 'number' ? v : '—'}
                      </td>
                    )
                  })}
                  <td className="c num" style={{ fontWeight: 600 }}>{fmt(r.structural, 1)}</td>
                  {CATEGORIES.filter((c) => c.lens === 'current').map((c) => {
                    const v = r.scores[c.id]
                    return (
                      <td key={c.id} className={`c num${typeof v === 'number' ? ` sc-val--${v}` : ' sc-val--null'}`}>
                        {typeof v === 'number' ? v : '—'}
                      </td>
                    )
                  })}
                  <td className="c num" style={{ fontWeight: 600 }}>{fmt(r.current, 1)}</td>
                  <td className="c num">{fmt(r.resilience)}</td>
                  <td className="c num">{fmt(r.riskAdjusted, 1)}</td>
                  <td className="c num" style={{ fontWeight: 600 }}>
                    {fmt(r.overall, 1)}
                  </td>
                  <td className="c num">{r.coverage}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="footnote">
        Structural and current scores are the weight-normalised mean of their categories, scaled to 0–100. Risk-adj =
        structural × resilience / 5. Overall = ({Math.round(WEIGHTS.overall.structural * 100)}% structural +{' '}
        {Math.round(WEIGHTS.overall.current * 100)}% current) × resilience / 5. An industry with missing categories is
        scored on what it has, and coverage shows how much that is.
      </p>
    </>
  )
}

/** Score notes: the evidence basis behind each category, shown on demand. */
function ScoreNotes({ slug }: { slug: string }) {
  const basis = BY_SLUG.get(slug)?.scoreBasis
  if (!basis) return <div className="pool__note" style={{ marginTop: 4 }}>No score notes recorded.</div>
  return (
    <div style={{ marginTop: 6, display: 'grid', gap: 4 }}>
      {Object.entries(basis).map(([k, v]) => (
        <div className="pool__note" key={k} style={{ lineHeight: 1.5 }}>
          <b style={{ color: 'var(--text-dim)' }}>{k}</b> — {v}
        </div>
      ))}
    </div>
  )
}
