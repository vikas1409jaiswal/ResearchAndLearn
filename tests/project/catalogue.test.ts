// Spec 03: one catalogue of courses, with a study order per branch
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { join } from 'node:path'
import { mock, test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { parseSync } from 'vite'
import tools from '../../tools/catalogue.cjs'
import {
  type Catalogue,
  catalogue,
  courseFolders,
  courseWorkspaces,
  liveSlugs,
  problems,
} from '../support/catalogue.ts'
import { list, read } from '../support/courses.ts'
import { inTempRepo, runNode } from '../support/run.ts'

const branches = ['Mechanical', 'Electrical', 'Electronics', 'Computer Science']
const live = liveSlugs(catalogue)

// Consistency

test('the catalogue is consistent with itself, the folders and the workspaces', () => {
  assert.deepEqual(problems(catalogue, courseFolders(), courseWorkspaces()), [])
})

interface Parts {
  orders: Catalogue['orders']
  courses: Catalogue['courses']
  folders: string[]
  workspaces: string[]
}
const remove = (from: string[], slug: string) => from.splice(from.indexOf(slug), 1)

const broken: [name: string, change: (parts: Parts) => unknown, problem: string][] = [
  [
    'a live course without a folder',
    ({ folders }) => remove(folders, 'thermodynamics'),
    'thermodynamics: live without a folder',
  ],
  ['a folder without an entry', ({ folders }) => folders.push('extra'), 'extra: folder without an entry'],
  [
    'a planned course with a folder',
    ({ courses }) => (courses.thermodynamics.status = 'planned'),
    'thermodynamics: planned but has a folder',
  ],
  [
    'an unknown prerequisite',
    ({ courses }) => courses.thermodynamics.needs.push('alchemy'),
    'thermodynamics: unknown prerequisite alchemy',
  ],
  [
    'a course that needs itself',
    ({ courses }) => courses.thermodynamics.needs.push('thermodynamics'),
    'thermodynamics: circular prerequisite',
  ],
  [
    'a circle of three courses', // heat transfer needs fluid mechanics, which needs engineering mechanics
    ({ courses }) => courses['engineering-mechanics'].needs.push('heat-transfer'),
    'engineering-mechanics: circular prerequisite',
  ],
  [
    'a prerequisite later in a branch',
    ({ orders }) => orders.Mechanical.push(...remove(orders.Mechanical, 'thermodynamics')),
    'Mechanical: heat-transfer comes before its prerequisite thermodynamics',
  ],
  [
    'a prerequisite missing from a branch',
    ({ orders }) => remove(orders.Mechanical, 'signals-and-systems'),
    'Mechanical: control-systems misses its prerequisite signals-and-systems',
  ],
  [
    'an unknown course in an order',
    ({ orders }) => orders.Mechanical.push('alchemy'),
    'Mechanical: alchemy has no entry',
  ],
  [
    'a course twice in an order',
    ({ orders }) => orders.Mechanical.push('thermodynamics'),
    'Mechanical: thermodynamics twice',
  ],
  [
    'a home branch without the course',
    ({ courses }) => (courses.thermodynamics.home = 'Electrical'),
    'thermodynamics: not in the order of its home Electrical',
  ],
  [
    'a course in no order',
    ({ orders }) => remove(orders.Mechanical, 'robotics-lab'),
    'robotics-lab: in no study order',
  ],
  [
    'a Common course that a branch lacks',
    ({ courses }) => (courses['signals-and-systems'].home = 'Common'),
    'signals-and-systems: Common but not in every branch',
  ],
  [
    'an unknown home',
    ({ courses }) => (courses.thermodynamics.home = 'Civil'),
    'thermodynamics: unknown home Civil',
  ],
  [
    'an unknown status',
    ({ courses }) => (courses.thermodynamics.status = 'draft'),
    'thermodynamics: unknown status draft',
  ],
  ['an empty title', ({ courses }) => (courses.thermodynamics.title = ''), 'thermodynamics: empty title'],
  [
    'a blank subtitle',
    ({ courses }) => (courses.thermodynamics.subtitle = ' '),
    'thermodynamics: empty subtitle',
  ],
  ['an empty book', ({ courses }) => (courses.thermodynamics.book = ''), 'thermodynamics: empty book'],
  [
    'a live course missing from the workspaces',
    ({ workspaces }) => remove(workspaces, 'thermodynamics'),
    'workspaces differ from the live courses',
  ],
  [
    'a workspace that is not a live course',
    ({ workspaces }) => workspaces.push('extra'),
    'workspaces differ from the live courses',
  ],
]

for (const [name, change, problem] of broken) {
  test(`the consistency check reports ${name}`, () => {
    const copy = structuredClone(catalogue)
    const parts = { ...copy, folders: courseFolders(), workspaces: courseWorkspaces() }
    change(parts)
    const found = problems(copy, parts.folders, parts.workspaces)
    assert.ok(found.includes(problem), `found only: ${found.join('; ')}`)
  })
}

// Content

// Later work adds courses and makes them live, never the reverse
test('at least 47 courses, at least 21 of them live', () => {
  assert.ok(Object.keys(catalogue.courses).length >= 47)
  assert.ok(live.length >= 21)
})

test('the study orders and home branches are those of the spec', () => {
  const [, text] = read('.claude/spec/03-course-catalogue.md').split(/^## Study order$/m)
  const wanted: Record<string, string[]> = {}
  const titles: string[] = []
  let branch = ''
  for (const line of text.split(/^## /m)[0].split(/\r?\n/)) {
    branch = line.match(/^\*\*(.+)\*\*$/)?.[1] ?? branch
    const [, title, note] = line.match(/^\d+\. (.+?)(?: \((common|shared, from .+)\))?$/) ?? []
    if (!title) continue
    titles.push(title)
    const home = note === 'common' ? 'Common' : (note?.replace('shared, from ', '') ?? branch)
    ;(wanted[branch] ??= []).push(`${title} [${home}]`)
  }
  // Guards the reading of the spec: its lists have 17, 15, 14 and 18 courses
  assert.deepEqual(
    branches.map((name) => wanted[name]?.length),
    [17, 15, 14, 18],
  )
  // A course that the spec names nowhere was added later and may stand anywhere
  const named = new Set(titles)
  const actual = Object.entries(catalogue.orders).map(([name, order]) => [
    name,
    order
      .map((slug) => catalogue.courses[slug])
      .filter(({ title }) => named.has(title))
      .map(({ title, home }) => `${title} [${home}]`),
  ])
  assert.deepEqual(Object.fromEntries(actual), wanted)
})

test('title, prerequisites and book are those of the course specs', () => {
  const wanted = list('.claude/spec').flatMap((file) => {
    const [, number, slug] = file.match(/^(\d+)-(.+)\.md$/) ?? []
    if (!(Number(number) >= 11 && Number(number) <= 57)) return []
    const spec = read(`.claude/spec/${file}`)
    const student = spec.match(/^- For the student.*$/m)?.[0] ?? ''
    const facts = {
      title: spec.match(/^# \d+ · (.+)$/m)?.[1],
      needs: [...student.matchAll(/\]\(\d+-([a-z0-9-]+)\.md\)/g)].map((m) => m[1]),
      book: spec.match(/^Reference: (.+)\.$/m)?.[1],
    }
    return [[slug, facts] as const]
  })
  assert.equal(wanted.length, 47)
  for (const [slug, facts] of wanted) {
    assert.ok(catalogue.courses[slug], `${slug} has a spec but no entry`)
    const { title, needs, book } = catalogue.courses[slug]
    assert.deepEqual({ title, needs, book }, facts, slug)
  }
})

test('three live courses have their new title', () => {
  assert.equal(catalogue.courses['digital-electronics'].title, 'Digital Electronics')
  assert.equal(catalogue.courses.microprocessors.title, 'Microprocessors & Microcontrollers')
  assert.equal(catalogue.courses['robotics-lab'].title, 'Robotics')
  for (const file of ['index.html', 'README.md', 'COURSES.md', 'robotics-lab/README.md'])
    assert.doesNotMatch(read(file), /Robotics Lab Notes|Digital Circuits (&|&amp;) Systems/, file)
})

// Tables

const tableFiles = ['README.md', 'COURSES.md'] as const

test('README.md and COURSES.md list the live courses with their titles', () => {
  const wanted = live.map((slug) => `${slug}: ${catalogue.courses[slug].title}`).sort()
  const readme = [...read('README.md').matchAll(/^\| `([^`]+)\/` \| ([^|]+) \|/gm)]
    .filter((m) => m[1] !== 'shared')
    .map((m) => `${m[1]}: ${m[2]}`)
  assert.deepEqual(readme.sort(), wanted)
  const books = [...read('COURSES.md').matchAll(/^\| \d+ \| ([^|]+) \(`([^`]+)\/`\) \|/gm)]
  assert.deepEqual(books.map((m) => `${m[2]}: ${m[1]}`).sort(), wanted)
})

test('README.md and COURSES.md are up to date; a changed title makes them out of date', () => {
  const changed = structuredClone(catalogue)
  changed.courses.thermodynamics.title = 'Heat | Work'
  for (const file of tableFiles) {
    const text = read(file)
    assert.equal(tools.updateTable(file, text, catalogue), text, `${file}: run npm run catalogue`)
    const old = text.split('\n')
    const lines = tools.updateTable(file, text, changed).split('\n')
    // Only the course name changes: the other columns are written by hand
    const at = old.findIndex((line) => line.startsWith('|') && line.includes('`thermodynamics/`'))
    assert.deepEqual(lines, old.with(at, old[at].replace('| Thermodynamics ', '| Heat &#124; Work ')))
    assert.notDeepEqual(lines, old)
  }
})

test('npm run catalogue writes a changed title into both tables', () => {
  assert.equal(JSON.parse(read('package.json')).scripts.catalogue, 'node tools/catalogue.cjs')
  inTempRepo((root) => {
    const changed = structuredClone(catalogue)
    changed.courses.thermodynamics.title = 'Heat and Work'
    fs.writeFileSync(join(root, 'catalogue.json'), JSON.stringify(changed))
    const { status, output } = runNode(root, join(root, 'tools/catalogue.cjs'))
    assert.equal(status, 0, output)
    const [readme, books] = tableFiles.map((file) => fs.readFileSync(join(root, file), 'utf8'))
    assert.ok(readme.includes('| `thermodynamics/` | Heat and Work |'))
    assert.ok(books.includes('| Heat and Work (`thermodynamics/`) |'))
  })
})

// Home page and browser tab

interface Card {
  slug: string
  title: string
  subtitle: string
  home: string
  live: boolean
  lessons: number
}
interface Plugin {
  name?: string
  transformIndexHtml: (html: string, context: { path: string }) => string
}
const { default: config } = await import('../../vite.config.mjs')
const plugin = (config.plugins.flat(Infinity) as Plugin[]).find((p) => p?.name === 'catalogue')!

const homeText = () => plugin.transformIndexHtml('/*CATALOGUE*/ null', { path: '/index.html' })
const homeData = (): { orders: Catalogue['orders']; courses: Card[] } => JSON.parse(homeText())

test('the home page gets every course once, and the study orders', () => {
  const { orders, courses } = homeData()
  assert.deepEqual(orders, catalogue.orders)
  assert.deepEqual(
    courses.map(({ lessons: _, live: isLive, ...card }) => ({
      ...card,
      status: isLive ? 'live' : 'planned',
    })),
    Object.entries(catalogue.courses).map(([slug, { title, subtitle, home, status }]) => ({
      slug,
      title,
      subtitle,
      home,
      status,
    })),
  )
})

test('the home page has the live courses of each branch: at least 12, 10, 8 and 1', () => {
  const { orders, courses } = homeData()
  const shown = courses.filter((c) => c.live).map((c) => c.slug)
  const atLeast = [12, 10, 8, 1]
  branches.forEach((name, i) => {
    const found = orders[name].filter((slug) => shown.includes(slug))
    const wanted = catalogue.orders[name].filter((slug) => live.includes(slug))
    assert.deepEqual(found, wanted, name)
    assert.ok(found.length >= atLeast[i], `${name}: only ${found.length} live`)
  })
})

/** Number of lessons of a course, from its page list as JavaScript sees it. */
function lessonsOf(course: string): number {
  const code = read(`${course}/src/lessons.ts`)
  const { program } = parseSync('lessons.ts', code)
  const init = program.body
    .flatMap((node) => (node.type === 'ExportNamedDeclaration' ? [node.declaration] : []))
    .flatMap((node) => (node?.type === 'VariableDeclaration' ? node.declarations : []))
    .find(({ id }) => id.type === 'Identifier' && id.name === 'groups')?.init
  assert.ok(init, `${course}: no groups`)
  const groups: { pages: { id: string }[] }[] = runInNewContext(`(${code.slice(init.start, init.end)})`)
  // The quiz is the page whose lab is a quiz; a course that is being built has none yet
  const quiz = [...code.matchAll(/'(\w+)': lazy\(\(\) => import\('\.\/labs\/\w*Quiz'\)\)/g)].map((m) => m[1])
  assert.ok(quiz.length <= 1, `${course}: ${quiz.length} quizzes`)
  const others = ['home', 'progress', ...quiz]
  return groups.flatMap((group) => group.pages).filter((page) => !others.includes(page.id)).length
}

test('the count on a card is the number of lessons', () => {
  const cards = homeData().courses.filter((c) => c.live)
  const counts = Object.fromEntries(cards.map((c) => [c.slug, c.lessons]))
  assert.deepEqual(counts, Object.fromEntries(live.map((course) => [course, lessonsOf(course)])))
})

test('lessons are the pages without the overview, quiz and progress pages', () => {
  const sample = `export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A',
    pages: [
      { id: '01', title: 'Stress', sub: 'force per area' },
      { id: '02', title: "Young's modulus" },
      {
        id: '02b',
        title: 'A title on its own line',
        sub: 'a long entry',
      },
      { id: '03', title: 'Concept quiz', sub: '20 questions' },
      { id: 'progress', title: 'Progress & skills' },
    ],
  },
]
`
  assert.equal(tools.countLessons(sample), 3)
  assert.equal(tools.countLessons(sample.replace('Concept quiz', 'Concept Quiz')), 3)
  assert.throws(() => tools.countLessons('export const groups: Group[] = []\n'))
})

test('the tab title of every live course comes from the catalogue', () => {
  for (const course of live) {
    const html = plugin.transformIndexHtml(read(`${course}/index.html`), { path: `/${course}/index.html` })
    const title = catalogue.courses[course].title.replaceAll('&', '&amp;')
    assert.ok(html.includes(`<title>${title}</title>`), course)
  }
})

test('a changed title reaches the home page and the tab, and cannot break out of either', () => {
  const title = 'A & B </title></script><!-- $&'
  const changed = structuredClone(catalogue)
  changed.courses.thermodynamics.title = title
  const readFile = fs.readFileSync
  const fake = (path: fs.PathOrFileDescriptor, ...rest: [BufferEncoding]) =>
    String(path).endsWith('catalogue.json') ? JSON.stringify(changed) : readFile(path, ...rest)
  const mocked = mock.method(fs, 'readFileSync', fake as typeof fs.readFileSync)
  try {
    assert.equal(homeData().courses.find((c) => c.slug === 'thermodynamics')?.title, title)
    assert.doesNotMatch(homeText(), /<\/script|<!--/i)
    assert.equal(
      plugin.transformIndexHtml('<title>{{title}}</title>', { path: '/thermodynamics/index.html' }),
      '<title>A &amp; B &lt;/title&gt;&lt;/script&gt;&lt;!-- $&amp;</title>',
    )
  } finally {
    mocked.mock.restore()
  }
})

// No second list

test('no live course writes its title, subtitle or branch in its own files', () => {
  for (const course of live) {
    const [, cfg] = read(`${course}/src/lessons.ts`).split('export const cfg')
    assert.ok(cfg, `${course}: no cfg`)
    assert.doesNotMatch(cfg, /\b(title|subtitle|branch):/, course)
    assert.match(read(`${course}/index.html`), /<title>\{\{title\}\}<\/title>/, course)
    assert.match(read(`${course}/src/content/home.0.html`), /<h1 class="title">\{\{title\}\}<\/h1>/, course)
  }
})

test('the home page and the Vite config hold no course list of their own', () => {
  const home = read('index.html')
  assert.equal(home.split('/*CATALOGUE*/ null').length, 2, 'one place for the catalogue')
  assert.doesNotMatch(home, /PLANNED/)
  const vite = read('vite.config.mjs')
  assert.doesNotMatch(vite, /robotics/i)
  for (const [slug, { title }] of Object.entries(catalogue.courses))
    for (const text of [slug, title]) {
      assert.ok(!home.includes(text), `index.html names ${text}`)
      assert.ok(!vite.includes(text), `vite.config.mjs names ${text}`)
    }
})
