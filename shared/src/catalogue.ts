import data from '../../catalogue.json'

export interface CourseFacts {
  title: string
  subtitle: string
}
const courses: Record<string, CourseFacts> = data.courses

/** Title and subtitle of a course, from `catalogue.json`. */
export function courseFacts(slug: string): CourseFacts {
  const facts = courses[slug]
  if (!facts) throw new Error(`${slug} is not in catalogue.json`)
  return facts
}

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;' }

/** `html` with `{{title}}` replaced by the title of the course. */
export const fillTitle = (html: string, slug: string): string =>
  html.replaceAll('{{title}}', () => courseFacts(slug).title.replace(/[&<>]/g, (c) => ENTITIES[c]))
