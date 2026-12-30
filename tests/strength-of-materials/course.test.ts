// Spec 14: the lessons, their order, derivations, labs, quiz and overview (requirements 1 to 6).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseSync } from 'vite'
import { courseProblems, loadCourses } from '../../tools/lessons.ts'
import { read } from '../support/courses.ts'
import { evaluate, groupsIn } from '../support/groups.ts'

const COURSE = 'strength-of-materials'
const all = loadCourses()
const course = all.get(COURSE)!

/** The tables of the spec: page id and title, group by group. New pages take 14 to 17 in the spec's order. */
const SPEC: [string, [string, string][]][] = [
  [
    'A · Stress and strain',
    [
      ['06', 'Tensile test'],
      ['14', 'Stress at a point in space'],
      ['01', "Mohr's circle"],
      ['15', "Generalised Hooke's law"],
      ['07', 'Indeterminate bars'],
    ],
  ],
  [
    'B · Torsion and bending',
    [
      ['08', 'Torsion of shafts'],
      ['09', 'Bending stress & sections'],
      ['10', 'Shear in beams'],
      ['02', 'Beam bending'],
      ['16', 'Curved beams'],
    ],
  ],
  [
    'C · Failure and energy',
    [
      ['11', 'Combined loading'],
      ['05', 'Pressure vessels'],
      ['13', 'Stress concentration'],
      ['12', 'Energy methods & impact'],
      ['03', 'Column buckling'],
      ['17', 'Plastic bending'],
    ],
  ],
]
const LESSONS = SPEC.flatMap(([, pages]) => pages.map(([id]) => id))
const groups = groupsIn(read(`${COURSE}/src/lessons.ts`))

test('the lessons are those of the spec, in its order and groups, between the overview and the quiz', () => {
  const lessonGroups = groups.filter((g) => SPEC.some(([name]) => name === g.name))
  assert.deepEqual(
    lessonGroups.map((g) => [g.name, g.pages.map((p) => [p.id, p.title])]),
    SPEC,
  )
  assert.deepEqual(
    course.pages.map((p) => p.id),
    ['home', ...LESSONS, '04'],
  )
})

test('all 16 lessons are marked at the standard and the lesson checker reports nothing', () => {
  assert.equal(LESSONS.length, 16)
  for (const id of LESSONS) assert.equal(course.pages.find((p) => p.id === id)?.standard, 1, id)
  assert.deepEqual(courseProblems(COURSE, all), [])
})

// "Derive or prove": each item of the tables is named in a derivation block of its page. That the steps are
// right is for a reader; the checker above sees that every block has steps with reasons.
const DERIVE: Record<string, RegExp[]> = {
  '06': [/true strain and true stress/i, /Considère/],
  '14': [/Cauchy/, /symmetry of the stress tensor/i, /eigenvalues/i],
  '01': [/transformation equations/i, /the circle/i, /three-circle/i],
  '15': [/G from E/, /K from E/, /bounds on ν from strain energy/i],
  '07': [/compatibility/i, /temperature/i],
  '08': [/torque, stress and twist/i, /thin closed tube/i],
  '09': [/plane sections/i, /unsymmetric bending/i],
  '10': [/shear formula/i, /q=\\frac\{VQ\}\{I\}/, /shear centre of a channel/i],
  '02': [/deflection equation/i, /superposition/i, /Macaulay/],
  '16': [/neutral axis of a curved beam/i, /hook section/i],
  '11': [/superpose/i, /kern of a rectangle/i],
  '05': [/thin cylinder/i, /Lamé/],
  '13': [/cos 2θ/, /factor of three/i],
  '12': [/reciprocity/i, /Castigliano/, /falling weight/i],
  '03': [/four end conditions/i, /secant formula/i],
  '17': [/shape factor/i, /hinge/i, /lower bound/i, /upper bound/i],
}

test('every "derive or prove" item has a derivation block on its page', () => {
  assert.deepEqual(Object.keys(DERIVE).sort(), [...LESSONS].sort())
  for (const [id, items] of Object.entries(DERIVE)) {
    const blocks = (course.text(id, 0) + course.text(id, 1)).match(
      /<details class="deriv">[\s\S]*?<\/details>/g,
    )
    assert.ok(blocks, `${id}: no derivation`)
    for (const item of items)
      assert.ok(
        blocks.some((b) => item.test(b)),
        `${id}: ${item}`,
      )
  }
})

