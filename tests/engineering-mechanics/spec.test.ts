// Spec 13: what the requirements and the definition of done ask of the course as a whole.
// The general shape of a lesson, the sliders, the quiz formulas and the links are checked in tests/project/.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadCourse } from '../../tools/lessons.ts'
import { list, read } from '../support/courses.ts'
import { evaluate, groupsIn } from '../support/groups.ts'

const COURSE = 'engineering-mechanics'
const course = loadCourse(COURSE)
const groups = groupsIn(read(`${COURSE}/src/lessons.ts`))
const lessonGroups = groups.filter((g) => /^[ABC] ·/.test(g.name))
const lessons = lessonGroups.flatMap((g) => g.pages)

/** The text of a page as it is written, both sides of the lab. */
const raw = (id: string): string =>
  [0, 1]
    .map((side) => `${id}.${side}.html`)
    .filter((file) => list(`${COURSE}/src/content`).includes(file))
    .map((file) => read(`${COURSE}/src/content/${file}`).replaceAll('\r\n', '\n'))
    .join('\n')

const part = (id: string, name: string): string =>
  raw(id).match(new RegExp(`<section data-part="${name}">[\\s\\S]*?</section>`))?.[0] ?? ''

/** The derivation blocks of a page: their whole text and how many steps they have. */
const derivations = (id: string) =>
  [...part(id, 'derivation').matchAll(/<details class="deriv">([\s\S]*?)<\/details>/g)].map(([, body]) => ({
    body,
    steps: /<ol class="steps">/.test(body) ? (body.match(/<li>/g)?.length ?? 0) : 0,
  }))

/** The tables of the spec: page id, name, kind of lab, then what "Derive or prove" lists. */
const SPEC: { id: string; name: RegExp; lab: '2D' | '3D'; derive: [string, RegExp][] }[] = [
  {
    id: '07',
    name: /Resultant/i,
    lab: '3D',
    derive: [
      ["Varignon's theorem", /Varignon/],
      ['reduction to a wrench', /wrench/i],
    ],
  },
  {
    id: '01',
    name: /Equilibrium of a particle/i,
    lab: '3D',
    derive: [
      ["Lami's theorem from the sine rule", /Lami[\s\S]*sine rule/i],
      ['three-force body theorem', /concurrent/i],
    ],
  },
  {
    id: '16',
    name: /rigid.body/i,
    lab: '3D',
    derive: [
      ['six scalar equations', /\\sum_i\\mathbf r_i\\times\\mathbf F_i/],
      ['static determinacy', /rank/i],
    ],
  },
  {
    id: '06',
    name: /Truss/i,
    lab: '3D',
    derive: [['m + r = 2j is necessary, not sufficient', /m\+r=2j[\s\S]*Not sufficient/]],
  },
  {
    id: '04',
    name: /Beams/i,
    lab: '2D',
    derive: [['dV/dx = −w and dM/dx = V from an element', /differential relations/i]],
  },
  {
    id: '02',
    name: /Friction/i,
    lab: '3D',
    derive: [
      ['friction cone', /cone/i],
      ['tip or slip', /Tip or slide|tip or slip/i],
      ['wedge self-locking', /wedge/i],
      ['screw self-locking', /screw/i],
    ],
  },
  {
    id: '09',
    name: /Belt/i,
    lab: '3D',
    derive: [
      ['T1/T2 from a belt element', /element/i],
      ['V-belt form', /V-belt/i],
    ],
  },
  {
    id: '08',
    name: /Centroid/i,
    lab: '3D',
    derive: [
      ['Pappus–Guldinus', /Pappus/],
      ['parallel-axis theorem', /Parallel-axis/i],
      ['principal axes as an eigenproblem', /Principal axes/i],
    ],
  },
  {
    id: '10',
    name: /Virtual work/i,
    lab: '2D',
    derive: [
      ['principle of virtual work', /\\delta U=/],
      ['stability from the potential energy', /stable/i],
    ],
  },
  {
    id: '03',
    name: /Projectile/i,
    lab: '3D',
    derive: [
      ['range', /Level ground/i],
      ['envelope parabola', /reached|envelope/i],
    ],
  },
  {
    id: '11',
    name: /Curvilinear/i,
    lab: '3D',
    derive: [
      ['normal–tangential', /Tangent and normal/i],
      ['polar', /Polar/i],
      ['spherical', /Spherical/i],
    ],
  },
  {
    id: '17',
    name: /Work, energy/i,
    lab: '3D',
    derive: [
      ['work–energy theorem', /work.energy theorem/i],
      ['potential gives path independence', /potential gives path independence/i],
      ['path independence gives a potential', /independence gives a potential/i],
    ],
  },
  {
    id: '12',
    name: /Impact/i,
    lab: '3D',
    derive: [
      ['impulse–momentum', /Impulse/i],
      ['energy loss in terms of e', /Energy lost/i],
    ],
  },
  {
    id: '18',
    name: /Central.force/i,
    lab: '3D',
    derive: [
      ['first law', /shape of the orbit/i],
      ['second law', /equal areas/i],
      ['third law', /third law/i],
    ],
  },
  {
    id: '13',
    name: /Slider.crank/i,
    lab: '2D',
    derive: [
      ['relative velocity and acceleration', /Relative velocity and acceleration/i],
      ['instantaneous centre', /Finding the centre|instantaneous cent/i],
    ],
  },
  {
    id: '19',
    name: /Rotating frames/i,
    lab: '3D',
    derive: [
      ['transport theorem', /transport theorem/i],
      ['five-term acceleration', /Five terms/i],
    ],
  },
  {
    id: '14',
    name: /Rolling/i,
    lab: '3D',
    derive: [
      ['rolling condition', /a=R\\alpha/],
      ['friction needed for rolling', /\\mu\\ge/],
    ],
  },
  {
    id: '20',
    name: /Rotation in space|Three-dimensional rotation/i,
    lab: '3D',
    derive: [
      ["Euler's equations", /Euler/],
      ['intermediate-axis instability', /middle axis is unstable|intermediate/i],
    ],
  },
  {
    id: '15',
    name: /Vibration/i,
    lab: '2D',
    derive: [
      ['free response', /Free vibration/i],
      ['forced response', /forced response/i],
    ],
  },
  {
    id: '21',
    name: /Lagrange/i,
    lab: '3D',
    derive: [
      ["Lagrange's equations", /Lagrange’s equations/],
      ['ignorable coordinates and conserved momenta', /ignorable/i],
    ],
  },
]

