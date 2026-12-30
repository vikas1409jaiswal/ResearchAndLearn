import { useCallback, useEffect, useState } from 'react'
import { lessonNumbers, numberedTitle, type Group } from '../course'
import { dropTest, readTest, recordAnswer, saveTest, testKey, type TestRun } from '../progress'
import { mark, score, unanswered } from './marking'
import { Explanation, QuestionCard, UNREADABLE, written } from './QuestionCard'
import { makeTest, testQuestions, testScore, timeLeft } from './test'
import type { Question, Response } from './types'
import { useStored } from './useStored'

interface Props {
  course: string
  questions: Question[]
  groups: Group[]
}

function Setup({ course, questions, groups }: Props) {
  const numbers = lessonNumbers(groups)
  const lessons = groups.flatMap((g) => g.pages).filter((p) => questions.some((q) => q.lesson === p.id))
  const [chosen, setChosen] = useState(() => lessons.map((p) => p.id))
  const [count, setCount] = useState(10)
  const [minutes, setMinutes] = useState(20)
  const available = questions.filter((q) => chosen.includes(q.lesson)).length
  const whole = (n: number, most: number) => Number.isInteger(n) && n >= 1 && n <= most
  const ready = available > 0 && whole(count, 100) && whole(minutes, 300)
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (ready) saveTest(course, makeTest(questions, { lessons: chosen, count, minutes }))
      }}
    >
      <fieldset className="choices">
        <legend>Lessons</legend>
        <p className="actions">
          <button type="button" className="pillbtn" onClick={() => setChosen(lessons.map((p) => p.id))}>
            All
          </button>
          <button type="button" className="pillbtn" onClick={() => setChosen([])}>
            None
          </button>
        </p>
        {lessons.map((p) => (
          <label key={p.id}>
            <input
              type="checkbox"
              checked={chosen.includes(p.id)}
              onChange={(e) =>
                setChosen(e.target.checked ? [...chosen, p.id] : chosen.filter((id) => id !== p.id))
              }
            />
            {numberedTitle(p, numbers)}
          </label>
        ))}
      </fieldset>
      <p className="actions">
        <label>
          Questions{' '}
          <input type="number" min={1} max={100} value={count} onChange={(e) => setCount(+e.target.value)} />
        </label>
        <label>
          Minutes{' '}
          <input
            type="number"
            min={1}
            max={300}
            value={minutes}
            onChange={(e) => setMinutes(+e.target.value)}
          />
        </label>
        <button type="submit" className="pillbtn" disabled={!ready}>
          Start test
        </button>
      </p>
      <p>
        {available} questions in the chosen lessons. Marking as in GATE: a wrong single choice loses a third
        of its marks, other wrong answers lose nothing, and there are no part marks. The clock keeps running
        if you leave the page.
      </p>
    </form>
  )
}

/** Why a typed answer cannot be marked as it stands, or nothing. */
function unreadable(question: Question, response: Response | undefined, values = {}): string {
  if (question.kind !== 'numeric' || unanswered(response)) return ''
  const verdict = mark(question, response!, values)
  return 'problem' in verdict ? UNREADABLE[verdict.problem] : ''
}

const clock = (ms: number) => {
  const seconds = Math.ceil(ms / 1000)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

/** The time left, and the end of the test when there is none. */
function Clock({ run, onEnd }: { run: TestRun; onEnd: () => void }) {
  const [left, setLeft] = useState(() => timeLeft(run))
  useEffect(() => {
    const tick = () => {
      setLeft(timeLeft(run))
      if (!timeLeft(run)) onEnd()
    }
    tick()
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [run, onEnd])
  return <b>{clock(left)}</b>
}

function Running({ course, questions, run }: Props & { run: TestRun }) {
  const submit = useCallback(() => {
    // Read again: the last keystroke may not have reached `run` yet
    const last = readTest(course)
    if (!last || last.submitted) return
    for (const { question, item } of testQuestions(last, questions)) {
      if (unanswered(item.response)) continue
      const verdict = mark(question, item.response!, item.values)
      const ok = 'correct' in verdict && verdict.correct
      recordAnswer(course, { lesson: question.lesson, id: question.id, ok })
    }
    saveTest(course, { ...last, submitted: Date.now() })
  }, [course, questions])
  const answer = (id: string, response: Response) =>
    saveTest(course, {
      ...run,
      items: run.items.map((item) => (item.id === id ? { ...item, response } : item)),
    })
  const all = testQuestions(run, questions)
  return (
    <div>
      <p className="clock">
        Time left: <Clock run={run} onEnd={submit} /> ·{' '}
        {all.filter(({ item }) => !unanswered(item.response)).length} of {all.length} answered
      </p>
      {all.map(({ question, item }, i) => (
        <div className="question" key={item.id} data-question={item.id}>
          <b>
            Question {i + 1} · {question.marks} {question.marks === 1 ? 'mark' : 'marks'}
          </b>
          <QuestionCard
            question={question}
            values={item.values ?? {}}
            order={item.order ?? []}
            response={item.response}
            onResponse={(response) => answer(item.id, response)}
          />
          <p className="bad" role="status">
            {unreadable(question, item.response, item.values)}
          </p>
          {question.kind === 'order' && unanswered(item.response) && (
            <button type="button" className="pillbtn" onClick={() => answer(item.id, item.order ?? [])}>
              Keep this order
            </button>
          )}
          {question.kind !== 'order' && !unanswered(item.response) && (
            <button type="button" className="pillbtn" onClick={() => answer(item.id, '')}>
              Clear answer
            </button>
          )}
        </div>
      ))}
      <p className="actions">
        <button type="button" className="pillbtn" onClick={() => confirm('Submit the test now?') && submit()}>
          Submit test
        </button>
        <button
          type="button"
          className="pillbtn"
          onClick={() => confirm('Abandon this test? Its answers are thrown away.') && dropTest(course)}
        >
          Abandon
        </button>
      </p>
    </div>
  )
}

function Review({ course, questions, run }: Props & { run: TestRun }) {
  const { scored, total } = testScore(run, questions)
  return (
    <div>
      <p className="clock" role="status">
        Score: <b>{written(Number(scored.toFixed(2)))}</b> of {total} marks
      </p>
      <button type="button" className="pillbtn" onClick={() => dropTest(course)}>
        New test
      </button>
      {testQuestions(run, questions).map(({ question, item }, i) => (
        <div className="question" key={item.id}>
          <b>
            Question {i + 1} · {written(Number(score(question, item.response, item.values).toFixed(2)))} of{' '}
            {question.marks}
          </b>
          <QuestionCard
            question={question}
            values={item.values ?? {}}
            order={item.order ?? []}
            response={item.response}
            onResponse={() => {}}
            locked
          />
          <Explanation question={question} values={item.values ?? {}} response={item.response} />
        </div>
      ))}
    </div>
  )
}

/** A timed test of the chosen lessons: set up, sit it, review it. One per course at a time. */
export function CourseTest(props: Props) {
  const run = useStored(testKey(props.course), () => readTest(props.course))
  if (!run) return <Setup {...props} />
  return run.submitted ? <Review {...props} run={run} /> : <Running {...props} run={run} />
}
