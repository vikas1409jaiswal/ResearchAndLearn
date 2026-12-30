import { useMemo, useState, useSyncExternalStore } from 'react'
import { Prose } from './components/Prose'
import { CHANGED, recordAnswer } from './progress'

export interface Q {
  /** With `lesson`, answers also count for that lesson and come back for revision */
  id?: string
  lesson?: string
  topic: string
  q: string
  o: string[]
  a: number
  why: string
}
type Store = Record<string, number[]>
const keyOf = (course: string) => `rlab.${course}.progress.v1`
const subscribe = (cb: () => void) => {
  window.addEventListener(CHANGED, cb)
  window.addEventListener('storage', cb)
  return () => {
    window.removeEventListener(CHANGED, cb)
    window.removeEventListener('storage', cb)
  }
}

/** The stored scores; empty when they are broken. */
function scores(text: string | null): Store {
  try {
    const stored: unknown = JSON.parse(text ?? '{}')
    if (typeof stored !== 'object' || stored === null || Array.isArray(stored)) return {}
    return Object.fromEntries(Object.entries(stored).filter(([, list]) => Array.isArray(list))) as Store
  } catch {
    return {}
  }
}

/** Store one attempt (0-100) for a topic of a course. */
export function record(course: string, topic: string, score: number) {
  const k = keyOf(course),
    s = scores(localStorage.getItem(k))
  s[topic] = [...(s[topic] ?? []), Math.round(score)].slice(-30)
  localStorage.setItem(k, JSON.stringify(s))
  window.dispatchEvent(new Event(CHANGED))
}
export const mastery = (a?: number[]) =>
  a?.length ? Math.round(a.slice(-5).reduce((x, y) => x + y, 0) / Math.min(5, a.length)) : null
export function useProgress(course: string): Store {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(keyOf(course)) ?? '{}')
  return useMemo(() => scores(raw), [raw])
}
const shuffle = <T,>(a: T[]) =>
  a
    .map((x) => [Math.random(), x] as const)
    .sort((p, q) => p[0] - q[0])
    .map(([, x]) => x)

/** Multiple-choice quiz over a tagged question bank; math allowed ($…$). */
export function Quiz({ course, bank, n = 8 }: { course: string; bank: Q[]; n?: number }) {
  const make = () =>
    shuffle(bank)
      .slice(0, n)
      .map((q) => {
        const idx = shuffle(q.o.map((_, k) => k))
        return { ...q, o: idx.map((k) => q.o[k]), a: idx.indexOf(q.a) }
      })
  const [deck, setDeck] = useState(make)
  const [i, setI] = useState(0)
  const [ans, setAns] = useState<number | null>(null)
  const [ok, setOk] = useState(0)
  const q = deck[i]
  if (!q)
    return (
      <div className="callout">
        <b className="h">Quiz finished</b>
        <p>
          Score:{' '}
          <b>
            {ok} / {deck.length}
          </b>
        </p>
        <button
          className="pillbtn"
          onClick={() => {
            setDeck(make())
            setI(0)
            setAns(null)
            setOk(0)
          }}
        >
          New quiz
        </button>
      </div>
    )
  const pick = (k: number) => {
    if (ans !== null) return
    setAns(k)
    const good = k === q.a
    if (good) setOk(ok + 1)
    record(course, q.topic, good ? 100 : 0)
    if (q.id && q.lesson) recordAnswer(course, { lesson: q.lesson, id: q.id, ok: good, quiz: true })
  }
  return (
    <div className="callout">
      <b className="h">
        Question {i + 1} of {deck.length} · {q.topic}
      </b>
      <Prose html={`<p>${q.q}</p>`} />
      <div className="opts">
        {q.o.map((o, k) => (
          <button
            key={k}
            disabled={ans !== null}
            className={ans === null ? '' : k === q.a ? 'right' : k === ans ? 'wrong' : ''}
            onClick={() => pick(k)}
          >
            <Prose html={o} />
          </button>
        ))}
      </div>
      {ans !== null && (
        <>
          <Prose html={`<p>${ans === q.a ? '✅ Correct.' : '❌ Not quite.'} ${q.why}</p>`} />
          <button
            className="pillbtn"
            onClick={() => {
              setI(i + 1)
              setAns(null)
            }}
          >
            {i + 1 === deck.length ? 'Finish' : 'Next →'}
          </button>
        </>
      )}
    </div>
  )
}

/** Mastery bars per topic from quiz/challenge results. */
export function ProgressPanel({
  course,
  topics,
}: {
  course: string
  topics: { id: string; name: string; lesson?: string }[]
}) {
  const s = useProgress(course)
  return (
    <div>
      <div className="bars">
        {topics.map((t) => {
          const m = mastery(s[t.id])
          return (
            <div className="bar" key={t.id}>
              <div>{t.lesson ? <a href={`#/${t.lesson}`}>{t.name}</a> : t.name}</div>
              <div className="meter">
                <i
                  style={{
                    width: (m ?? 0) + '%',
                    background:
                      m === null ? 'transparent' : m >= 85 ? '#2e9560' : m >= 60 ? '#d9a21e' : '#d1453b',
                  }}
                />
              </div>
              <div>
                {m === null ? '—' : m + '%'}
                <small>{m === null ? 'not tried' : `${s[t.id].length}×`}</small>
              </div>
            </div>
          )
        })}
      </div>
      <p>
        <button
          className="pillbtn"
          onClick={() => {
            if (confirm('Clear saved scores for this course?')) {
              localStorage.removeItem(keyOf(course))
              window.dispatchEvent(new Event(CHANGED))
            }
          }}
        >
          Reset progress
        </button>
      </p>
    </div>
  )
}