const labFile = (id: string): string => {
  const file = course.labs.get(id)
  assert.ok(file, `${id}: no lab`)
  return read(`${COURSE}/src/${file}.tsx`)
}

test('the 20 lessons stand in the order and groups of the spec, all marked at the standard', () => {
  assert.deepEqual(
    lessonGroups.map((g) => [g.name, g.pages.length]),
    [
      ['A · Statics', 9],
      ['B · Particle dynamics', 5],
      ['C · Rigid-body dynamics', 6],
    ],
  )
  // New rows of the tables, top to bottom, take the next free ids after 15: 16 to 21
  assert.deepEqual(
    lessons.map((p) => p.id),
    SPEC.map((s) => s.id),
  )
  SPEC.forEach(({ id, name }, i) => {
    assert.match(raw(id).match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '', name, id)
    assert.equal(lessons[i].standard, 1, `${id} is not marked`)
  })
})

test('the course is the overview, the 20 lessons and the quiz', () => {
  const ids = groups.flatMap((g) => g.pages).map((p) => p.id)
  assert.deepEqual(ids, ['home', ...SPEC.map((s) => s.id), '05'])
})

test('16 lessons have a 3D lab and four (beams, virtual work, slider–crank, vibration) a 2D one', () => {
  const kinds = SPEC.map(({ id }) => [id, /<(Lab|LabSplit)[\s/>]/.test(labFile(id)) ? '3D' : '2D'])
  assert.deepEqual(
    kinds,
    SPEC.map((s) => [s.id, s.lab]),
  )
  assert.equal(kinds.filter(([, kind]) => kind === '3D').length, 16)
})

test('every 3D lab has a text readout of its numbers', () => {
  const missing = SPEC.filter((s) => s.lab === '3D' && !/\breadout=/.test(labFile(s.id))).map((s) => s.id)
  assert.deepEqual(missing, [])
})

