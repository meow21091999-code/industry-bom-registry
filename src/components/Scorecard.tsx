import { CATEGORIES, RISK, WEIGHTS } from '../data'
import type { Industry } from '../types'

/** Nine categories, 1 (very unattractive) → 5 (highly attractive).
 *  Missing evidence is shown as UNAVAILABLE rather than guessed. */
export default function Scorecard({ industry }: { industry: Industry }) {
  const groups = [
    { id: 'structural', title: 'Structural attractiveness', cats: CATEGORIES.filter((c) => c.lens === 'structural') },
    { id: 'current', title: 'Current opportunity', cats: CATEGORIES.filter((c) => c.lens === 'current') },
  ]

  const total = (cats: typeof CATEGORIES) => {
    let acc = 0
    let w = 0
    for (const c of cats) {
      const v = industry.scores[c.id]
      if (typeof v === 'number') {
        acc += v * c.weight
        w += c.weight
      }
    }
    return w ? (acc / w) * 20 : null
  }

  const riskScore = industry.scores[RISK.id]

  return (
    <div className="scorecard">
      {groups.map((g) => {
        const t = total(g.cats)
        return (
          <div className={`scorecard__group scorecard__group--${g.id}`} key={g.id}>
            <div className="scorecard__h">
              <b>{g.title}</b>
              <span className="sc-total">{t === null ? 'UNAVAILABLE' : `${t.toFixed(1)} / 100`}</span>
            </div>
            {g.cats.map((c) => {
              const v = industry.scores[c.id]
              return (
                <div className="sc-row" key={c.id}>
                  <div>
                    <div className="sc-name">
                      {c.id}
                      <span className="sc-wt">{Math.round(c.weight * 100)}%</span>
                    </div>
                    <div className="sc-basis">
                      {industry.scoreBasis?.[c.id] ?? 'No basis recorded for this category yet.'}
                    </div>
                  </div>
                  <span className={`sc-val${v ? ` sc-val--${v}` : ' sc-val--null'}`}>
                    {typeof v === 'number' ? v : '—'}
                  </span>
                </div>
              )
            })}
          </div>
        )
      })}

      <div className="scorecard__group scorecard__group--risk">
        <div className="scorecard__h">
          <b>{RISK.name}</b>
          <span className="sc-total">{typeof riskScore === 'number' ? `${riskScore} / 5` : 'UNAVAILABLE'}</span>
        </div>
        <div className="sc-row">
          <div>
            <div className="sc-name">
              risk
              <span className="sc-wt">multiplier</span>
            </div>
            <div className="sc-basis">
              {industry.scoreBasis?.[RISK.id] ??
                'Resilience is scored on the same 1–5 scale, where 5 is the least risk. It multiplies the structural score.'}
            </div>
          </div>
          <span className={`sc-val${riskScore ? ` sc-val--${riskScore}` : ' sc-val--null'}`}>
            {typeof riskScore === 'number' ? riskScore : '—'}
          </span>
        </div>
      </div>

      <div className="scorecard__foot">
        Scale 1 very unattractive → 5 highly attractive · weights from weights.json (structural{' '}
        {Math.round(WEIGHTS.overall.structural * 100)}% / current {Math.round(WEIGHTS.overall.current * 100)}%) ·
        scored as of {industry.scoreAsOf ?? industry.analysis_date}
      </div>
    </div>
  )
}
