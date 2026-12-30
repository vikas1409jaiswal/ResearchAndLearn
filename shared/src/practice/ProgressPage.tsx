import { Link } from 'react-router-dom'
import { lessonNumbers, numberedTitle, pagePath, type Group } from '../course'
import { lessonMastery, practiceKey, readPractice } from '../progress'
import { readVisit } from '../visits'
import type { Question } from './types'
import { useStored } from './useStored'

/** What was read, operated, solved and mastered in each lesson of a course. */
export function ProgressPage({
  course,
  questions,
  groups,
}: {
  course: string
  questions: Question[]
  groups: Group[]
}) {
  const practice = useStored(practiceKey(course), () => readPractice(course))
  const opened = readVisit(course)?.opened ?? []
  const numbers = lessonNumbers(groups)
  return (
    <div className="scroll">
      <table className="progresstable">
        <thead>
          <tr>
            <th>Lesson</th>
            <th>Read</th>
            <th>Lab used</th>
            <th>Problems solved</th>
            <th>Mastery</th>
          </tr>
        </thead>
        <tbody>
          {groups
            .flatMap((g) => g.pages)
            .filter((p) => numbers.has(p.id))
            .map((p) => {
              const problems = questions.filter((q) => q.kind === 'numeric' && q.lesson === p.id)
              const solved = problems.filter((q) => practice.solved.includes(q.id)).length
              const mastery = lessonMastery(practice, p.id)
              return (
                <tr key={p.id}>
                  <td>
                    <Link to={pagePath(p.id)}>{numberedTitle(p, numbers)}</Link>
                  </td>
                  <td>{opened.includes(p.id) ? 'Yes' : '—'}</td>
                  <td>{practice.labs.includes(p.id) ? 'Yes' : '—'}</td>
                  <td>{problems.length ? `${solved} of ${problems.length}` : '—'}</td>
                  <td>{mastery === null ? '—' : `${mastery}%`}</td>
                </tr>
              )
            })}
        </tbody>
      </table>
    </div>
  )
}
