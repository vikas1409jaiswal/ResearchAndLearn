import { lessonNumbers, type Group } from './course.ts'
import type { Ref } from './site.ts'

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;' }

/** `text` as HTML shows it. */
export const escapeHtml = (text: string): string => text.replace(/[&<>]/g, (c) => ENTITIES[c])

/** The groups of a course with a numbered link to each page, without the overview. */
function roadmap(groups: Group[]): string {
  const numbers = lessonNumbers(groups)
  return groups
    .map(({ name, pages }) => ({ name, pages: pages.filter((p) => p.id !== 'home') }))
    .filter(({ pages }) => pages.length)
    .map(({ name, pages }) => {
      const items = pages.map(({ id, title, sub }) => {
        const number = numbers.get(id)
        const place = number ? ` value="${number}"` : ' class="plain"'
        return `<li${place}><a href="#/${id}">${escapeHtml(title)}</a>${sub ? ` — ${escapeHtml(sub)}` : ''}</li>`
      })
      return `<h3>${escapeHtml(name)}</h3>\n<ol class="roadmap">${items.join('')}</ol>`
    })
    .join('\n')
}

/**
 * Lesson text with its placeholders filled in: `{{roadmap}}`, and `{{lesson:07}}` or `{{Lesson:07}}` for a link
 * to the page with that id, which shows its current number. A page of another course is named with its
 * folder, `{{lesson:heat-transfer/07}}`; `other` finds it by `course/id`.
 */
export function fillLessons(
  html: string,
  groups: Group[],
  other: (key: string) => Ref | undefined = () => undefined,
): string {
  const numbers = lessonNumbers(groups)
  return html
    .replaceAll('{{roadmap}}', () => roadmap(groups))
    .replace(
      /\{\{(lesson):(?:([\w-]+)\/)?([\w-]+)\}\}/gi,
      (_, word: string, course: string | undefined, id: string) => {
        if (!course) return `<a href="#/${id}">${word} ${numbers.get(id) ?? '?'}</a>`
        const ref = other(`${course}/${id}`)
        const of = ref ? ` of ${escapeHtml(ref.courseTitle)}` : ''
        return `<a href="../${course}/#/${id}">${word} ${ref?.number ?? '?'}${of}</a>`
      },
    )
}
