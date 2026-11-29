import { Fragment, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { COMPANIES, DATA_STATS, EXPOSURE_LABEL, matches } from '../data'
import { useTitle } from '../lib/text'

type SortKey = 'name' | 'industriesCount' | 'directCount' | 'nodesCount'

export default function Companies() {
  useTitle('Company master list — Industry BOM Registry')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'industriesCount', dir: -1 })
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  const rows = useMemo(() => {
    const list = COMPANIES.filter((c) =>
      matches(
        query,
        c.name,
        c.ticker,
        ...c.industries.map((i) => i.title),
        ...c.industries.flatMap((i) => i.positions.flatMap((p) => p.nodes)),
      ),
    )
    return [...list].sort((a, b) => {
      if (sort.key === 'name') return a.name.localeCompare(b.name) * sort.dir
      return (a[sort.key] - b[sort.key]) * sort.dir || a.name.localeCompare(b.name)
    })
  }, [query, sort])

  const toggleSort = (key: SortKey) =>
    setSort((s) => ({ key, dir: s.key === key && s.dir === -1 ? 1 : -1 }))

  const toggleRow = (name: string) =>
    setExpanded((prev) => {
      const next = new Set(prev)
      next.has(name) ? next.delete(name) : next.add(name)
      return next
    })

  const Th = ({ k, label, className = '' }: { k: SortKey; label: string; className?: string }) => (
    <th
      className={`sortable ${className}`}
      onClick={() => toggleSort(k)}
      aria-sort={sort.key === k ? (sort.dir === -1 ? 'descending' : 'ascending') : 'none'}
    >
      {label}
      {sort.key === k ? <span className="sort-ind">{sort.dir === -1 ? '▼' : '▲'}</span> : null}
    </th>
  )

  return (
    <>
      <div className="masthead">
        <div className="eyebrow">Views · company map</div>
        <h1>
          Company <span>master list</span>
        </h1>
        <div className="subtitle">
          Every company mapped to a BOM node, rolled up across industries · click a row for its positions
        </div>
        <div className="scope-bar">
          <span className="chip chip--gold">{DATA_STATS.companies} companies</span>
          <span className="chip">{DATA_STATS.mappings} node mappings</span>
          <span className="chip">{DATA_STATS.multiIndustry} in more than one industry</span>
          <span className="chip">{DATA_STATS.industries} industries</span>
        </div>
      </div>

      <div className="controls">
        <input
          className="q"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by company, ticker, industry or node…"
          aria-label="Filter companies"
        />
        <span className="filter-count" aria-live="polite">
          {rows.length} of {COMPANIES.length}
        </span>
      </div>

      <div className="legend">
        <span className="legend-item">D direct · I indirect · S supplier · C conglomerate</span>
      </div>

      <div className="table-wrap">
        <div className="table-scroll">
          <table className="data">
            <thead>
              <tr>
                <th className="c">#</th>
                <Th k="name" label="Company" />
                <th>Ticker</th>
                <Th k="industriesCount" label="Industries" className="c" />
                <Th k="directCount" label="Direct in" className="c" />
                <Th k="nodesCount" label="Nodes" className="c" />
                <th>Industries &amp; position</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c, i) => {
                const isOpen = expanded.has(c.name)
                return (
                  <Fragment key={c.name}>
                    <tr onClick={() => toggleRow(c.name)} style={{ cursor: 'pointer' }}>
                      <td className="c num">{i + 1}</td>
                      <td style={{ fontWeight: 600 }}>
                        <span className="chev" style={{ display: 'inline-block', marginRight: 6 }}>
                          {isOpen ? '▾' : '▸'}
                        </span>
                        {c.name}
                      </td>
                      <td>
                        <small>{c.ticker ?? '—'}</small>
                      </td>
                      <td className="c num">{c.industriesCount}</td>
                      <td className="c num">{c.directCount}</td>
                      <td className="c num">{c.nodesCount}</td>
                      <td>
                        <div className="row__meta">
                          {c.industries.slice(0, 2).map((ind) => (
                            <span className="chip" key={ind.slug}>
                              {ind.title}
                            </span>
                          ))}
                          {c.industries.length > 2 ? (
                            <span className="chip chip--gold">+{c.industries.length - 2}</span>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                    {isOpen ? (
                      <tr>
                        <td />
                        <td colSpan={6}>
                          <div style={{ padding: '4px 0 10px' }}>
                            {c.industries.map((ind) => (
                              <div key={ind.slug} style={{ marginBottom: 10 }}>
                                <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 3 }}>
                                  <Link to={`/industry/${ind.slug}`}>{ind.title}</Link>{' '}
                                  <small>{ind.sector}</small>
                                </div>
                                {ind.positions.map((p) => (
                                  <div className="map-panel__row" key={p.exposure}>
                                    <span>
                                      {p.nodes.length} {EXPOSURE_LABEL[p.exposure].toLowerCase()}
                                    </span>
                                    <span>{p.nodes.join(' · ')}</span>
                                  </div>
                                ))}
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {rows.length === 0 ? <div className="empty">No company matches “{query}”.</div> : null}
    </>
  )
}
