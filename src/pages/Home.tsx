import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { DATA_STATS, SECTORS, matches } from '../data'
import { fmtDate, useTitle } from '../lib/text'

export default function Home() {
  useTitle('Industry BOM Registry')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<Set<string>>(() => new Set(SECTORS.slice(0, 1).map((s) => s.sector)))

  const filtered = useMemo(
    () =>
      SECTORS.map((g) => ({
        ...g,
        industries: g.industries.filter((i) =>
          matches(query, i.title, i.summary, i.sector, i.scope, i.universe, i.interest, i.depth, i.slug),
        ),
      })).filter((g) => g.industries.length > 0),
    [query],
  )

  const shown = filtered.reduce((n, g) => n + g.industries.length, 0)
  const searching = query.trim().length > 0

  const toggle = (sector: string) =>
    setOpen((prev) => {
      const next = new Set(prev)
      next.has(sector) ? next.delete(sector) : next.add(sector)
      return next
    })

  return (
    <>
      <div className="masthead">
        <div className="eyebrow">Registry</div>
        <h1>
          Industry <span>BOM</span> Registry
        </h1>
        <div className="subtitle">
          One page per industry analysed · BOM tree + value-chain ladder + click-through company map
        </div>
        <div className="scope-bar">
          <span className="chip chip--gold">{DATA_STATS.industries} industries</span>
          <span className="chip">{DATA_STATS.sectors} sectors</span>
          <span className="chip">{DATA_STATS.nodes} BOM nodes</span>
          <span className="chip">{DATA_STATS.companies} listed companies</span>
          <span className="chip">{DATA_STATS.mappings} company × node mappings</span>
          <span className="chip">latest analysis {fmtDate(DATA_STATS.latest)}</span>
        </div>
      </div>

      <div className="demo-note">
        <b>SAMPLE DATA</b>
        <span>
          This build ships placeholder entries so every screen is populated. Drop your own JSON into{' '}
          <code>src/data/industries/</code> and the grid, ranking and company list rebuild from it — see the README
          for the schema.
        </span>
      </div>

      <div className="controls">
        <input
          className="q"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter industries, sectors, chips…"
          aria-label="Filter the registry"
        />
        <button type="button" className="ctrl-btn" onClick={() => setOpen(new Set(SECTORS.map((s) => s.sector)))}>
          Expand all
        </button>
        <button type="button" className="ctrl-btn" onClick={() => setOpen(new Set())}>
          Collapse all
        </button>
        <span className="filter-count" aria-live="polite">
          {searching ? `${shown} of ${DATA_STATS.industries} shown` : ''}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="empty">No industry matches “{query}”.</div>
      ) : (
        filtered.map((g, gi) => {
          const isOpen = searching || open.has(g.sector)
          return (
            <section
              className={`group animate${isOpen ? ' open' : ''}`}
              style={{ ['--i' as unknown as string]: gi + 2 } as React.CSSProperties}
              key={g.sector}
            >
              <button
                type="button"
                className="group__head"
                onClick={() => toggle(g.sector)}
                aria-expanded={isOpen}
              >
                <span className="chev">▶</span>
                <span className="group__name">{g.sector}</span>
                <span className="group__count">{g.industries.length}</span>
              </button>
              <div className="group__panel">
                {g.industries.map((i) => (
                  <Link className="row" to={`/industry/${i.slug}`} key={i.slug}>
                    <div className="row__top">
                      <span className="row__title">{i.title}</span>
                      <span className="row__scope">{i.scope}</span>
                    </div>
                    <div className="row__desc">{i.summary}</div>
                    <div className="row__meta">
                      <span className="chip chip--gold">{fmtDate(i.analysis_date)}</span>
                      {i.universe ? <span className="chip">{i.universe}</span> : null}
                      {i.interest ? <span className="chip">{i.interest}</span> : null}
                      {i.depth ? <span className="chip">{i.depth}</span> : null}
                      {i.derived_from ? (
                        <span className="chip">derived from {i.derived_from.label}</span>
                      ) : null}
                      {i.drill_downs?.length ? (
                        <span className="chip chip--high">
                          {i.drill_downs.length} drill-down{i.drill_downs.length > 1 ? 's' : ''}
                        </span>
                      ) : null}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )
        })
      )}
    </>
  )
}
