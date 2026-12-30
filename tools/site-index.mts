// Reads every course once and returns what the home page, the lesson links and search need. vite.config.mjs
// serves it as generated modules, so none of it is written by hand.
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { parseSync } from 'vite'
import { gloss } from '../robotics-lab/src/lib/glossary.ts'
import { lessonNumbers, type Group } from '../shared/src/course.ts'
import type { Entry } from '../shared/src/search/entry.ts'
import type { CourseCard, HomeData, LessonLinks, Ref } from '../shared/src/site.ts'

const at = (path: string): string => fileURLToPath(new URL(`../${path}`, import.meta.url))
const read = (path: string): string => fs.readFileSync(at(path), 'utf8')

/** The page list in the text of a `lessons.ts`, as JavaScript sees it. */
function groupsIn(code: string): Group[] {
  const { program } = parseSync('lessons.ts', code)
  const init = program.body
    .flatMap((node) => (node.type === 'ExportNamedDeclaration' ? [node.declaration] : []))
    .flatMap((node) => (node?.type === 'VariableDeclaration' ? node.declarations : []))
    .find(({ id }) => id.type === 'Identifier' && id.name === 'groups')?.init
  if (!init) throw new Error('no groups in lessons.ts')
  return structuredClone(runInNewContext(`(${code.slice(init.start, init.end)})`)) as Group[]
}

interface Catalogue {
  orders: Record<string, string[]>
  courses: Record<string, { title: string; subtitle: string; home: string; needs: string[]; status: string }>
}

interface CourseFiles {
  slug: string
  groups: Group[]
  /** Page id -> text of its lab component */
  labs: Map<string, string>
  /** Page id -> its lesson text, both halves */
  text: Map<string, string>
}

function readCourse(slug: string): CourseFiles {
  const lessons = read(`${slug}/src/lessons.ts`)
  const groups = groupsIn(lessons)
  const labs = new Map<string, string>()
  for (const [, id, file] of lessons.matchAll(
    /'?([\w-]+)'?:\s*lazy\(\(\) => import\('\.\/(labs\/[\w/-]+)'\)/g,
  )) {
    const path = `${slug}/src/${file}.tsx`
    if (fs.existsSync(at(path))) labs.set(id, read(path))
  }
  const names = new Set(
    fs.existsSync(at(`${slug}/src/content`)) ? fs.readdirSync(at(`${slug}/src/content`)) : [],
  )
  const text = new Map(
    groups
      .flatMap((g) => g.pages)
      .map(({ id }) => [
        id,
        [0, 1]
          .filter((half) => names.has(`${id}.${half}.html`))
          .map((half) => read(`${slug}/src/content/${id}.${half}.html`))
          .join('\n')
          .replace(/<!--[\s\S]*?-->/g, ''),
      ]),
  )
  return { slug, groups, labs, text }
}

const is3d = (lab: string): boolean => /<(Lab|LabSplit)[\s/>]/.test(lab)

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', nbsp: ' ', quot: '"' }
/** Text of a piece of lesson HTML, without tags and formulas. */
const plain = (html: string): string =>
  html
    .replace(/\$\$[\s\S]*?\$\$|\$[^$]*\$/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\{\{[^}]*\}\}/g, ' ')
    .replace(/&(\w+);/g, (all, name: string) => ENTITIES[name] ?? all)
    .replace(/\s+/g, ' ')
    .trim()

/** Headings that every lesson has say nothing about one of them. */
const COMMON = new Set(['goals', 'derivations', 'try this', 'key ideas', 'practice', 'common mistakes'])

const headingsOf = (html: string): string[] =>
  [...html.matchAll(/<(h2|h3|summary)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/g)]
    .map(([, , inner]) => plain(inner).replace(/^Derivation · /, ''))
    .filter((t) => t && !COMMON.has(t.toLowerCase()))

const section = (html: string, part: string): string =>
  new RegExp(`<section\\s+data-part="${part}"[\\s\\S]*?</section>`).exec(html)?.[0] ?? ''

/** Courses whose sliders may leave out their name and take it from a glossary (`setGlossary`). */
const GLOSSARIES: Record<string, (label: string) => { name: string } | undefined> = { 'robotics-lab': gloss }

