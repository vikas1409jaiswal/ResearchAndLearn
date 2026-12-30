// Spec 08: what the build reads from the courses, for the cards, the lesson links and search
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { mock, test } from 'node:test'
import { gzipSync } from 'node:zlib'
import { lessonNumbers } from '../../shared/src/course.ts'
import { index, search } from '../../shared/src/search/match.ts'
import { readSite } from '../../tools/site-index.mts'
import { catalogue, liveSlugs } from '../support/catalogue.ts'
import { read } from '../support/courses.ts'
import { groupsIn } from '../support/groups.ts'

const site = readSite()
const indexed = index(site.entries)
const live = liveSlugs(catalogue)
const groupsOf = (course: string) => groupsIn(read(`${course}/src/lessons.ts`))
const card = (slug: string) => site.home.courses.find((c) => c.slug === slug)!
const entry = (course: string, id?: string) => site.entries.find((e) => e.course === course && e.id === id)!
const first = (query: string) => {
  const [e] = search(indexed, query)
  return e && `${e.course}${e.id ? `/${e.id}` : ''}`
}

// The sample searches of plan 08
const samples: [query: string, lesson: string][] = [
  ['critical radius', 'heat-transfer/07'],
  ['gauss law', 'electromagnetics/05'],
  ['beam bendng', 'strength-of-materials/02'],
  ['root lcus', 'control-systems/04'],
  ['denavit', 'robotics-lab/09'],
  ['bernouli', 'fluid-mechanics/05'],
  ['thevenin', 'basic-electrical-circuits/03'],
  ['convolution', 'signals-and-systems/02'],
  ['rankine', 'thermodynamics/03'],
  ['insulation conductivity', 'heat-transfer/07'],
]
for (const [query, lesson] of samples)
  test(`searching "${query}" gives ${lesson} first`, () => assert.equal(first(query), lesson))

test('the search index is under 300 kB compressed', async () => {
  interface Plugin {
    name?: string
    load: (id: string) => string
  }
  const { default: config } = await import('../../vite.config.mjs')
  const plugin = (config.plugins.flat(Infinity) as Plugin[]).find((p) => p?.name === 'site')!
  const module = plugin.load('\0virtual:search-index')
  assert.ok(module.length > 1000, 'the index is empty')
  const size = gzipSync(module).length
  assert.ok(size < 300 * 1024, `${size} bytes`)
})

test('every course of the catalogue has one card and one search entry', () => {
  const slugs = Object.keys(catalogue.courses)
  assert.deepEqual(
    site.home.courses.map((c) => c.slug),
    slugs,
  )
  assert.deepEqual(
    site.entries.filter((e) => e.id === undefined).map((e) => e.course),
    slugs,
  )
  assert.deepEqual(site.home.orders, catalogue.orders)
  for (const slug of slugs) {
    const { title, subtitle, needs, status } = catalogue.courses[slug]
    const found = entry(slug)
    assert.deepEqual([found.title, found.sub, !!found.planned], [title, subtitle, status === 'planned'], slug)
    assert.deepEqual(card(slug).needs, needs, slug)
    assert.equal(card(slug).live, status === 'live', slug)
  }
})

test('every page of every live course, the overview apart, is on its card and in the index', () => {
  for (const course of live) {
    const groups = groupsOf(course)
    const numbers = lessonNumbers(groups)
    const pages = groups.flatMap((g) => g.pages).filter((p) => p.id !== 'home')
    assert.deepEqual(
      card(course).pages.map((p) => [p.id, p.title, p.number]),
      pages.map((p) => [p.id, p.title, numbers.get(p.id)]),
      course,
    )
    assert.equal(card(course).lessons, numbers.size, course)
    assert.deepEqual(
      site.entries
        .filter((e) => e.course === course && e.id !== undefined)
        .map((e) => [e.id, e.title, e.sub, e.number]),
      pages.map((p) => [p.id, p.title, p.sub, numbers.get(p.id)]),
      course,
    )
  }
})

test('a planned course has no lessons, and is found by title and subtitle', () => {
  for (const [slug, { status }] of Object.entries(catalogue.courses)) {
    if (status !== 'planned') continue
    assert.deepEqual([card(slug).lessons, card(slug).labs3d, card(slug).pages], [0, 0, []], slug)
    assert.equal(site.entries.filter((e) => e.course === slug).length, 1, slug)
  }
  assert.equal(first('compiler design'), 'compiler-design')
  assert.equal(search(indexed, 'compiler design')[0].planned, true)
  // From the subtitle: "Automata, grammars, computability and complexity"
  const bySubtitle = search(indexed, 'automata grammars').find((e) => e.course === 'theory-of-computation')
  assert.equal(bySubtitle?.planned, true)
})

/** Lessons whose lab takes the 3D `Lab` or `LabSplit` from the shared kit. */
function labs3d(course: string): number {
  const code = read(`${course}/src/lessons.ts`)
  const numbers = lessonNumbers(groupsOf(course))
  return [...code.matchAll(/([\w-]+)'?:\s*lazy\(\(\) => import\('\.\/(labs\/[\w/-]+)'\)/g)].filter(
    ([, id, file]) =>
      numbers.has(id) &&
      /import\s*\{[^}]*\bLab(Split)?\b[^}]*\}\s*from '@shared\/components\/Lab'/.test(
        read(`${course}/src/${file}.tsx`),
      ),
  ).length
}

