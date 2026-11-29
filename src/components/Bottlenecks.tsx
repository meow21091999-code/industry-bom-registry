import type { Bottleneck } from '../types'

export default function Bottlenecks({ items }: { items: Bottleneck[] }) {
  if (!items?.length) return null
  return (
    <div>
      {items.map((b) => (
        <div className="bn" key={b.title}>
          <div className="bn__risk">
            <div className="bn__h">Risk</div>
            <p>
              <span className="bn__title">{b.title}</span>
              {b.risk}
            </p>
          </div>
          <div className="bn__opp">
            <div className="bn__h">Opportunity</div>
            <p>
              <span className="bn__title">{b.oppTitle}</span>
              {b.opp}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}
