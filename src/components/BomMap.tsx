import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { BomNode, Exposure } from '../types'

const EXPOSURE_TAG: Record<Exposure, string> = {
  direct: 'tag--direct',
  indirect: 'tag--indirect',
  supplier: 'tag--supplier',
  conglomerate: 'tag--conglomerate',
}

const LEVEL_LABEL: Record<number, string> = {
  1: 'System',
  2: 'Component',
  3: 'Material',
  4: 'Process',
}

/** Hierarchical BOM tree on the left, the selected node's companies and
 *  evidence on the right. Click a node to see who supplies it. */
export default function BomMap({ nodes, rootTitle }: { nodes: BomNode[]; rootTitle: string }) {
  const ordered = useMemo(
    () => [...nodes].sort((a, b) => a.level - b.level || a.name.localeCompare(b.name)),
    [nodes],
  )
  const [activeId, setActiveId] = useState<string | undefined>(ordered[0]?.id)
  const levels = useMemo(() => {
    const map = new Map<number, BomNode[]>()
    for (const n of ordered) {
      const list = map.get(n.level) ?? []
      list.push(n)
      map.set(n.level, list)
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0])
  }, [ordered])
  const active = ordered.find((n) => n.id === activeId) ?? ordered[0]

  if (!ordered.length) return null

  return (
    <div className="map-layout">
      <div className="map-nodes">
        <div className="map-group__label">Level 0 · {rootTitle}</div>
        {levels.map(([level, list]) => (
          <div key={level}>
            <div className="map-group__label">
              Level {level} · {LEVEL_LABEL[level] ?? 'node'}
            </div>
            {list.map((node) => (
              <button
                key={node.id}
                type="button"
                className={[
                  'node-btn',
                  `node-btn--${node.priority}`,
                  node.id === active?.id ? 'is-active' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => setActiveId(node.id)}
                aria-pressed={node.id === active?.id}
              >
                <span className="node-btn__name">{node.name}</span>
                {node.bottleneck ? <span className="flag flag--bott">import</span> : null}
                {node.companies.length === 0 ? <span className="flag flag--gap">gap</span> : null}
                <span className="node-btn__meta">{node.companies.length}</span>
              </button>
            ))}
          </div>
        ))}
      </div>

      <aside className="map-panel" aria-live="polite">
        {active ? (
          <>
            <div className="map-panel__kicker">
              {LEVEL_LABEL[active.level] ?? `Level ${active.level}`}
              {active.priority === 'high' ? ' · high priority' : ''}
              {active.bottleneck ? ' · bottleneck' : ''}
            </div>
            <h3 className="map-panel__title">{active.name}</h3>
            {active.fn ? <p className="map-panel__fn">{active.fn}</p> : null}

            {active.importDep ? (
              <div className="map-panel__row">
                <span>Imports</span>
                <span>{active.importDep}</span>
              </div>
            ) : null}
            {active.concentration ? (
              <div className="map-panel__row">
                <span>Structure</span>
                <span>{active.concentration}</span>
              </div>
            ) : null}
            {active.drill ? (
              <div className="map-panel__row">
                <span>Drill-down</span>
                <span>
                  <Link to={`/industry/${active.drill.slug}`}>{active.drill.label} →</Link>
                </span>
              </div>
            ) : null}

            <div className="map-panel__row" style={{ borderBottom: 0 }}>
              <span>Companies</span>
              <span>{active.companies.length ? `${active.companies.length} mapped` : 'none mapped yet'}</span>
            </div>

            {active.companies.length ? (
              active.companies.map((c) => (
                <div className="co" key={`${active.id}-${c.name}`}>
                  <div className="co__head">
                    <span className="co__name">{c.name}</span>
                    {c.ticker ? <span className="co__ticker">{c.ticker}</span> : null}
                  </div>
                  <div className="co__tags">
                    <span className={`tag ${EXPOSURE_TAG[c.exposure]}`}>{c.exposure}</span>
                  </div>
                  {c.metrics ? <div className="co__mat">{c.metrics}</div> : null}
                  {c.evidence ? <div className="co__ev">{c.evidence}</div> : null}
                </div>
              ))
            ) : (
              <p className="map-panel__empty">
                No listed company is mapped to this node — a coverage gap worth flagging.
              </p>
            )}
          </>
        ) : null}
      </aside>
    </div>
  )
}
