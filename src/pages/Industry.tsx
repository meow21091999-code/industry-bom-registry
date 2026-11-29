import { useEffect, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  BY_SLUG,
  COMPANIES,
  INDUSTRIES,
  RANKED,
  getIndustry,
} from '../data'
import { fmtDate } from '../lib/text'
import MetricCards from '../components/MetricCards'
import Digest from '../components/Digest'
import SectionHead from '../components/SectionHead'
import Diagram from '../components/Diagram'
import Ladder from '../components/Ladder'
import BomMap from '../components/BomMap'
import Matrix from '../components/Matrix'
import Bottlenecks from '../components/Bottlenecks'
import ValuePools from '../components/ValuePools'
import Scorecard from '../components/Scorecard'
import NotFound from './NotFound'

const SECTIONS = [
  { id: 'overview', label: '01 Overview' },
  { id: 'ladder', label: '02 Value chain' },
  { id: 'bom', label: '03 BOM & companies' },
  { id: 'matrix', label: '04 Matrix' },
  { id: 'bottlenecks', label: '05 Bottlenecks' },
  { id: 'pools', label: '06 Value pools' },
  { id: 'scorecard', label: '07 Scorecard' },
]

export default function Industry() {
  const { slug } = useParams()
  const industry = getIndustry(slug)

  useEffect(() => {
    if (industry) document.title = `${industry.title} (${industry.scope}) — Industry BOM Registry`
    window.scrollTo({ top: 0 })
  }, [industry, slug])

  const derivedFrom = industry?.derived_from ? BY_SLUG.get(industry.derived_from.slug) : undefined
  const drills = useMemo(
    () => (industry?.drill_downs ?? []).map((d) => ({ ...d, exists: BY_SLUG.has(d.slug) })),
    [industry],
  )
  const sectorPeers = useMemo(
    () => INDUSTRIES.filter((i) => i.sector === industry?.sector && i.slug !== industry?.slug).slice(0, 4),
    [industry],
  )
  const mappedCompanies = useMemo(() => {
    const names = new Set(industry?.nodes.flatMap((n) => n.companies.map((c) => c.name)) ?? [])
    return COMPANIES.filter((c) => names.has(c.name)).length
  }, [industry])
  const rank = RANKED.find((r) => r.slug === industry?.slug)

  if (!industry) return <NotFound />

  return (
    <>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Registry</Link>
        <span className="breadcrumb__sep">/</span>
        <span>{industry.sector}</span>
        <span className="breadcrumb__sep">/</span>
        <span style={{ color: 'var(--text)' }}>{industry.title}</span>
      </nav>

      {derivedFrom ? (
        <div className="banner">
          <span>
            <strong>Derived from →</strong>{' '}
            <span style={{ color: 'var(--text-dim)' }}>
              {derivedFrom.title} ({derivedFrom.scope}) — this page dissects one node of that industry in depth.
            </span>
          </span>
          <span className="banner__links">
            <Link className="banner__link" to={`/industry/${derivedFrom.slug}`}>
              ← {derivedFrom.title}
            </Link>
          </span>
        </div>
      ) : null}

      {drills.length ? (
        <div className="banner">
          <span>
            <strong>Drill-down available →</strong>{' '}
            <span style={{ color: 'var(--text-dim)' }}>
              {drills.length} deeper {drills.length > 1 ? 'entries branch' : 'entry branches'} from this page.
            </span>
          </span>
          <span className="banner__links">
            {drills.map((d) =>
              d.exists ? (
                <Link className="banner__link" to={`/industry/${d.slug}`} key={d.slug}>
                  {d.label} →
                </Link>
              ) : (
                <span className="banner__link" key={d.slug} style={{ opacity: 0.55 }} title="Entry not written yet">
                  {d.label} (pending)
                </span>
              ),
            )}
          </span>
        </div>
      ) : null}

      <div className="masthead">
        <div className="eyebrow">{industry.sector}</div>
        <h1>
          {industry.title} <span>{industry.scope}</span>
        </h1>
        <div className="subtitle">
          {industry.universe ? `${industry.universe} · ` : ''}
          analysis {fmtDate(industry.analysis_date)}
          {industry.depth ? ` · ${industry.depth}` : ''}
          {rank?.overall != null ? ` · overall ${rank.overall.toFixed(1)}/100` : ''}
        </div>
        <div className="scope-bar">
          <span className="chip chip--gold">{industry.sector}</span>
          {industry.universe ? <span className="chip">{industry.universe}</span> : null}
          {industry.interest ? <span className="chip">{industry.interest}</span> : null}
          <span className="chip">{industry.nodes.length} BOM nodes</span>
          <span className="chip">{mappedCompanies} companies</span>
          {rank ? <span className="chip">coverage {rank.coverage}%</span> : null}
        </div>
      </div>

      <MetricCards metrics={industry.metrics} />

      <section className="block animate" style={{ ['--i' as unknown as string]: 1 }}>
        <div className="sec-head">
          <span className="sec-num">DG</span>
          <h2 className="sec-title">Digest — at a glance</h2>
          <span className="sec-note">short summary; full detail below</span>
        </div>
        <Digest items={industry.digest} />
      </section>

      <nav className="section-nav" aria-label="Sections">
        {SECTIONS.map((s) => (
          <a key={s.id} href={`#${s.id}`}>
            {s.label}
          </a>
        ))}
      </nav>

      {industry.diagram ? (
        <section className="block" id="overview">
          <SectionHead num="01" title="System Overview" note="level 0 → systems → components" />
          <Diagram source={industry.diagram} title={industry.title} nodes={industry.nodes} />
        </section>
      ) : null}

      {industry.ladder?.length ? (
        <section className="block" id="ladder">
          <SectionHead num="02" title="Value-Chain Ladder & Supplier Tiers" note="raw material → aftermarket" />
          <Ladder rungs={industry.ladder} />
        </section>
      ) : null}

      {industry.nodes?.length ? (
        <section className="block" id="bom">
          <SectionHead num="03" title="BOM Tree & Company Map" note="click a node → its listed companies" />
          <div className="legend">
            <span className="legend-item">
              <span className="dot dot--high" /> high priority
            </span>
            <span className="legend-item">
              <span className="dot dot--med" /> medium
            </span>
            <span className="legend-item">
              <span className="dot dot--low" /> low
            </span>
            <span className="legend-item">
              <span className="flag flag--bott">import</span> bottleneck
            </span>
            <span className="legend-item">
              <span className="flag flag--gap">gap</span> no company mapped
            </span>
          </div>
          <BomMap nodes={industry.nodes} rootTitle={industry.title} />
        </section>
      ) : null}

      {industry.matrix?.columns?.length ? (
        <section className="block" id="matrix">
          <SectionHead
            num="04"
            title="Company × Node Matrix"
            note="D direct · I indirect · S supplier · C conglomerate · — none"
          />
          <Matrix matrix={industry.matrix} />
        </section>
      ) : null}

      {industry.bottlenecks?.length ? (
        <section className="block" id="bottlenecks">
          <SectionHead num="05" title="Bottlenecks — Risk & Opportunity" note="every risk is a substitution play" />
          <Bottlenecks items={industry.bottlenecks} />
        </section>
      ) : null}

      {industry.valuePools?.length ? (
        <section className="block" id="pools">
          <SectionHead num="06" title="Value pools & cost structure" note="where value is captured · and what leaks" />
          <ValuePools pools={industry.valuePools} />
        </section>
      ) : null}

      <section className="block" id="scorecard">
        <SectionHead
          num="07"
          title="Industry scorecard"
          note="nine categories · 1 very unattractive → 5 highly attractive"
        />
        <Scorecard industry={industry} />
      </section>

      {sectorPeers.length ? (
        <section className="block">
          <SectionHead num="→" title={`More in ${industry.sector}`} note="same sector, different chain" />
          <div className="row__meta">
            {sectorPeers.map((p) => (
              <Link className="chip chip--btn" to={`/industry/${p.slug}`} key={p.slug}>
                {p.title} →
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {industry.footnote ? <p className="footnote">{industry.footnote}</p> : null}
    </>
  )
}
