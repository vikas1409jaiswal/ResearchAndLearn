// The shapes of what the build reads from the courses (tools/site-index.mts).

/** A lesson, as a link from somewhere else shows it. */
export interface Ref {
  course: string
  courseTitle: string
  id: string
  title: string
  number?: number
}
export interface LessonLinks {
  /** `course/id` -> the lessons of other courses that some text links */
  pages: Record<string, Ref>
  /** `course/id` -> the lessons its "goals" part links */
  needs: Record<string, Ref[]>
  /** `course/id` -> the lessons whose "goals" part links it */
  used: Record<string, Ref[]>
}
export interface CourseCard {
  slug: string
  title: string
  subtitle: string
  home: string
  needs: string[]
  live: boolean
  /** Pages without the overview, quiz and progress pages */
  lessons: number
  /** Lessons with a 3D lab */
  labs3d: number
  /** Every page but the overview; a lesson has a number */
  pages: { id: string; title: string; number?: number }[]
}
export interface HomeData {
  /** Branch -> its courses in study order */
  orders: Record<string, string[]>
  courses: CourseCard[]
}