test('every 3D lab has labelled axes or parts (lesson standard, labs)', () => {
  const labelled = /<(Axes|Label)\b|<Vector\b[^>]*\slabel=/
  const missing = SPEC.filter((s) => s.lab === '3D' && !labelled.test(labFile(s.id))).map((s) => s.id)
  assert.deepEqual(missing, [])
})

test('every lesson has three "Try this" experiments beside its lab', () => {
  for (const { id } of SPEC) {
    const experiments = raw(id).match(/<h3>Try this<\/h3>\s*<ol>([\s\S]*?)<\/ol>/)?.[1] ?? ''
    assert.ok((experiments.match(/<li>/g)?.length ?? 0) >= 3, id)
  }
})

for (const { id, derive } of SPEC)
  test(`page ${id}: what "Derive or prove" lists is derived step by step`, () => {
    const found = derivations(id)
    const missing = derive
      .filter(([, title]) => !found.some((d) => title.test(d.body) && d.steps >= 2))
      .map(([item]) => item)
    assert.deepEqual(missing, [])
  })

test('page 03: motion with quadratic drag is set up and said to be solved numerically', () => {
  const text = part('03', 'derivation')
  assert.match(text, /quadratic drag/i)
  assert.match(text, /Runge.Kutta|numerically/i)
})

test('page 06: the method of joints and the method of sections are derived step by step', () => {
  // "Derive or prove: method of joints and of sections"; a bold sentence in a paragraph is not a derivation
  const found = derivations('06').filter((d) => d.steps >= 2)
  for (const method of [/method of joints/i, /method of sections/i])
    assert.ok(
      found.some((d) => method.test(d.body)),
      `no derivation for the ${method.source}`,
    )
})

test('page 14: the race of rolling shapes is derived, naming the shapes that race', () => {
  const text = part('14', 'derivation')
  for (const shape of [/hoop|ring/i, /cylinder|disc/i, /sphere|\bball\b/i]) assert.match(text, shape)
})

interface Question {
  topic: string
  q: string
  o: string[]
  a: number
}

test('the quiz has at least three questions for each of the 20 lessons', () => {
  // The bank is in a TSX file, which the runner cannot import: its two literals are evaluated from the text
  const code = read(`${COURSE}/src/labs/L05Quiz.tsx`).replaceAll('\r\n', '\n')
  const literal = (from: string, to: string) => code.slice(code.indexOf(from) + from.length, code.indexOf(to))
  const bank = evaluate<Question[]>(literal('const BANK: Q[] = ', '\nconst TOPICS'))
  const topics = evaluate<{ id: string; lesson: string }[]>(literal('const TOPICS = ', '\nexport default'))
  assert.deepEqual(topics.map((t) => t.lesson).sort(), SPEC.map((s) => s.id).sort())
  for (const { id, lesson } of topics)
    assert.ok(bank.filter((q) => q.topic === id).length >= 3, `lesson ${lesson}`)
  for (const q of bank) {
    assert.ok(
      topics.some((t) => t.id === q.topic),
      `unknown topic ${q.topic}`,
    )
    assert.equal(new Set(q.o).size, q.o.length, `an option appears twice: ${q.q}`)
    assert.ok(q.a >= 0 && q.a < q.o.length, q.q)
  }
  assert.equal(new Set(bank.map((q) => q.q)).size, bank.length, 'a question is asked twice')
  const sub = groups.flatMap((g) => g.pages).at(-1)?.sub ?? ''
  assert.ok(sub.startsWith(`${bank.length} questions`), `the menu says "${sub}", the bank has ${bank.length}`)
})

test('the overview page gives the road map and the key results', () => {
  const home = raw('home')
  assert.match(home, /\{\{roadmap\}\}/)
  const results = home.slice(home.indexOf('Key results'))
  assert.ok(home.includes('Key results'))
  // One from each group: statics, particles, rigid bodies
  assert.match(results, /\\sum\\mathbf F=\\mathbf 0/)
  assert.match(results, /T=2\\pi\\sqrt\{a\^3\/\\mu\}/)
  assert.match(results, /\\sum M_G=I_G\\alpha/)
})
