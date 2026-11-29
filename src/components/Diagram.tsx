import { useEffect, useRef, useState } from 'react'
import type { BomNode } from '../types'

/** Mermaid is ~2.5 MB of renderer, so it is loaded from the CDN at runtime
 *  (exactly what the previous static pages did) instead of being bundled.
 *  If the CDN is unreachable, the same tree is drawn from the BOM nodes. */
const MERMAID_CDN = 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs'

interface Props {
  source?: string
  title: string
  nodes?: BomNode[]
}

export default function Diagram({ source, title, nodes = [] }: Props) {
  const [svg, setSvg] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null)
  const viewport = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!source) {
      setFailed(true)
      return
    }
    let cancelled = false
    const id = `mermaid-${Math.random().toString(36).slice(2, 9)}`
    ;(async () => {
      try {
        const mod = await import(/* @vite-ignore */ MERMAID_CDN)
        const mermaid = mod.default ?? mod
        const dark = document.documentElement.dataset.theme !== 'light'
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'loose',
          theme: 'base',
          fontFamily: "'IBM Plex Sans', system-ui, sans-serif",
          flowchart: { htmlLabels: true, curve: 'basis' },
          themeVariables: {
            fontSize: '14px',
            lineColor: dark ? '#5b9bd5' : '#9db4cc',
            primaryTextColor: dark ? '#dbe6f3' : '#0f2540',
          },
        })
        const { svg: out } = await mermaid.render(id, source)
        if (!cancelled) setSvg(out)
      } catch {
        if (!cancelled) setFailed(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [source])

  // wheel zoom needs a non-passive listener to call preventDefault
  useEffect(() => {
    const el = viewport.current
    if (!el || !svg) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const step = e.deltaY > 0 ? 0.92 : 1.08
      setZoom((z) => Math.min(4, Math.max(0.4, +(z * step).toFixed(3))))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [svg])

  const reset = () => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

  return (
    <div className="diagram-shell">
      <div className="diagram-shell__hint">
        <span>Level 0 → systems → components · {title}</span>
        {svg ? (
          <span className="zoom-controls">
            <button
              type="button"
              className="ctrl-btn"
              onClick={() => setZoom((z) => Math.max(0.4, +(z - 0.15).toFixed(2)))}
              aria-label="Zoom out"
            >
              −
            </button>
            <button
              type="button"
              className="ctrl-btn"
              onClick={() => setZoom((z) => Math.min(4, +(z + 0.15).toFixed(2)))}
              aria-label="Zoom in"
            >
              +
            </button>
            <button type="button" className="ctrl-btn" onClick={reset}>
              Fit
            </button>
            <span className="zoom-label">{Math.round(zoom * 100)}%</span>
          </span>
        ) : null}
      </div>

      {svg ? (
        <div
          ref={viewport}
          className="diagram-viewport"
          onPointerDown={(e) => {
            drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y }
          }}
          onPointerMove={(e) => {
            const d = drag.current
            if (!d) return
            setPan({ x: d.px + (e.clientX - d.x), y: d.py + (e.clientY - d.y) })
          }}
          onPointerUp={() => {
            drag.current = null
          }}
          onPointerLeave={() => {
            drag.current = null
          }}
        >
          <div
            className="diagram-canvas"
            style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        </div>
      ) : failed ? (
        <TreeFallback nodes={nodes} title={title} />
      ) : (
        <div className="diagram-loading">Rendering diagram…</div>
      )}
    </div>
  )
}

/** Dependency-free version of the same picture: the BOM nodes grouped by level. */
function TreeFallback({ nodes, title }: { nodes: BomNode[]; title: string }) {
  const byLevel = new Map<number, BomNode[]>()
  for (const n of nodes) {
    const list = byLevel.get(n.level) ?? []
    list.push(n)
    byLevel.set(n.level, list)
  }
  const levels = [...byLevel.entries()].sort((a, b) => a[0] - b[0])

  return (
    <div style={{ padding: '16px 14px 20px' }}>
      <div className="map-group__label">Level 0 · {title}</div>
      {levels.map(([level, list]) => (
        <div key={level} style={{ marginBottom: 14 }}>
          <div className="map-group__label">
            {level === 1 ? 'Level 1 · systems' : level === 2 ? 'Level 2 · components' : `Level ${level}`}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {list.map((n) => (
              <span
                key={n.id}
                className={`chip${n.priority === 'high' ? ' chip--high' : ''}${
                  n.bottleneck ? ' chip--gold' : ''
                }`}
              >
                {n.name}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
