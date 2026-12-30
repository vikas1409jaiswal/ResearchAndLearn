// Spec 04: lessons stand in learning order, and nothing but their place gives them a number
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseSync } from 'vite'
import { type Group, lessonNumbers } from '../../shared/src/course.ts'
import tools from '../../tools/catalogue.cjs'
import { courses, filesIn, read } from '../support/courses.ts'
import { evaluate, groupsIn } from '../support/groups.ts'
import { lessonOrder } from '../support/lessonOrder.ts'

interface File {
  path: string
  code: string
}
const all = courses.map((course) => {
  const lessons = read(`${course}/src/lessons.ts`)
  const content = filesIn(course, /\.html$/)
  return { course, lessons, groups: groupsIn(lessons), content, sources: filesIn(course, /\.tsx?$/) }
})
const pagesOf = (groups: Group[]) => groups.flatMap((g) => g.pages)

/** Run a check on every course; the problems it finds, with the name of the course. */
const inAll = (check: (course: (typeof all)[number]) => string[]): string[] =>
  all.flatMap((course) => check(course).map((problem) => `${course.course}: ${problem}`))

// A small course for the examples that a check must report
const sample: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · First',
    pages: [
      { id: '07', title: 'Fins' },
      { id: '01', title: 'Walls' },
    ],
  },
  { name: 'B · Second', pages: [{ id: '02', title: '8255 PPI' }] },
  { name: 'Test yourself', pages: [{ id: '05', title: 'Concept quiz' }] },
]
const changed = (change: (groups: Group[]) => unknown): Group[] => {
  const groups = structuredClone(sample)
  change(groups)
  return groups
}

// Order

type Order = (typeof lessonOrder)[string]

interface SpecGroup {
  name: string
  pages: { number?: number; title: string; id: string }[]
}

/** The tables of the spec: group, and per page its number (if any), title and id. */
function specTables() {
  const tables: Record<string, SpecGroup[]> = {}
  let slug = ''
  for (const line of read('.claude/spec/04-lesson-order.md').split(/\r?\n/)) {
    slug = line.match(/^### .+ \(`([^`]+)\/`\)$/)?.[1] ?? slug
    const [, name, cell] = line.match(/^\| (.+?) \| (.+\(`[^`]+`\)) \|$/) ?? []
    if (!name) continue
    const pages = cell.split('<br>').map((entry) => {
      const [, number, title, id] = entry.match(/^(?:(\d+)\. )?(.+) \(`([^`]+)`\)$/) ?? []
      assert.ok(id, `cannot read "${entry}"`)
      return { number: number ? Number(number) : undefined, title, id }
    })
    ;(tables[slug] ??= []).push({ name, pages })
  }
  return tables
}

test('the recorded order is the one in the spec: 21 courses and 349 pages', () => {
  const tables = specTables()
  const fromSpec = Object.entries(tables).map(([slug, groups]): [string, Order] => [
    slug,
    groups.map(({ name, pages }) => [name, pages.map(({ id }) => id)]),
  ])
  assert.deepEqual(lessonOrder, Object.fromEntries(fromSpec))
  assert.equal(fromSpec.length, 21)
  assert.equal(Object.values(tables).flatMap((groups) => groups.flatMap((g) => g.pages)).length, 349)
})

test('numbering the order of the spec gives the numbers typed in the spec', () => {
  for (const [slug, groups] of Object.entries(specTables())) {
    const typed = groups
      .flatMap((g) => g.pages)
      .filter(({ number }) => number)
      .map(({ id, number }) => [id, number])
    assert.deepEqual([...lessonNumbers(groups)], typed, slug)
  }
})

/** Groups and ids of a course without the pages and groups that were added after the spec. */
function recordedPart(groups: Group[], order: Order): Order {
  const known = order.flatMap(([, ids]) => ids)
  return groups
    .map(({ name, pages }): Order[number] => [
      name,
      pages.map(({ id }) => id).filter((id) => known.includes(id)),
    ])
    .filter(([, ids]) => ids.length)
}

test('every page of the spec is there once, in its group and in its order', () => {
  for (const [slug, order] of Object.entries(lessonOrder)) {
    const course = all.find((c) => c.course === slug)
    assert.ok(course, `${slug} is missing`)
    assert.deepEqual(recordedPart(course.groups, order), order, slug)
  }
  assert.deepEqual(
    inAll(({ groups }) => (pagesOf(groups)[0]?.id === 'home' ? [] : ['the overview is not first'])),
    [],
  )
})

test('the order check allows new pages and reports lost, moved, renamed and doubled ones', () => {
  const order: Order = [
    ['A · First', ['07', '01']],
    ['B · Second', ['02']],
    ['Test yourself', ['05']],
  ]
  const added = changed((g) => {
    g[1].pages.splice(1, 0, { id: '20', title: 'New' })
    g.splice(2, 0, { name: 'New group', pages: [{ id: '21', title: 'Newer' }] })
  })
  assert.deepEqual(recordedPart(added, order), order)
  const wrong: Record<string, (groups: Group[]) => unknown> = {
    lost: (g) => g[1].pages.pop(),
    swapped: (g) => g[1].pages.reverse(),
    'in another group': (g) => g[2].pages.push(...g[1].pages.splice(1)),
    'groups swapped': (g) => g.splice(1, 2, g[2], g[1]),
    'id changed': (g) => (g[1].pages[0].id = '7'),
    'group renamed': (g) => (g[1].name = 'First'),
    twice: (g) => g[2].pages.push(g[1].pages[0]),
  }
  for (const [name, change] of Object.entries(wrong))
    assert.notDeepEqual(recordedPart(changed(change), order), order, name)
})

// Titles, groups and the quiz

/** A number in front of a title. "8255 PPI" and "3-phase rectifier" are names, not numbers of a lesson. */
const typedInTitle = /^(?:0\d|\d+\s*(?:·|[.:)–—-]\s)|\d{1,2}\s)/

