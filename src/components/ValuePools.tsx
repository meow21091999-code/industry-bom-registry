import type { ValuePool } from '../types'

export default function ValuePools({ pools }: { pools: ValuePool[] }) {
  if (!pools?.length) return null
  const max = Math.max(...pools.map((p) => p.share), 1)
  return (
    <div className="pools">
      {pools.map((p) => (
        <div className={`pool${p.leaks ? ' pool--leaks' : ''}`} key={p.name}>
          <span className="pool__name">{p.name}</span>
          <span className="pool__val">{p.share}%</span>
          <div className="pool__bar">
            <div className="pool__fill" style={{ width: `${(p.share / max) * 100}%` }} />
          </div>
          {p.note ? <span className="pool__note">{p.note}</span> : null}
        </div>
      ))}
    </div>
  )
}
