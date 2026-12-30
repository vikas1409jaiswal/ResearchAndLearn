// Spec 15: the lesson list, the 3D labs, the quiz and the overview, as the spec's tables give them
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseSync } from 'vite'
import { fillLessons } from '../../shared/src/courseText.ts'
import { coverage, loadCourse } from '../../tools/lessons.ts'
import { read } from '../support/courses.ts'
import { evaluate, groupsIn } from '../support/groups.ts'

const groups = groupsIn(read('thermodynamics/src/lessons.ts'))
const course = loadCourse('thermodynamics')

// null: a new page, whose id is the next free one (19 to 22)
const SPEC: [string, [string | null, string][]][] = [
  [
    'A · Properties and the first law',
    [
      ['10', 'Phase change & quality'],
      ['01', 'Ideal-gas processes'],
      ['07', 'Real gas: van der Waals'],
      [null, 'First law for control volumes'],
      ['15', 'Filling a rigid tank'],
    ],
  ],
  [
    'B · The second law',
    [
      [null, "Carnot's theorem and absolute temperature"],
      ['05', 'Second law & lost work'],
      [null, 'Exergy'],
      ['11', 'Nozzle & choking'],
      ['12', 'Isentropic efficiency'],
    ],
  ],
  [
    'C · Cycles',
    [
      ['02', 'Heat-engine cycles'],
      ['03', 'Rankine steam cycle'],
      ['09', 'Reheat & regeneration'],
      ['18', 'Turbojet engine'],
      ['06', 'Refrigeration cycle'],
    ],
  ],
  [
    'D · Relations, mixtures and reactions',
    [
      [null, 'Maxwell relations'],
      ['13', 'Joule–Thomson throttling'],
      ['16', 'Ideal-gas mixtures'],
      ['14', 'Psychrometrics'],
      ['08', 'Combustion & flame temperature'],
      ['17', 'Chemical equilibrium'],
    ],
  ],
]

/** The groups of lessons: those the spec names, without the overview and the quiz. */
const parts = groups.filter((g) => /^[A-D] · /.test(g.name))
const lessons = parts.flatMap((g) => g.pages)
const straight = (title: string) => title.replaceAll('’', "'")
/** Id of the page with this title. */
const idOf = (title: string) => lessons.find((p) => straight(p.title) === title)!.id

test('the lessons are those of the spec, in its order and groups', () => {
  assert.deepEqual(
    parts.map((g) => [g.name, g.pages.map((p) => straight(p.title))]),
    SPEC.map(([name, rows]) => [name, rows.map(([, title]) => title)]),
  )
  assert.equal(lessons.length, 21)
  // The overview comes first and the quiz last, and there is no other page
  const all = groups.flatMap((g) => g.pages.map((p) => p.id))
  assert.deepEqual(all, ['home', ...lessons.map((p) => p.id), '04'])
})

test('page ids do not change, and the four new pages take the next free ids', () => {
  const added: string[] = []
  for (const [, rows] of SPEC)
    for (const [id, title] of rows)
      if (id) assert.equal(idOf(title), id, title)
      else added.push(idOf(title))
  assert.deepEqual(added.sort(), ['19', '20', '21', '22'])
})

test('every lesson is marked at the standard and has a lab: no row of the spec is exempt', () => {
  for (const page of lessons) {
    assert.equal(page.standard, 1, `${page.id} ${page.title}`)
    assert.ok(course.labs.has(page.id), `${page.id} has no lab`)
  }
})

test('the ten pages with a 3D lab in the spec have one, and no other page does', () => {
  const wanted = ['10', '01', '07', idOf("Carnot's theorem and absolute temperature"), '11']
  wanted.push('02', '03', '18', idOf('Maxwell relations'), '16')
  const is3D = (id: string) =>
    /<(Lab|LabSplit)[\s/>]/.test(read(`thermodynamics/src/${course.labs.get(id)}.tsx`))
  assert.deepEqual(
    lessons.map((p) => p.id).filter(is3D),
    lessons.map((p) => p.id).filter((id) => wanted.includes(id)),
  )
  assert.equal(coverage('thermodynamics', course)['3D labs'], 10)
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
const QUIZ = 'thermodynamics/src/labs/L04Quiz.tsx'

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
  const html = fillLessons(read('thermodynamics/src/content/home.0.html'), groups)
  const [before, results] = html.split(/<h2>Key results<\/h2>/)
  assert.ok(results, 'no "Key results" heading')
  assert.match(before, /<h2>Roadmap<\/h2>/)
  const links = [...before.matchAll(/href="#\/(\w+)"/g)].map((m) => m[1])
  assert.deepEqual(links, [...lessons.map((p) => p.id), '04'])
  assert.match(results, /\$\$[^$]+\$\$/)
})