function listProblems(groups: Group[]): string[] {
  const pages = pagesOf(groups)
  const quiz = pages.findIndex(({ title }) => title.toLowerCase() === 'concept quiz')
  return [
    ...pages.filter(({ title }) => typedInTitle.test(title)).map(({ title }) => `number in "${title}"`),
    ...groups.filter(({ name }) => /textbook extra/i.test(name)).map(({ name }) => `group "${name}"`),
    ...(quiz >= 0 && quiz !== pages.length - 1 ? ['the quiz is not last'] : []),
  ]
}

test('titles hold no number, no group is called "Textbook extras" and the quiz is last', () => {
  assert.deepEqual(
    inAll(({ groups }) => listProblems(groups)),
    [],
  )
  for (const { course, groups } of all.filter((c) => c.course in lessonOrder))
    assert.equal(pagesOf(groups).at(-1)?.title, 'Concept quiz', course)
})

test('the check of the page list reports what is wrong and allows names with digits', () => {
  assert.deepEqual(listProblems(sample), [])
  for (const title of ['3-phase rectifier', '555 timer', '2R arm', '3.3 V supply'])
    assert.deepEqual(listProblems(changed((g) => (g[1].pages[0].title = title))), [])
  for (const title of ['07 · Fins', '7 · Fins', '7. Fins', '12: Fins', '7 – Fins', '07 Fins', '7 Fins'])
    assert.deepEqual(listProblems(changed((g) => (g[1].pages[0].title = title))), [`number in "${title}"`])
  assert.deepEqual(listProblems(changed((g) => (g[2].name = 'D · Textbook extras'))), [
    'group "D · Textbook extras"',
  ])
  assert.deepEqual(listProblems(changed((g) => g.reverse())), ['the quiz is not last'])
})

/** Is the last number of a course the number of lessons that the home page shows? */
function countProblems(lessons: string): string[] {
  const last = [...lessonNumbers(groupsIn(lessons)).values()].at(-1) ?? 0
  const count = tools.countLessons(lessons)
  return last === count ? [] : [`last number ${last}, but ${count} lessons`]
}

test('the last number is the lesson count on the home page', () => {
  assert.deepEqual(
    inAll(({ lessons }) => countProblems(lessons)),
    [],
  )
  // The home page reads the text of the list and would miss the second page
  const pages = "[{ id: '01', title: 'A' }, { title: 'B', id: '02' }]"
  assert.deepEqual(countProblems(`export const groups: Group[] = [{ name: 'A', pages: ${pages} }]`), [
    'last number 2, but 1 lessons',
  ])
})

