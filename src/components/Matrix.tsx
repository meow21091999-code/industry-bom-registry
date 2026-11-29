import type { MatrixCell } from '../types'

const CELL_CLASS: Record<MatrixCell, string> = {
  D: 'cell-d',
  I: 'cell-i',
  S: 'cell-s',
  C: 'cell-c',
  '-': 'cell-x',
}

export default function Matrix({
  matrix,
}: {
  matrix: { columns: { id: string; short: string; name?: string }[]; rows: { company: string; ticker?: string; cells: Record<string, MatrixCell> }[] }
}) {
  if (!matrix?.columns?.length) return null
  return (
    <div className="table-wrap">
      <div className="table-scroll">
        <table className="data">
          <thead>
            <tr>
              <th>Company</th>
              {matrix.columns.map((c) => (
                <th key={c.id} className="c" title={c.name ?? c.short}>
                  {c.short}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.rows.map((r) => (
              <tr key={r.company}>
                <td>
                  {r.company}
                  {r.ticker ? (
                    <>
                      {' '}
                      <small>{r.ticker}</small>
                    </>
                  ) : null}
                </td>
                {matrix.columns.map((c) => {
                  const cell = (r.cells[c.id] ?? '-') as MatrixCell
                  return (
                    <td key={c.id} className={`c ${CELL_CLASS[cell] ?? 'cell-x'}`}>
                      {cell === '-' ? '—' : cell}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
