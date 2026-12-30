import { Ask } from './Ask'
import type { Question } from './types'

/** The numeric problems of one lesson, at the end of its page. */
export function PracticeBlock({ course, questions }: { course: string; questions: Question[] }) {
  if (!questions.length) return null
  return (
    <section className="practice" data-part="numbers">
      <h2>Practice with new numbers</h2>
      {questions.map((q) => (
        <Ask key={q.id} course={course} question={q} />
      ))}
    </section>
  )
}