test('the card counts the 3D labs: the lessons with a lab in a 3D view', () => {
  assert.deepEqual(
    Object.fromEntries(live.map((c) => [c, card(c).labs3d])),
    Object.fromEntries(live.map((c) => [c, labs3d(c)])),
  )
  for (const course of ['heat-transfer', 'electromagnetics', 'strength-of-materials', 'robotics-lab'])
    assert.ok(card(course).labs3d >= 1, course)
})

test('section headings and derivation titles are searchable', () => {
  const { headings } = entry('heat-transfer', '07')
  for (const heading of ['Resistances and the critical radius', 'Conduction through a spherical layer'])
    assert.ok(headings.includes(heading), `${heading} is not in: ${headings.join(' | ')}`)
})

test('slider names and the terms of the definitions part are searchable', () => {
  const wanted: [course: string, id: string, quantity: string][] = [
    // sliders
    ['heat-transfer', '07', 'insulation conductivity'],
    ['heat-transfer', '07', 'outside film coefficient'],
    ['strength-of-materials', '02', 'load position'],
    // a slider whose name depends on a choice has both names
    ['thermodynamics', '01', 'pressure ratio'],
    ['thermodynamics', '01', 'volume ratio'],
    // terms of the "definitions" part
    ['heat-transfer', '07', 'length of the cylinder'],
    ['heat-transfer', '07', 'critical radius of insulation'],
  ]
  for (const [course, id, quantity] of wanted)
    assert.ok(entry(course, id).quantities.includes(quantity), `${course}/${id}: ${quantity}`)
})

// "Needs" and "Used later in"

const keys = (refs: { course: string; id: string }[] = []) => refs.map((r) => `${r.course}/${r.id}`)

test('a goals part gives "needs" to its lesson and "used later in" to the lesson it links', () => {
  // The goals of heat transfer 07 say: read first {{lesson:01}}
  assert.deepEqual(keys(site.links.needs['heat-transfer/07']), ['heat-transfer/01'])
  assert.ok(keys(site.links.used['heat-transfer/01']).includes('heat-transfer/07'))
})

test('"needs" and "used later in" say the same things, each from its own side', () => {
  const pairs = (map: Record<string, { course: string; id: string }[]>, turn: boolean) =>
    Object.entries(map)
      .flatMap(([key, refs]) => keys(refs).map((other) => (turn ? `${other} ${key}` : `${key} ${other}`)))
      .sort()
  assert.deepEqual(pairs(site.links.needs, false), pairs(site.links.used, true))
})

test('links of goals parts within and across courses, derived from the lesson text alone', () => {
  const goals = `<section data-part="goals">
<p>{{lesson:01}}, {{lesson:thermodynamics/03}} and again {{Lesson:thermodynamics/03}}</p>
</section>
<section data-part="idea"><p>{{lesson:02}} is only mentioned</p></section>`
  const other = '<section data-part="goals"><p>{{lesson:thermodynamics/03}}</p></section>'
  const changed: Record<string, string> = {
    'heat-transfer/src/content/07.0.html': goals,
    'heat-transfer/src/content/01.0.html': other,
  }
  const readFile = fs.readFileSync
  const fake = (path: fs.PathOrFileDescriptor, ...rest: [BufferEncoding]) => {
    const name = String(path).replaceAll('\\', '/')
    const file = Object.keys(changed).find((f) => name.endsWith(f))
    return file ? changed[file] : readFile(path, ...rest)
  }
  const mocked = mock.method(fs, 'readFileSync', fake as typeof fs.readFileSync)
  let links: ReturnType<typeof readSite>['links']
  try {
    links = readSite().links
  } finally {
    mocked.mock.restore()
  }
  assert.deepEqual(keys(links.needs['heat-transfer/07']), ['heat-transfer/01', 'thermodynamics/03'])
  assert.deepEqual(keys(links.used['thermodynamics/03']).sort(), ['heat-transfer/01', 'heat-transfer/07'])
  assert.ok(keys(links.used['heat-transfer/01']).includes('heat-transfer/07'))
  assert.ok(!keys(links.used['heat-transfer/02']).includes('heat-transfer/07'))
  // What a link to the other course shows
  const thermo = groupsOf('thermodynamics')
  assert.deepEqual(links.pages['thermodynamics/03'], {
    course: 'thermodynamics',
    courseTitle: catalogue.courses.thermodynamics.title,
    id: '03',
    title: thermo.flatMap((g) => g.pages).find((p) => p.id === '03')!.title,
    number: lessonNumbers(thermo).get('03'),
  })
})

// Robotics sliders mostly carry only a symbol; the course glossary names them on screen, and search must too
test('quantities that a glossary names are found', () => {
  const found = search(index(readSite().entries), 'translate x')
  assert.ok(found.some((e) => e.course === 'robotics-lab'))
})

test('a word the site has as typed is not taken for another one', () => {
  const titles = search(index(readSite().entries), 'flux').map((e) => e.title)
  assert.ok(titles.length > 0)
  assert.ok(!titles.some((t) => t.startsWith('Fluid')), titles.join(', '))
})
