import type { ComponentType } from 'react'
import type { Question } from './practice/types.ts'

export interface Page {
  /** Permanent name of the page: its address, files and quiz link. Not its number. */
  id: string
  title: string
  sub?: string
  /** `1`: the lesson meets the lesson standard. `'exempt'`: it need not (reference, practice, progress). */
  standard?: 1 | 'exempt'
}
export interface Group {
  name: string
  pages: Page[]
}
export interface CourseConfig {
  /** Folder of the course and its key in `catalogue.json` */
  slug: string
  groups: Group[]
  /** id -> lab component (pages without one show only their text) */
  labs: Record<string, ComponentType>
  /** import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }): each text loads when asked for */
  content: Record<string, () => Promise<string>>
  /** Questions for practice, tests and revision; a course without them has only its quiz */
  practice?: Question[]
}
/** Pages that are not lessons. */
const OTHER_PAGES = ['home', 'progress', 'test', 'revision', 'formulas']
/** Page id -> its number, the position in the course. The overview, quiz and progress pages have none. */
export function lessonNumbers(groups: Group[]): Map<string, number> {
  const lessons = groups
    .flatMap((g) => g.pages)
    .filter(({ id, title }) => !OTHER_PAGES.includes(id) && title.toLowerCase() !== 'concept quiz')
  return new Map(lessons.map(({ id }, i) => [id, i + 1]))
}
/** Title of a page with its number, if it has one: "7 · Fins". */
export const numberedTitle = ({ id, title }: Page, numbers: Map<string, number>): string =>
  numbers.has(id) ? `${numbers.get(id)} · ${title}` : title

export const pagePath = (id: string): string => (id === 'home' ? '/' : `/${id}`)
