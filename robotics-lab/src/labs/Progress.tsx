import { LessonLink } from '@shared/components/LessonLink'
import { mastery, resetProgress, TOPICS, useProgress } from '../lib/progress'

const level = (m: number) => (m >= 85 ? 'Strong' : m >= 60 ? 'Getting there' : 'Needs work')

export default function Progress() {
  const store = useProgress()
  const rows = TOPICS.map((t) => ({ ...t, scores: store[t.id] ?? [], m: mastery(store[t.id]) }))
  const tried = rows.filter((r) => r.m !== null)
  const overall = tried.length ? Math.round(tried.reduce((a, r) => a + (r.m ?? 0), 0) / tried.length) : null
  const weak = [...tried].sort((a, b) => (a.m ?? 0) - (b.m ?? 0))[0]
  const untried = rows.filter((r) => r.m === null)
  return (
    <div>
      <div className="callout own">
        <b className="h">Your robotics understanding</b>
        {overall === null ? (
          'No attempts yet — try a challenge or the quiz. Scores are stored only in this browser.'
        ) : (
          <>
            Overall mastery <b>{overall}%</b> across {tried.length} of {rows.length} topics (mean of your last
            5 attempts per topic).
          </>
        )}
      </div>
      <div className="bars">
        {rows.map((r) => (
          <div className="bar" key={r.id}>
            <div>
              <a href={`#/${r.lesson}`}>{r.name}</a>
              <small>{r.blurb}</small>
            </div>
            <div className="meter">
              <i
                style={{
                  width: (r.m ?? 0) + '%',
                  background:
                    r.m === null ? 'transparent' : r.m >= 85 ? '#2e9560' : r.m >= 60 ? '#d9a21e' : '#d1453b',
                }}
              />
            </div>
            <div>
              {r.m === null ? '—' : r.m + '%'}
              <small>{r.m === null ? 'not tried' : `${level(r.m)} · ${r.scores.length}×`}</small>
            </div>
          </div>
        ))}
      </div>
      <h3>Recommended next</h3>
      <ul>
        {weak && (weak.m ?? 100) < 85 && (
          <li>
            Weakest topic: <b>{weak.name}</b> ({weak.m}%) — re-read <LessonLink id={weak.lesson} />, then
            retry a challenge.
          </li>
        )}
        {untried.slice(0, 3).map((r) => (
          <li key={r.id}>
            Not tried yet: <b>{r.name}</b> — <LessonLink id={r.lesson} />.
          </li>
        ))}
        {overall !== null && overall >= 85 && untried.length === 0 && (
          <li>
            Everything is strong — try the harder DH Detective rounds and inverse kinematics without hints.
          </li>
        )}
      </ul>
      <p>
        <button
          className="pillbtn"
          onClick={() => {
            if (confirm('Clear all saved scores in this browser?')) resetProgress()
          }}
        >
          Reset progress
        </button>
      </p>
    </div>
  )
}
