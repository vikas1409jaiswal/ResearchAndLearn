/** One thing that search can find: a course, or a lesson of a course. */
export interface Entry {
  /** Folder of the course */
  course: string
  courseTitle: string
  /** The page; absent for the course itself */
  id?: string
  number?: number
  title: string
  sub?: string
  /** Section headings and derivation titles */
  headings: string[]
  /** Names of quantities: slider names and the terms of the "definitions" part */
  quantities: string[]
  planned?: true
}
