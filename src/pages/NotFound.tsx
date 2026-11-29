import { Link } from 'react-router-dom'
import { INDUSTRIES } from '../data'
import { useTitle } from '../lib/text'

export default function NotFound() {
  useTitle('Not found — Industry BOM Registry')
  return (
    <>
      <div className="masthead">
        <div className="eyebrow">404</div>
        <h1>
          Entry <span>not found</span>
        </h1>
        <div className="subtitle">That industry is not in the registry yet.</div>
      </div>
      <div className="row__meta">
        <Link className="chip chip--btn" to="/">
          ← Back to the registry
        </Link>
        {INDUSTRIES.slice(0, 4).map((i) => (
          <Link className="chip chip--btn" to={`/industry/${i.slug}`} key={i.slug}>
            {i.title} →
          </Link>
        ))}
      </div>
    </>
  )
}
