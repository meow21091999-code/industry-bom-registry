import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useTheme } from '../lib/theme'
import { DATA_STATS } from '../data'
import { fmtDate } from '../lib/text'

const NAV = [
  { to: '/', label: 'Registry', end: true },
  { to: '/ranked', label: 'Ranked' },
  { to: '/companies', label: 'Companies' },
]

export default function Layout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const { theme, toggle } = useTheme()
  const location = useLocation()

  // close the drawer on navigation and on Escape
  useEffect(() => setOpen(false), [location.pathname])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
      <header className="app-header">
        <div className="app-header__inner">
          <Link to="/" className="brand" aria-label="Industry BOM Registry — home">
            <span className="brand__mark">BOM</span>
            <span className="brand__text">
              <span className="brand__title">Industry BOM Registry</span>
              <span className="brand__sub">BOM · value chain · company map</span>
            </span>
          </Link>

          <nav className="app-nav" aria-label="Primary">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) => `app-nav__link${isActive ? ' is-active' : ''}`}
              >
                {n.label}
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            className="icon-btn"
            onClick={toggle}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19" />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
              </svg>
            )}
          </button>

          <button
            type="button"
            className="icon-btn menu-btn"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label="Menu"
          >
            {open ? '✕' : '☰'}
          </button>
        </div>
      </header>

      {open ? (
        <nav className="drawer" id="mobile-nav" aria-label="Mobile">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) => `drawer__link${isActive ? ' is-active' : ''}`}
            >
              {n.label}
            </NavLink>
          ))}
          <p className="drawer__hint">
            {DATA_STATS.industries} industries · {DATA_STATS.sectors} sectors ·{' '}
            {DATA_STATS.companies} companies
          </p>
        </nav>
      ) : null}

      <main className="container">{children}</main>

      <footer className="container" style={{ paddingTop: 0 }}>
        <div className="foot">
          <span>
            Industry BOM Registry · {DATA_STATS.industries} industries · {DATA_STATS.sectors} sectors ·{' '}
            {DATA_STATS.nodes} nodes · {DATA_STATS.mappings} company mappings
          </span>
          <span>Data as of {fmtDate(DATA_STATS.latest)} · fundamentals only, no recommendations</span>
        </div>
      </footer>
    </>
  )
}