// Typed numbers in text

function withoutComments({ path, code }: File): string {
  const { comments, errors } = parseSync(path, code)
  assert.equal(errors.length, 0, `${path} cannot be parsed`)
  return comments.reduce(
    (text, { type, value }) => text.replace(type === 'Line' ? `//${value}` : `/*${value}*/`, ''),
    code,
  )
}

/** Places that name a lesson by a typed number, or build such a name themselves. */
function typedNumbers(file: File): string[] {
  if (!/lesson/i.test(file.code)) return []
  const isHtml = file.path.endsWith('.html')
  const text = isHtml ? file.code.replace(/\{\{lesson:(?:[\w-]+\/)?[\w-]+\}\}/gi, '') : withoutComments(file)
  const patterns = [
    /\blessons?(?:\s|&nbsp;|<\/?(?:b|i|em|strong|span)\b[^>]*>|\{' '\}|[(#])*\d+/gi,
    isHtml
      ? /\blessons?\b[^.\n]*?[a-z][^.\n]*?\(\d\d[a-z]?(?:\s*[–-]\s*\d\d)?\)/gi // "the next lessons: frames (04)"
      : /\blessons?\s+(?:\$?\{(?!' ')|['"`]\s*\+)/gi, // `lesson ${id}`
  ]
  return patterns.flatMap((pattern) => [...text.matchAll(pattern)].map((m) => `${file.path}: ${m[0]}`))
}

test('no text names a lesson by a typed number', () => {
  const files = [...all.flatMap((c) => [...c.content, ...c.sources]), ...filesIn('shared', /\.tsx?$/)]
  // The one place that writes "lesson" and a number
  const link = 'shared/src/components/LessonLink.tsx'
  assert.ok(files.some(({ path }) => path === link))
  assert.deepEqual(files.filter(({ path }) => path !== link).flatMap(typedNumbers), [])
})

test('the search for typed numbers reports them, but not references, comments and other numbers', () => {
  const wrong: [path: string, code: string][] = [
    ['a.html', '<p>see lesson 08</p>'],
    ['a.html', '<p>Lesson 8 says</p>'],
    ['a.html', '<p>lessons 14–15</p>'],
    ['a.html', '<p>lesson&nbsp;8</p>'],
    ['a.html', '<p>lesson\n<b>8</b></p>'],
    ['a.html', '<p>the Jacobian lesson (13)</p>'],
    ['a.html', '<p>the next lessons: rotations (06–08)</p>'],
    ['a.tsx', 'export const A = () => <p>see lesson 08</p>'],
    ['a.tsx', "export const A = () => <p>see lesson{' '}\n8</p>"],
    ['a.tsx', 'export const A = () => <p>see lesson {id}</p>'],
    ['a.ts', "export const a = 'lessons 2 and 3' // lesson"],
    ['a.ts', 'export const a = `lesson ${id}`'],
    ['a.ts', "export const a = 'lesson ' + id"],
  ]
  for (const [path, code] of wrong) assert.equal(typedNumbers({ path, code }).length, 1, code)
  const right: [path: string, code: string][] = [
    ['a.html', '<p>{{lesson:14}} and {{Lesson:15}} (12)</p>'],
    ['a.html', '<p>Every lesson has a 3D lab. Lecture 13, 8 lessons</p>'],
    ['a.tsx', '// lesson 08\nexport const A = () => <LessonLink id="08" /> /* lessons 1–2 */'],
    ['a.ts', "export const a = { url: 'https://x', lesson: '10' }"],
  ]
  for (const [path, code] of right) assert.deepEqual(typedNumbers({ path, code }), [], code)
})

// References

/** Ids that a file refers to as a lesson; a placeholder that cannot be read counts as an id. */
function references({ path, code }: File): string[] {
  if (path.endsWith('.html'))
    return [...code.matchAll(/\{\{\s*lesson([^}]*)\}\}/gi)]
      .filter((m) => !/^:[\w-]+\/[\w-]+$/.test(m[1])) // another course: checked below
      .map((m) => m[1].match(/^:([\w-]+)$/)?.[1] ?? m[0])
  const patterns = [/<LessonLink\s+id="([^"]*)"/g, /\blesson: ['"]([^'"]*)['"]/g]
  return patterns.flatMap((pattern) => [...code.matchAll(pattern)].map((m) => m[1]))
}

/** References to a page that does not exist or has no number. */
const brokenReferences = (files: File[], groups: Group[]): string[] =>
  files.flatMap((file) =>
    references(file)
      .filter((id) => !lessonNumbers(groups).has(id))
      .map((id) => `${file.path} -> ${id}`),
  )

test('every reference leads to a page that has a number', () => {
  assert.deepEqual(
    inAll(({ groups, content, sources }) => brokenReferences([...content, ...sources], groups)),
    [],
  )
  // Guards the search: references are found in the text, the labs, the presets and the progress page
  const files = all.flatMap((c) => [...c.content, ...c.sources]).filter((file) => references(file).length)
  for (const pattern of [/\.html$/, /\/labs\//, /\/presets\.ts$/, /\/progress\.ts$/])
    assert.ok(
      files.some(({ path }) => pattern.test(path)),
      `no reference found in ${pattern}`,
    )
})

test('the check of references reports unknown pages, pages without a number and typing errors', () => {
  const files = [
    { path: 'a.html', code: '{{lesson:07}} {{Lesson:01}} {{lesson:99}} {{lesson:05}} {{lesson 07}}' },
    { path: 'a.tsx', code: '<LessonLink id="02" /> <LessonLink\n  id="98"\n/>' },
    { path: 'a.ts', code: "[{ lesson: '07' }, { lesson: '97' }]" },
  ]
  assert.deepEqual(brokenReferences(files, sample), [
    'a.html -> 99',
    'a.html -> 05',
    'a.html -> {{lesson 07}}',
    'a.tsx -> 98',
    'a.ts -> 97',
  ])
})

test('"the next lesson" in Digital Electronics 24 is a link to 26', () => {
  const { content, sources } = all.find((c) => c.course === 'digital-electronics')!
  const files = [...content, ...sources].filter(({ path }) => /\/(24\.[01]\.html|L24\w*\.tsx)$/.test(path))
  assert.ok(files.flatMap(references).includes('26'))
  assert.doesNotMatch(files.map(({ code }) => code).join('\n'), /next\s+lesson/i)
})

// Overviews

/** What is wrong with the road map in the text of an overview page. */
function overviewProblems(html: string, titles: string[]): string[] {
  const rest = html.replace('{{roadmap}}', '')
  const section = rest.match(/<h2>Roadmap<\/h2>([\s\S]*?)(?=<h2|$)/)?.[1] ?? ''
  const items = [...rest.matchAll(/<(?:li|td)\b[^>]*>([\s\S]*?)(?=<\/?(?:li|td)\b|$)/g)].map((m) => m[1])
  const namesPage = (item: string): boolean => {
    const text = item
      .replace(/<[^>]*>/g, '')
      .replaceAll('&amp;', '&')
      .replace(/^[\d\s·.]+/, '')
    return item.includes('href="#/') || titles.some((title) => text.startsWith(title))
  }
  return [
    ...(html.split('{{roadmap}}').length === 2 ? [] : ['not one {{roadmap}}']),
    ...(section.trim() ? ['typed text in the road map'] : []),
    ...items.filter(namesPage).map((item) => `typed list: ${item}`),
  ]
}

test('every overview has the automatic road map and no list of its own', () => {
  assert.deepEqual(
    inAll(({ content, groups }) => {
      const home = content.filter(({ path }) => /\/home\.[01]\.html$/.test(path)).map(({ code }) => code)
      return overviewProblems(
        home.join('\n'),
        pagesOf(groups).map(({ title }) => title),
      )
    }),
    [],
  )
})

test('the check of overviews reports a missing road map and a typed one', () => {
  const problems = (html: string) => overviewProblems(html, ['Fins', 'Statics & beams'])
  const good = '<h2>Roadmap</h2>\n{{roadmap}}\n<h2>Labs</h2>\n<ul><li>Drag to orbit</li></ul>'
  assert.deepEqual(problems(good), [])
  assert.deepEqual(problems('<p>Text</p>'), ['not one {{roadmap}}'])
  assert.deepEqual(problems(good.replace('{{roadmap}}', '{{roadmap}}\n<p>Fins, walls</p>')), [
    'typed text in the road map',
  ])
  for (const item of ['07 · Fins', '<b>Statics &amp; beams</b> first', '<a href="#/07">Cooling</a>'])
    assert.deepEqual(problems(good.replace('Drag to orbit', item)), [`typed list: ${item}`])
})

// Quiz topics

interface Topic {
  id: string
  name: string
  lesson: string
}
type Row = [id: string, name: string, lesson: string]

/** The topics in the code of a quiz (rows) or of the Robotics progress page (objects). */
function topicsIn(code: string): Topic[] {
  const list = code.match(/const TOPICS\b.*? = (\[\n[\s\S]*?\n\])/)?.[1]
  return evaluate<(Row | Topic)[]>(list ?? '[]').map((topic) =>
    Array.isArray(topic) ? { id: topic[0], name: topic[1], lesson: topic[2] } : topic,
  )
}

function topicProblems(topics: Topic[], groups: Group[]): string[] {
  const numbers = lessonNumbers(groups)
  let last = 0
  return topics.flatMap(({ name, lesson }) => {
    const number = numbers.get(lesson)
    if (!number) return [`${name} -> ${lesson}`]
    if (number < last) return [`${name} comes too late`]
    last = number
    return []
  })
}

test('quiz topics link to lessons and stand in the order of the lessons', () => {
  assert.deepEqual(
    inAll(({ course, groups, sources }) => {
      const topics = sources.flatMap(({ code }) => topicsIn(code))
      const missing = course in lessonOrder && !topics.length ? ['no quiz topics found'] : []
      return [...missing, ...topicProblems(topics, groups)]
    }),
    [],
  )
})

test('the check of quiz topics reports a wrong order and a wrong link', () => {
  const code = (...ids: string[]) => {
    const rows = ids.map((id) => `  ['t${id}', 'T${id}', '${id}'],`)
    return `const TOPICS = [\n${rows.join('\n')}\n].map(([id, name, lesson]) => ({ id, name, lesson }))`
  }
  const problems = (...ids: string[]) => topicProblems(topicsIn(code(...ids)), sample)
  assert.deepEqual(problems('07', '01', '01', '02'), [])
  assert.deepEqual(problems('01', '07', '02'), ['T07 comes too late'])
  assert.deepEqual(problems('07', '99', '05'), ['T99 -> 99', 'T05 -> 05'])
})

test('Strength of Materials: the topic "Torsion" links to torsion of shafts', () => {
  const { sources } = all.find((c) => c.course === 'strength-of-materials')!
  const topics = sources.flatMap(({ code }) => topicsIn(code))
  assert.equal(topics.find(({ name }) => name === 'Torsion')?.lesson, '08')
})

/** Links to a lesson of another course whose course or page does not exist. */
const brokenCrossReferences = (files: File[], known: (course: string, id: string) => boolean): string[] =>
  files.flatMap(({ path, code }) =>
    [...code.matchAll(/\{\{lesson:([\w-]+)\/([\w-]+)\}\}/gi)]
      .filter(([, course, id]) => !known(course, id))
      .map(([, course, id]) => `${path} -> ${course}/${id}`),
  )

test('every link to another course leads to a lesson there', () => {
  const known = (course: string, id: string) =>
    all.some(({ groups }, i) => courses[i] === course && lessonNumbers(groups).has(id))
  assert.deepEqual(
    inAll(({ content }) => brokenCrossReferences(content, known)),
    [],
  )
  const files = [{ path: 'a.html', code: '{{lesson:a/01}} {{lesson:a/99}} {{lesson:b/01}} {{lesson:01}}' }]
  assert.deepEqual(
    brokenCrossReferences(files, (c, id) => c === 'a' && id === '01'),
    ['a.html -> a/99', 'a.html -> b/01'],
  )
})
