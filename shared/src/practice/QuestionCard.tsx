import { useId } from 'react'
import { Prose } from '../components/Prose'
import { mark, type Verdict } from './marking'
import type { Question, Response, Values } from './types'
import type { Unreadable } from './units'

export const UNREADABLE: Record<Unreadable, string> = {
  number: 'Type a number first, with a decimal point and no commas, then its unit.',
  'unit-missing': 'Add a unit after the number.',
  'unit-unknown': 'That unit was not recognised. Write it like kW, m·K/W or W/m^2K.',
  dimension: 'That unit measures a different kind of quantity.',
}

/** A number as a student would write it: four significant figures. */
export const written = (x: number) => String(Number(x.toPrecision(4)))

const html = (text: string) => `<p>${text}</p>`

/** The question and the fields that take its answer. */
export function QuestionCard({
  question,
  values,
  order,
  response,
  onResponse,
  locked = false,
}: {
  question: Question
  values: Values
  /** The order in which options or steps are shown */
  order: number[]
  response: Response | undefined
  onResponse: (response: Response) => void
  locked?: boolean
}) {
  const name = useId()
  if (question.kind === 'numeric')
    return (
      <>
        <Prose html={html(question.text(values))} />
        <label className="answerbox">
          Your answer{question.unit ? ' (number and unit)' : ' (a number, no unit)'}
          <input
            type="text"
            autoComplete="off"
            maxLength={100}
            value={typeof response === 'string' ? response : ''}
            readOnly={locked}
            onChange={(e) => onResponse(e.target.value)}
          />
        </label>
      </>
    )
  const given = Array.isArray(response) ? response : []
  if (question.kind === 'order') {
    const steps = given.length ? given : order
    const move = (from: number, by: number) => {
      const next = [...steps]
      ;[next[from], next[from + by]] = [next[from + by], next[from]]
      onResponse(next)
    }
    return (
      <>
        <Prose html={html(question.q)} />
        <ol className="ordering">
          {steps.map((step, i) => (
            <li key={step}>
              <Prose html={question.steps[step]} />
              <span>
                <button type="button" disabled={locked || i === 0} onClick={() => move(i, -1)}>
                  <span aria-hidden="true">↑</span>
                  <span className="sr">Move step {i + 1} up</span>
                </button>
                <button type="button" disabled={locked || i === steps.length - 1} onClick={() => move(i, 1)}>
                  <span aria-hidden="true">↓</span>
                  <span className="sr">Move step {i + 1} down</span>
                </button>
              </span>
            </li>
          ))}
        </ol>
      </>
    )
  }
  const multi = question.kind === 'multi'
  return (
    <fieldset className="choices">
      <legend>
        <Prose html={html(question.q)} />
        {multi && <small>Choose every right answer.</small>}
      </legend>
      {order.map((option) => (
        <label key={option}>
          <input
            type={multi ? 'checkbox' : 'radio'}
            name={name}
            disabled={locked}
            checked={given.includes(option)}
            onChange={(e) =>
              onResponse(
                !multi ? [option] : e.target.checked ? [...given, option] : given.filter((i) => i !== option),
              )
            }
          />
          <Prose html={question.o[option]} />
        </label>
      ))}
    </fieldset>
  )
}

/** Whether the answer was right, what the right one is and why. */
export function Explanation({
  question,
  values,
  response,
}: {
  question: Question
  values: Values
  response: Response | undefined
}) {
  const verdict: Verdict | null = response?.length ? mark(question, response, values) : null
  const right = verdict && 'correct' in verdict && verdict.correct
  return (
    <div className="explanation">
      <p className={right ? 'good' : 'bad'}>
        <b>{right ? '✅ Correct.' : verdict ? '❌ Not right.' : 'Not answered.'}</b>
        {verdict && 'hint' in verdict && verdict.hint && <> {verdict.hint}</>}
        {verdict && 'problem' in verdict && <> {UNREADABLE[verdict.problem]}</>}
      </p>
      {question.kind === 'numeric' ? (
        <>
          <p>
            Answer:{' '}
            <b>
              {written(question.answer(values))} {question.unit}
            </b>
          </p>
          {question.solution(values).map((step) => (
            <Prose key={step} html={html(step)} />
          ))}
        </>
      ) : (
        <>
          {question.kind === 'order' ? (
            <>
              <p>The right order:</p>
              <ol>
                {question.steps.map((step) => (
                  <li key={step}>
                    <Prose html={step} />
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <>
              <p>Right answer:</p>
              <ul>
                {question.a.map((i) => (
                  <li key={i}>
                    <Prose html={question.o[i]} />
                  </li>
                ))}
              </ul>
            </>
          )}
          <Prose html={html(question.why)} />
        </>
      )}
    </div>
  )
}
