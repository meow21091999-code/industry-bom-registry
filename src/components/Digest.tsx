import type { DigestItem } from '../types'

export default function Digest({ items }: { items: DigestItem[] }) {
  if (!items?.length) return null
  return (
    <div className="digest">
      {items.map((item, i) => (
        <div className="digest__item" key={i}>
          <div className="digest__h">{item.h}</div>
          {item.text ? <p>{item.text}</p> : null}
          {item.bullets?.length ? (
            <ul>
              {item.bullets.map((b, j) => (
                <li key={j}>{b}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ))}
    </div>
  )
}
