import { useState } from 'react'
import { dueQuestions, practiceKey, readPractice } from '../progress'
import { Ask } from './Ask'
import type { Question } from './types'
import { useStored } from './useStored'

/** The questions that are due again, one at a time, the longest waiting first. */
export function Revision({ course, questions }: { course: string; questions: Question[] }) {
  const practice = useStored(practiceKey(course), () => readPractice(course))
  const ids = questions.map((q) => q.id)
  const { due, next } = dueQuestions(practice, ids)
  // The question stays on the page after it is answered, until the student moves on
  const [current, setCurrent] = useState(due[0])
  const [turn, setTurn] = useState(0)
  const question = questions.find((q) => q.id === current)
  const move = () => {
    setCurrent(dueQuestions(readPractice(course), ids).due[0])
    setTurn(turn + 1)
  }
  return (
    <div>
      <p role="status">
        {due.length
          ? `${due.length} ${due.length === 1 ? 'question is' : 'questions are'} due.`
          : next === undefined
            ? 'Nothing to revise yet. Questions you answer wrong come back here a day later.'
            : `Nothing is due. The next question comes back on ${new Date(next).toLocaleDateString()}.`}
      </p>
      {question && <Ask key={`${question.id}-${turn}`} course={course} question={question} />}
      {(question || due.length > 0) && (
        <button type="button" className="pillbtn" onClick={move}>
          Next due question →
        </button>
      )}
    </div>
  )
}
