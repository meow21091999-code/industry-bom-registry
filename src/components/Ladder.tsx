import type { LadderRung } from '../types'
import { bold } from '../lib/text'

/** Linear read of the same chain the BOM tree shows hierarchically:
 *  raw material at the bottom of the stack, EPC / aftermarket at the top. */
export default function Ladder({ rungs }: { rungs: LadderRung[] }) {
  if (!rungs?.length) return null
  return (
    <div className="ladder">
      {rungs.map((r, i) => (
        <div className={`rung rung--${Math.min(i + 1, 4)}`} key={r.tier}>
          <div className="rung__label">{r.tier}</div>
          <div className="rung__body">
            {bold(r.body)}
            {r.suppliers ? <span className="mini">{r.suppliers}</span> : null}
          </div>
        </div>
      ))}
    </div>
  )
}
