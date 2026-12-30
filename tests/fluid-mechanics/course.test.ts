// Spec 16: the lesson list, the 3D labs, the quiz and the overview, as the spec's tables give them
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseSync } from 'vite'
import { fillLessons } from '../../shared/src/courseText.ts'
import { coverage, loadCourse } from '../../tools/lessons.ts'
import { read } from '../support/courses.ts'
import { evaluate, groupsIn } from '../support/groups.ts'

const groups = groupsIn(read('fluid-mechanics/src/lessons.ts'))
const course = loadCourse('fluid-mechanics')

// null: a new page, whose id is the next free one (24 to 27). The last value is the lab's type
type Row = [id: string | null, title: string, lab: '2D' | '3D']
const SPEC: [string, Row[]][] = [
  [
    'A · Fluids at rest',
    [
      ['01', 'Properties & viscosity', '3D'],
      ['22', 'Surface tension & capillarity', '3D'],
      ['02', 'Fluid statics', '3D'],
      ['23', 'Curved-surface forces', '3D'],
      ['03', 'Buoyancy & stability', '3D'],
      [null, 'Rigid-body motion of fluids', '3D'],
    ],
  ],
  [
    'B · Equations of motion',
    [
      ['04', 'Kinematics & potential flow', '3D'],
      [null, 'Reynolds transport theorem', '3D'],
      ['05', 'Bernoulli & energy', '3D'],
      ['06', 'Momentum equation', '3D'],
      [null, 'Navier–Stokes equations', '3D'],
      ['15', 'Exact Navier–Stokes solutions', '3D'],
      ['16', 'Stream function & superposition', '2D'],
      ['14', 'Dimensional analysis & similarity', '2D'],
    ],
  ],
  [
    'C · Viscous flow',
    [
      ['07', 'Pipe flow & losses', '3D'],
      ['19', 'Parallel pipes', '2D'],
      ['09', 'Boundary layer', '3D'],
      [null, 'Turbulence', '3D'],
      ['10', 'Drag on a sphere', '3D'],
      ['11', 'Airfoil lift', '3D'],
    ],
  ],
  [
    'D · Compressible flow, channels and machines',
    [
      ['12', 'Compressible nozzle', '3D'],
      ['20', 'Oblique shocks', '2D'],
      ['21', 'Uniform channel flow (Manning)', '3D'],
      ['13', 'Open channel & hydraulic jump', '3D'],
      ['17', 'Turbomachinery: Euler head', '3D'],
      ['18', 'Pump & system curves', '2D'],
    ],
  ],
]
const rows = SPEC.flatMap(([, list]) => list)
const QUIZ_PAGE = '08'

/** The groups of lessons: those the spec names, without the overview and the quiz. */
const parts = groups.filter((g) => /^[A-D] · /.test(g.name))
const lessons = parts.flatMap((g) => g.pages)
/** Id of the page with this title. */
const idOf = (title: string) => {
  const page = lessons.find((p) => p.title === title)
  assert.ok(page, `no lesson "${title}"`)
  return page.id
}

test('the lessons are those of the spec, in its order and groups', () => {
  assert.deepEqual(
    parts.map((g) => [g.name, g.pages.map((p) => p.title)]),
    SPEC.map(([name, list]) => [name, list.map(([, title]) => title)]),
  )
  assert.equal(lessons.length, 26)
  // The overview comes first and the quiz last, and there is no other page
  const all = groups.flatMap((g) => g.pages.map((p) => p.id))
  assert.deepEqual(all, ['home', ...lessons.map((p) => p.id), QUIZ_PAGE])
})

test('page ids do not change, and the four new pages take the next free ids', () => {
  const added: string[] = []
  for (const [id, title] of rows)
    if (id) assert.equal(idOf(title), id, title)
    else added.push(idOf(title))
  // 22 pages besides the overview and quiz were numbered up to 23, the quiz among the numbers
  assert.deepEqual(added.sort(), ['24', '25', '26', '27'])
})

test('every lesson is marked at the standard and has a lab: no row of the spec is exempt', () => {
  for (const page of lessons) {
    assert.equal(page.standard, 1, `${page.id} ${page.title}`)
    assert.ok(course.labs.has(page.id), `${page.id} has no lab`)
  }
})

test('the 21 pages with a 3D lab in the spec have one, and the five 2D pages do not', () => {
  const wanted = rows.filter(([, , lab]) => lab === '3D').map(([, title]) => idOf(title))
  assert.equal(wanted.length, 21)
  // A 3D view is drawn by the shared Lab or LabSplit component
  const is3D = (id: string) =>
    /<(Lab|LabSplit)[\s/>]/.test(read(`fluid-mechanics/src/${course.labs.get(id)}.tsx`))
  assert.deepEqual(
    lessons.map((p) => p.id).filter(is3D),
    lessons.map((p) => p.id).filter((id) => wanted.includes(id)),
  )
  assert.equal(coverage('fluid-mechanics', course)['3D labs'], 21)
})

// The quiz is TSX, which the runner cannot load: its two lists are plain values, read from the text
interface Question {
  topic: string
  q: string
  o: string[]
  a: number
  why: string
}
function constant<T>(file: string, name: string): T {
  const code = read(file)
  const init = parseSync(file, code)
    .program.body.flatMap((node) => (node.type === 'VariableDeclaration' ? node.declarations : []))
    .find(({ id }) => id.type === 'Identifier' && id.name === name)?.init
  assert.ok(init, `no ${name}`)
  return evaluate<T>(code.slice(init.start, init.end))
}
const QUIZ = 'fluid-mechanics/src/labs/L08Quiz.tsx'

test('the quiz has at least three different questions for every lesson', () => {
  const bank = constant<Question[]>(QUIZ, 'BANK')
  const topics = constant<{ id: string; lesson: string }[]>(QUIZ, 'TOPICS')
  for (const page of lessons) {
    const ids = topics.filter((t) => t.lesson === page.id).map((t) => t.id)
    const questions = new Set(bank.filter((q) => ids.includes(q.topic)).map((q) => q.q))
    assert.ok(questions.size >= 3, `${page.id} ${page.title}: ${questions.size} questions`)
  }
  for (const { topic, q, o, a, why } of bank) {
    assert.ok(
      topics.some((t) => t.id === topic),
      `no lesson for topic ${topic}`,
    )
    assert.ok(Number.isInteger(a) && a >= 0 && a < o.length, q)
    assert.equal(new Set(o).size, o.length, `two options alike: ${q}`)
    assert.ok(why.trim(), q)
  }
})

test('the overview gives the road map of all the lessons and then the key results', () => {
  const html = fillLessons(read('fluid-mechanics/src/content/home.0.html'), groups)
  const [before, results] = html.split(/<h2>Key results<\/h2>/)
  assert.ok(results, 'no "Key results" heading')
  assert.match(before, /<h2>Roadmap<\/h2>/)
  const links = [...before.matchAll(/href="#\/(\w+)"/g)].map((m) => m[1])
  assert.deepEqual(links, [...lessons.map((p) => p.id), QUIZ_PAGE])
  assert.match(results, /\$\$[^$]+\$\$/)
})

test('the catalogue lists the course as live, with its book and what the student needs first', () => {
  const entry = JSON.parse(read('catalogue.json')).courses['fluid-mechanics']
  assert.equal(entry.status, 'live')
  assert.equal(entry.book, 'White, Fluid Mechanics')
  assert.deepEqual([...entry.needs].sort(), ['engineering-mathematics-1', 'engineering-mechanics'])
})
