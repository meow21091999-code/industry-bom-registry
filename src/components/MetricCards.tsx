import { useEffect, useState } from 'react'
import type { Metric } from '../types'

/** Metric strip. Each card opens its evidence bullets in a modal — the same
 *  click-through the registry uses, so no headline number is unsourced. */
export default function MetricCards({ metrics }: { metrics: Metric[] }) {
  const [active, setActive] = useState<number | null>(null)

  useEffect(() => {
    if (active === null) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setActive(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active])

  const m = active !== null ? metrics[active] : null

  return (
    <>
      <div className="metric-cards">
        {metrics.map((card, i) => (
          <button
            key={`${card.label}-${i}`}
            type="button"
            className={`metric-card${card.tone === 'gold' ? ' metric-card--gold' : ''}${
              card.tone === 'high' ? ' metric-card--high' : ''
            }`}
            onClick={() => setActive(i)}
            aria-haspopup="dialog"
          >
            <div className="metric-card__val">{card.val}</div>
            <div className="metric-card__label">{card.label}</div>
            {card.sub ? <div className="metric-card__sub">{card.sub}</div> : null}
          </button>
        ))}
      </div>

      {m ? (
        <div className="modal" role="dialog" aria-modal="true" aria-label={m.label}>
          <button className="modal__backdrop" onClick={() => setActive(null)} aria-label="Close" />
          <div className="modal__panel">
            <button className="modal__close" onClick={() => setActive(null)} aria-label="Close">
              ✕
            </button>
            <div className="modal__kicker">Evidence</div>
            <div className="modal__val">{m.val}</div>
            <div className="modal__label">
              {m.label}
              {m.sub ? ` — ${m.sub}` : ''}
            </div>
            {m.bullets?.length ? (
              <ul className="modal__bullets">
                {m.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            ) : (
              <p className="map-panel__empty">No evidence recorded for this metric yet.</p>
            )}
          </div>
        </div>
      ) : null}
    </>
  )
}
