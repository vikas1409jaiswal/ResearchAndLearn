import { createContext, useContext } from 'react'
import { lessonNumbers, type Group } from '../course'

/** The groups of the course on screen. */
export const GroupsContext = createContext<Group[]>([])

/** Link to a page of this course by its id. It shows the current number: "lesson 7". */
export function LessonLink({ id }: { id: string }) {
  const number = lessonNumbers(useContext(GroupsContext)).get(id)
  return <a href={`#/${id}`}>lesson {number ?? '?'}</a>
}
