import { useState } from 'react'
import { recordAnswer } from '../progress'
import { draw, mark, scrambled, shuffled } from './marking'
import { Explanation, QuestionCard, UNREADABLE } from './QuestionCard'
import type { Question, Response, Values } from './types'

function deal(question: Question): { values: Values; order: number[] } {
  if (question.kind === 'numeric') return { values: draw(question), order: [] }
  if (question.kind === 'order') return { values: {}, order: scrambled(question.steps.length) }
  return { values: {}, order: shuffled(question.o.length) }
}

/** One question to answer on the spot. The first marked answer of each draw is recorded. */
export function Ask({ course, question }: { course: string; question: Question }) {
  const [dealt, setDealt] = useState(() => deal(question))
  const [response, setResponse] = useState<Response>()
  const [done, setDone] = useState(false)
  const [message, setMessage] = useState('')

  const finish = (ok: boolean) => {
    recordAnswer(course, { lesson: question.lesson, id: question.id, ok })
    setDone(true)
    setMessage('')
  }
  const check = () => {
    // Steps left as they are shown are an answer too
    const given = response ?? (question.kind === 'order' ? dealt.order : undefined)
    if (!given?.length)
      return setMessage(question.kind === 'numeric' ? UNREADABLE.number : 'Choose an answer first.')
    const verdict = mark(question, given, dealt.values)
    if ('problem' in verdict) return setMessage(UNREADABLE[verdict.problem])
    setResponse(given)
    finish(verdict.correct)
  }
  const again = () => {
    setDealt(deal(question))
    setResponse(undefined)
    setDone(false)
    setMessage('')
  }

  return (
    <form
      className="question"
      data-question={question.id}
      onSubmit={(e) => {
        e.preventDefault()
        if (!done) check()
      }}
    >
      <QuestionCard
        question={question}
        {...dealt}
        response={response}
        onResponse={setResponse}
        locked={done}
      />
      <p className="actions">
        {!done && (
          <>
            <button type="submit" className="pillbtn">
              Check
            </button>
            <button
              type="button"
              className="pillbtn"
              onClick={() => {
                setResponse(undefined)
                finish(false)
              }}
            >
              Show solution
            </button>
          </>
        )}
        <button type="button" className="pillbtn" onClick={again}>
          {question.kind === 'numeric' ? 'New numbers' : 'Try again'}
        </button>
      </p>
      <p className="bad" role="status">
        {message}
      </p>
      {done && <Explanation question={question} values={dealt.values} response={response} />}
    </form>
  )
}