/** The names a glossary gives to the sliders of a lab that have only a symbol. */
function fromGlossary(course: string, lab: string): string[] {
  const find = GLOSSARIES[course]
  if (!find) return []
  return [...lab.matchAll(/<(?:Slider|Sl)\b[\s\S]*?\/>/g)].flatMap(([tag]) => {
    if (/\bname=/.test(tag)) return []
    const written = /\blabel=(?:"([^"]*)"|\{\s*'((?:[^'\\]|\\.)*)'\s*\}|\{\s*`([^`]*)`\s*\})/.exec(tag)
    if (!written) return []
    const [, attribute, quoted, template] = written
    // in braces the text is JavaScript; a number filled into a template stands for any
    const label = attribute ?? (quoted ?? template.replace(/\$\{[^}]*\}/g, '1')).replace(/\\\\/g, '\\')
    return find(label)?.name ?? []
  })
}

function quantitiesOf(course: string, html: string, lab: string): string[] {
  // `name="…"`, or a choice between two names: `name={x ? '…' : '…'}`
  const sliders = [...lab.matchAll(/\bname=(?:"([^"]+)"|\{[^}`]*\})/g)].flatMap(([all, name]) =>
    name ? [name] : [...all.matchAll(/\?\s*'([^']+)'|:\s*'([^']+)'/g)].map((m) => m[1] ?? m[2]),
  )
  const terms = [
    ...section(html, 'definitions').matchAll(/<tr>\s*<td>[\s\S]*?<\/td>\s*<td>([\s\S]*?)<\/td>/g),
  ]
  return [
    ...new Set([...sliders, ...fromGlossary(course, lab), ...terms.map((m) => plain(m[1]))].filter(Boolean)),
  ]
}

/** The pages that the "goals" part of a lesson links, as `course/id`. */
const needsOf = (course: string, html: string): string[] => [
  ...new Set(
    [...section(html, 'goals').matchAll(/\{\{lesson:(?:([\w-]+)\/)?([\w-]+)\}\}/gi)].map(
      ([, other, id]) => `${other ?? course}/${id}`,
    ),
  ),
]

export interface Site {
  home: HomeData
  links: LessonLinks
  entries: Entry[]
}

export function readSite(): Site {
  const catalogue = JSON.parse(read('catalogue.json')) as Catalogue
  const courses = Object.entries(catalogue.courses)
  const files = new Map(
    courses.filter(([, c]) => c.status === 'live').map(([slug]) => [slug, readCourse(slug)]),
  )

  const refs = new Map<string, Ref>()
  const entries: Entry[] = []
  const cards: CourseCard[] = courses.map(([slug, { title, subtitle, home, needs, status }]) => {
    const course = files.get(slug)
    entries.push({
      course: slug,
      courseTitle: title,
      title,
      sub: subtitle,
      headings: [],
      quantities: [],
      ...(status === 'live' ? {} : { planned: true as const }),
    })
    const card: CourseCard = {
      slug,
      title,
      subtitle,
      home,
      needs,
      live: !!course,
      lessons: 0,
      labs3d: 0,
      pages: [],
    }
    if (!course) return card
    const numbers = lessonNumbers(course.groups)
    for (const page of course.groups.flatMap((g) => g.pages)) {
      if (page.id === 'home') continue
      const number = numbers.get(page.id)
      const html = course.text.get(page.id)!,
        lab = course.labs.get(page.id) ?? ''
      card.pages.push({ id: page.id, title: page.title, ...(number ? { number } : {}) })
      if (number) card.lessons++
      if (number && is3d(lab)) card.labs3d++
      refs.set(`${slug}/${page.id}`, {
        course: slug,
        courseTitle: title,
        id: page.id,
        title: page.title,
        number,
      })
      entries.push({
        course: slug,
        courseTitle: title,
        id: page.id,
        number,
        title: page.title,
        sub: page.sub,
        headings: headingsOf(html),
        quantities: quantitiesOf(slug, html, lab),
      })
    }
    return card
  })

  const links: LessonLinks = { pages: {}, needs: {}, used: {} }
  for (const [slug, course] of files)
    for (const [id, html] of course.text) {
      for (const [, other, target] of html.matchAll(/\{\{lesson:([\w-]+)\/([\w-]+)\}\}/gi)) {
        const ref = refs.get(`${other}/${target}`)
        if (ref) links.pages[`${other}/${target}`] = ref
      }
      const from = refs.get(`${slug}/${id}`)
      for (const key of needsOf(slug, html)) {
        const to = refs.get(key)
        if (!to || !from) continue
        ;(links.needs[`${slug}/${id}`] ??= []).push(to)
        ;(links.used[key] ??= []).push(from)
      }
    }
  return { home: { orders: catalogue.orders, courses: cards }, links, entries }
}
