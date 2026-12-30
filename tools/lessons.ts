// Checks lessons against .claude/spec/LESSON-STANDARD.md and prints how far each course is.
// usage: npm run lessons [-- <course>]
import { pathToFileURL } from 'node:url'
import { lessonNumbers, type Page } from '../shared/src/course.ts'
import { fillLessons } from '../shared/src/courseText.ts'
import { BEFORE_LAB, headingsIn, PARTS } from '../shared/src/lessonParts.ts'
import { courses, list, read } from '../tests/support/courses.ts'
import { groupsIn } from '../tests/support/groups.ts'

export interface Element {
  tag: string
  attrs: Record<string, string>
  children: (Element | string)[]
}

/** Elements that have no closing tag. */
const VOID = new Set(['br', 'hr', 'img', 'input', 'col', 'wbr', 'meta', 'link'])
const TAG = /<(\/?)([a-zA-Z][\w-]*)((?:\s+[\w:-]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?)*)\s*(\/?)>/g

/** Lesson text as a tree of tags. Formulas are kept out of the way: a `<` in one is not a tag. */
export function parse(html: string): { root: Element; errors: string[] } {
  const code = html.replace(/<!--[\s\S]*?-->/g, '').replace(/\$\$[\s\S]*?\$\$|\$[^$]*\$/g, ' formula ')
  const root: Element = { tag: '', attrs: {}, children: [] }
  const open = [root]
  const errors: string[] = []
  let end = 0
  for (const match of code.matchAll(TAG)) {
    const [all, closing, name, attributes, selfClosing] = match
    const top = open[open.length - 1]
    if (match.index > end) top.children.push(code.slice(end, match.index))
    end = match.index + all.length
    const tag = name.toLowerCase()
    if (closing) {
      if (top.tag === tag) open.pop()
      else errors.push(`</${tag}> closes nothing`)
      continue
    }
    const attrs = Object.fromEntries(
      [...attributes.matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)].map(
        ([, key, a, b, c]) => [key, a ?? b ?? c ?? ''],
      ),
    )
    const element: Element = { tag, attrs, children: [] }
    top.children.push(element)
    if (!selfClosing && !VOID.has(tag)) open.push(element)
  }
  open[open.length - 1].children.push(code.slice(end))
  errors.push(...open.slice(1).map((e) => `<${e.tag}> is not closed`))
  return { root, errors }
}