test('13 pages have a 3D lab, the three the tables call 2D have a 2D lab', () => {
  const flat = ['07', '13', '12']
  const solid = LESSONS.filter((id) => !flat.includes(id))
  assert.equal(solid.length, 13)
  for (const id of LESSONS) {
    const lab = course.labs.get(id)
    assert.ok(lab, `${id}: no lab`)
    const code = read(`${COURSE}/src/${lab}.tsx`)
    assert.equal(/<(Lab|LabSplit)[\s/>]/.test(code), solid.includes(id), `${id}: 3D`)
    if (flat.includes(id)) assert.match(code, /<Lab2D[\s/>]/, id)
  }
})

test('each lab has a "Try this" with three experiments', () => {
  for (const id of LESSONS) {
    const list = course.text(id, 0).match(/<h3>Try this<\/h3>\s*<ol>([\s\S]*?)<\/ol>/)
    assert.ok(list, `${id}: no "Try this"`)
    assert.equal(list[1].match(/<li>/g)?.length, 3, id)
  }
})

/** The value of a top-level `const` of the quiz, which cannot be loaded because it is TSX. */
function quizValue<T>(name: string): T {
  const code = read(`${COURSE}/src/labs/L04Quiz.tsx`)
  const init = parseSync('L04Quiz.tsx', code)
    .program.body.flatMap((node) => (node.type === 'VariableDeclaration' ? node.declarations : []))
    .find(({ id }) => id.type === 'Identifier' && id.name === name)?.init
  assert.ok(init, `no ${name}`)
  return evaluate<T>(code.slice(init.start, init.end))
}

test('the quiz has at least three different questions for every lesson', () => {
  const bank = quizValue<{ topic: string; q: string; o: string[]; a: number; why: string }[]>('BANK')
  const topics = quizValue<{ id: string; lesson: string }[]>('TOPICS')
  assert.deepEqual(topics.map((t) => t.lesson).sort(), [...LESSONS].sort())
  for (const { id, lesson } of topics)
    assert.ok(bank.filter((q) => q.topic === id).length >= 3, `lesson ${lesson}: fewer than 3 questions`)
  assert.equal(new Set(bank.map((q) => q.q)).size, bank.length, 'a question is repeated')
  for (const q of bank) {
    const known = topics.some((t) => t.id === q.topic)
    assert.ok(known, `unknown topic ${q.topic}`)
    assert.ok(q.o[q.a] && new Set(q.o).size === q.o.length && q.why, q.q)
  }
})

test('the overview gives the road map and a key result of every lesson', () => {
  const home = read(`${COURSE}/src/content/home.0.html`)
  assert.ok(home.includes('{{roadmap}}'))
  const results: Record<string, string> = {
    '06': String.raw`\frac{d\sigma}{d\varepsilon}=\sigma`,
    '14': String.raw`\mathbf t=\boldsymbol\sigma\mathbf n`,
    '01': String.raw`\sigma_{avg}\pm R`,
    '15': String.raw`G=\frac{E}{2(1+\nu)}`,
    '07': String.raw`-E\alpha\Delta T`,
    '08': String.raw`\frac{T\rho}{J}`,
    '09': String.raw`-\frac{My}{I}`,
    '10': String.raw`\frac{VQ}{It}`,
    '02': String.raw`EI\,y''=M`,
    '16': String.raw`\frac{M(R-r)}{Aer}`,
    '11': String.raw`\sqrt{\sigma^2+3\tau^2}`,
    '05': String.raw`A\mp\frac{B}{r^2}`,
    '13': String.raw`\sigma_{max}=3\sigma`,
    '12': String.raw`\frac{\partial U}{\partial P_i}`,
    '03': String.raw`\frac{\pi^2EI}{(KL)^2}`,
    '17': String.raw`M_p=\sigma_YZ_p`,
  }
  for (const id of LESSONS) assert.ok(home.includes(results[id]), `${id}: ${results[id]}`)
})