const elements = (e: Element): Element[] => e.children.filter((c) => typeof c !== 'string')
/** `element` and everything inside it that matches. */
const find = (element: Element, matches: (e: Element) => boolean): Element[] => [
  ...(matches(element) ? [element] : []),
  ...elements(element).flatMap((child) => find(child, matches)),
]
const hasClass = (name: string) => (e: Element) => (e.attrs.class ?? '').split(/\s+/).includes(name)
/** The text in an element, with the spaces that are written as entities. */
const textOf = (e: Element | string): string =>
  typeof e === 'string' ? e.replace(/&(nbsp|ensp|emsp|thinsp|#160);/g, ' ') : e.children.map(textOf).join('')

export interface Lesson {
  /** Text before the lab and after it */
  before: string
  after: string
  hasLab: boolean
}

/** What a lesson at the standard lacks, apart from links. */
export function standardProblems({ before, after, hasLab }: Lesson): string[] {
  const sides = [parse(before), parse(after)]
  const found = sides.flatMap((s) => s.errors)
  const all = (matches: (e: Element) => boolean) => sides.flatMap((s) => find(s.root, matches))

  const sections = sides.flatMap(({ root }, side) =>
    find(root, (e) => 'data-part' in e.attrs).map((element) => ({
      part: element.attrs['data-part'],
      element,
      side,
    })),
  )
  const titled = headingsIn(before).concat(headingsIn(after))
  let last = -1
  const seen = new Set<string>()
  for (const { part, side } of sections) {
    const place = (PARTS as readonly string[]).indexOf(part)
    if (place < 0) {
      found.push(`unknown part "${part}"`)
      continue
    }
    if (seen.has(part)) found.push(`part "${part}" appears twice`)
    seen.add(part)
    const wanted = place < BEFORE_LAB ? 0 : 1
    if (side !== wanted) found.push(`part "${part}" must be ${wanted ? 'after' : 'before'} the lab`)
    else if (place < last) found.push(`part "${part}" is out of order`)
    last = Math.max(last, place)
    const heading = titled.find((h) => h.part === part)
    if (!heading) found.push(`part "${part}" must be <section data-part="${part}"> starting with an <h2>`)
    else if (heading.title.includes('$')) found.push(`the heading of "${part}" holds a formula`)
  }
  found.push(...PARTS.filter((p) => !seen.has(p)).map((p) => `missing part "${p}"`))
  if (!hasLab) found.push('missing part "lab"')

  const inPart = (part: string, matches: (e: Element) => boolean) =>
    sections.filter((s) => s.part === part).flatMap((s) => find(s.element, matches))
  const isSteps = (e: Element) => e.tag === 'ol' && hasClass('steps')(e)
  const stepsIn = (e: Element) =>
    find(e, isSteps).flatMap((ol) => elements(ol).filter((li) => li.tag === 'li'))

  if (seen.has('derivation') && !inPart('derivation', isSteps).some((ol) => elements(ol).length))
    found.push('the derivation has no steps')
  for (const block of all((e) => (e.tag === 'details' && hasClass('deriv')(e)) || hasClass('proof')(e)))
    if (!stepsIn(block).length)
      found.push(
        `a derivation without steps: ${textOf(elements(block)[0] ?? block)
          .trim()
          .slice(0, 60)}`,
      )
  for (const li of all(isSteps).flatMap((ol) => elements(ol))) {
    const why = elements(li).filter(hasClass('why'))
    const algebra = li.children.filter((c) => !why.includes(c as Element) && textOf(c).trim())
    if (!why.some((w) => textOf(w).trim()) || !algebra.length)
      found.push(
        `a step without ${algebra.length ? 'a reason' : 'algebra'}: ${textOf(li).trim().slice(0, 60)}`,
      )
  }

  const atLeast = (part: string, count: number, needed: number, what: string) => {
    if (seen.has(part) && count < needed) found.push(`fewer than ${needed} ${what}: ${count}`)
  }
  // An example with only its heading does not count
  const examples = inPart('examples', hasClass('example')).filter((e) =>
    e.children.some((c) => (typeof c === 'string' || !/^h\d$/.test(c.tag)) && textOf(c).trim()),
  )
  atLeast('examples', examples.length, 2, 'examples')
  // One mistake for each item of the list itself, not of a list inside an item
  const mistakes = sections
    .filter((s) => s.part === 'mistakes')
    .flatMap((s) => elements(s.element).filter((e) => e.tag === 'ul' || e.tag === 'ol'))
    .flatMap((list) => elements(list).filter((e) => e.tag === 'li'))
  atLeast('mistakes', mistakes.length, 2, 'mistakes')
  const problems = inPart('practice', hasClass('problem'))
  atLeast('practice', problems.length, 4, 'problems')
  problems.forEach((problem, i) => {
    for (const kind of ['answer', 'solution']) {
      const filled = find(problem, (e) => e.tag === 'details' && hasClass(kind)(e)).some((d) =>
        d.children.some((c) => (typeof c === 'string' || c.tag !== 'summary') && textOf(c).trim()),
      )
      if (!filled) found.push(`problem ${i + 1} has no ${kind}`)
    }
  })
  if (
    seen.has('further') &&
    !inPart('further', hasClass('source')).some((e) => /\bCh(\.|apter)\s*\d/.test(textOf(e)))
  )
    found.push('no book chapter in "further": <p class="source">… Ch. 3</p>')
  return found
}

export interface Course {
  pages: Page[]
  /** Page id -> the file of its lab, without `.tsx` */
  labs: Map<string, string>
  /** Text before the lab (0) and after it (1) */
  text: (id: string, side: 0 | 1) => string
}

export function loadCourse(course: string): Course {
  const lessons = read(`${course}/src/lessons.ts`)
  const groups = groupsIn(lessons)
  const files = new Set(list(`${course}/src/content`))
  return {
    pages: groups.flatMap((g) => g.pages),
    labs: new Map(
      [...lessons.matchAll(/([\w-]+)'?: lazy\(\(\) => import\('\.\/(labs\/\w+)'\)\)/g)].map((m) => [
        m[1],
        m[2],
      ]),
    ),
    text: (id, side) => {
      const file = `${id}.${side}.html`
      return files.has(file) ? fillLessons(read(`${course}/src/content/${file}`), groups) : ''
    },
  }
}

/** Whether a link in a lesson of `from` leads somewhere. */
export function leadsSomewhere(from: string, href: string, all: Map<string, Course>): boolean {
  if (/^(https?:|mailto:)/.test(href) || href === '../') return true
  const other = href.match(/^\.\.\/([\w-]+)\/(?:index\.html)?(#.*)?$/)
  const course = all.get(other ? other[1] : from)
  if (!course) return false
  const address = other ? (other[2] ?? '#/') : href
  const [, id, part] = address.match(/^#\/([\w-]*)(?:\/([\w-]+))?$/) ?? []
  if (id === undefined) return false
  const page = course.pages.find((p) => p.id === (id || 'home'))
  if (!page) return false
  if (!part) return true
  if (page.standard !== 1) return false
  if (part === 'lab') return course.labs.has(page.id)
  return headingsIn(course.text(page.id, 0) + course.text(page.id, 1)).some((h) => h.part === part)
}

/** The problems of a course, one line each, with the page. Links are checked on every page. */
export function courseProblems(name: string, all: Map<string, Course>): string[] {
  const { pages, labs, text } = all.get(name)!
  return pages.flatMap((page) => {
    const before = text(page.id, 0),
      after = text(page.id, 1)
    const found = page.standard === 1 ? standardProblems({ before, after, hasLab: labs.has(page.id) }) : []
    const links = find(parse(before + after).root, (e) => e.tag === 'a' && 'href' in e.attrs)
    found.push(
      ...links
        .filter((a) => !leadsSomewhere(name, a.attrs.href, all))
        .map((a) => `a link that leads nowhere: ${a.attrs.href}`),
    )
    return found.map((problem) => `${name}/${page.id}: ${problem}`)
  })
}

export const loadCourses = (): Map<string, Course> => new Map(courses.map((c) => [c, loadCourse(c)]))

/** A row of the coverage table. */
export function coverage(name: string, { pages, labs }: Course) {
  const numbered = lessonNumbers([{ name, pages }])
  const lessons = pages.filter((p) => numbered.has(p.id) && p.standard !== 'exempt')
  const is3D = (file: string) => /<(Lab|LabSplit)[\s/>]/.test(read(`${name}/src/${file}.tsx`))
  return {
    course: name,
    lessons: lessons.length,
    'at standard': lessons.filter((p) => p.standard === 1).length,
    '3D labs': [...labs.values()].filter(is3D).length,
  }
}

function main(only?: string) {
  const all = loadCourses()
  if (only && !all.has(only)) {
    console.error(`unknown course "${only}": use ${courses.join(', ')}`)
    process.exit(1)
  }
  const names = only ? [only] : courses
  const rows = names.map((name) => coverage(name, all.get(name)!))
  const sum = (key: 'lessons' | 'at standard' | '3D labs') => rows.reduce((n, row) => n + row[key], 0)
  const total = {
    course: 'total',
    lessons: sum('lessons'),
    'at standard': sum('at standard'),
    '3D labs': sum('3D labs'),
  }
  console.table(only ? rows : [...rows, total])
  const problems = names.flatMap((name) => courseProblems(name, all))
  if (problems.length) {
    console.log(problems.join('\n'))
    process.exit(1)
  }
  if (only) console.log('no problems')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv[2])
