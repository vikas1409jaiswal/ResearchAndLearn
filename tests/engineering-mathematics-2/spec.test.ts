// Spec 12: what the requirements and the definition of done ask of the course as a whole.
// The general shape of a lesson, the sliders, the quiz formulas and the links are checked in tests/project/.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { QUIZ } from '../../engineering-mathematics-2/src/quiz.ts'
import { loadCourse } from '../../tools/lessons.ts'
import { list, read } from '../support/courses.ts'
import { groupsIn } from '../support/groups.ts'

const COURSE = 'engineering-mathematics-2'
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

/** The tables of the spec: name of each lesson, kind of lab, then what "Derive or prove" lists for it. */
const SPEC: { name: RegExp; lab: '2D' | '3D'; derive: [string, RegExp][] }[] = [
  {
    name: /Analytic functions/,
    lab: '3D',
    derive: [
      ['Cauchy–Riemann equations', /equations are necessary|Cauchy.Riemann/i],
      ['harmonic conjugates', /harmonic conjugate/i],
    ],
  },
  {
    name: /Contour integration/,
    lab: '3D',
    derive: [
      ["Cauchy's theorem", /Cauchy's theorem/],
      ['integral formula', /integral formula/i],
      ['residue theorem', /residue theorem/i],
    ],
  },
  {
    name: /Conformal mapping/,
    lab: '3D',
    derive: [
      ['angle preservation', /angles are preserved|angle preservation/i],
      ['bilinear maps', /bilinear/i],
    ],
  },
  {
    name: /Probability and Bayes/,
    lab: '2D',
    derive: [
      ['axioms', /axioms/i],
      ['conditional probability', /conditional probability/i],
    ],
  },
  {
    name: /Random variables/,
    lab: '3D',
    derive: [
      ['expectation', /expectation/i],
      ['variance', /variance/i],
      ['transforms of variables', /transform/i],
    ],
  },
  {
    name: /Limit theorems/,
    lab: '3D',
    derive: [
      ['Chebyshev', /Chebyshev/],
      ['law of large numbers', /law of large numbers/i],
      ['central limit theorem', /central limit/i],
    ],
  },
  {
    name: /Estimation and testing/,
    lab: '2D',
    derive: [
      ['maximum likelihood', /maximum likelihood/i],
      ['Cramér–Rao bound', /Cramér.Rao/],
      ['t and F tests', /\bt and F\b/],
      ['χ² test', /χ²/],
    ],
  },
  {
    name: /Regression and random processes/,
    lab: '3D',
    derive: [
      ['least squares', /normal equations|least squares/i],
      ['Markov chains', /distribution evolves|Markov/i],
      ['Poisson process', /Poisson/],
    ],
  },
  {
    name: /Roots of equations/,
    lab: '3D',
    derive: [
      ['order of bisection', /bisection/i],
      ['order of the secant method', /secant/i],
      ["order of Newton's method", /Newton's method converges/],
    ],
  },
  {
    name: /Interpolation and quadrature/,
    lab: '2D',
    derive: [
      ['interpolation error', /interpolation error/i],
      ['Simpson rule', /Simpson/],
      ['Gauss rule', /Gauss/],
    ],
  },
  {
    name: /Numerical linear algebra/,
    lab: '3D',
    derive: [
      ['condition number', /error bound|condition number/i],
      ['convergence of iterations', /iteration converges/i],
      ['Jacobi convergence', /Jacobi/],
    ],
  },
  {
    name: /Numerical differential equations/,
    lab: '3D',
    derive: [
      ['Runge–Kutta order conditions', /order conditions/i],
      ['stability regions', /stability functions|stability region/i],
      ['stiffness', /stable for every|stiff/i],
    ],
  },
  {
    name: /Finite differences/,
    lab: '3D',
    derive: [
      ['von Neumann analysis, heat', /von Neumann.*heat/i],
      ['von Neumann analysis, advection', /von Neumann.*upwind/i],
      ['CFL condition', /Courant/],
    ],
  },
]

test('the 13 lessons stand in the order and groups of the spec, all marked at the standard', () => {
  assert.deepEqual(
    lessonGroups.map((g) => [g.name, g.pages.length]),
    [
      ['A · Complex analysis', 3],
      ['B · Probability and statistics', 5],
      ['C · Numerical methods', 5],
    ],
  )
  SPEC.forEach(({ name }, i) => {
    const title = raw(lessons[i].id).match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? ''
    assert.match(title, name, `lesson ${i + 1}`)
    assert.equal(lessons[i].standard, 1, `lesson ${i + 1} is not marked`)
  })
})

test('10 lessons have a 3D lab and Bayes, intervals and Runge a 2D one, as the tables say', () => {
  const kinds = lessons.map((page) => {
    const file = course.labs.get(page.id)
    assert.ok(file, `${page.id}: no lab`)
    return /<(Lab|LabSplit)[\s/>]/.test(read(`${COURSE}/src/${file}.tsx`)) ? '3D' : '2D'
  })
  assert.deepEqual(
    kinds,
    SPEC.map((s) => s.lab),
  )
  assert.equal(kinds.filter((k) => k === '3D').length, 10)
})

test('every 3D lab names its axes or parts and has a text readout of its numbers', () => {
  SPEC.forEach(({ lab }, i) => {
    if (lab !== '3D') return
    const { id } = lessons[i]
    const code = read(`${COURSE}/src/${course.labs.get(id)}.tsx`)
    assert.match(code, /<(Axes|Label)\b/, `${id}: no axes or labels`)
    assert.match(code, /\breadout=/, `${id}: no readout`)
  })
})

test('every lesson has three "Try this" experiments beside its lab', () => {
  for (const { id } of lessons) {
    const experiments = raw(id).match(/<h3>Try this<\/h3>\s*<ol>([\s\S]*?)<\/ol>/)?.[1] ?? ''
    assert.ok((experiments.match(/<li>/g)?.length ?? 0) >= 3, id)
  }
})

SPEC.forEach(({ derive }, i) => {
  test(`lesson ${i + 1}: everything under "Derive or prove" is a derivation with steps`, () => {
    const found = [
      ...part(lessons[i].id, 'derivation').matchAll(
        /<details class="deriv">\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g,
      ),
    ].map(([, summary, body]) => ({
      summary,
      steps: /<ol class="steps">/.test(body) ? (body.match(/<li>/g)?.length ?? 0) : 0,
    }))
    const missing = derive
      .filter(([, title]) => !found.some((d) => title.test(d.summary) && d.steps >= 2))
      .map(([item]) => item)
    assert.deepEqual(missing, [])
  })
})

test('lesson 12 says what a stiff problem is, in its definitions or derivation', () => {
  // "Derive or prove: ... stiffness". A heading that names it is not an account of it.
  const text = (part('12', 'definitions') + part('12', 'derivation')).replace(/<h2>[\s\S]*?<\/h2>/g, '')
  assert.match(text, /stiff/i)
})

test('lesson 07 says what O and E are in the χ² test it uses', () => {
  // Lesson standard, part 3: every symbol with its meaning
  if (raw('07').includes('(O-E)^2')) assert.match(raw('07'), /observed|expected (count|number|frequenc)/i)
})

test('the Markov theorem for "some power of P" is either proved in that case or stated as unproved', () => {
  // The proof given assumes every entry of P itself is positive; the theorem asks only for a power of P
  const deriv = part('08', 'derivation').match(/How the distribution evolves[\s\S]*?<\/details>/)?.[0] ?? ''
  assert.ok(deriv, 'no derivation')
  assert.match(deriv, /stated|some power|a power of|P\^m|P\^r/i)
})

test('the concept quiz has at least three questions for each of the 13 lessons, and no others', () => {
  const ids = lessons.map((p) => p.id)
  for (const id of ids) assert.ok(QUIZ.filter((q) => q.lesson === id).length >= 3, `lesson ${id}`)
  assert.deepEqual(
    QUIZ.filter((q) => !ids.includes(q.lesson!)),
    [],
  )
  assert.equal(new Set(QUIZ.map((q) => q.id)).size, QUIZ.length, 'a question id is used twice')
  for (const q of QUIZ) assert.equal(new Set(q.o).size, q.o.length, `${q.id}: an option appears twice`)
  assert.equal(groups.flatMap((g) => g.pages).at(-1)?.title, 'Concept quiz')
})

test('the overview page gives the road map and the key results', () => {
  assert.match(raw('home'), /\{\{roadmap\}\}/)
  assert.match(raw('home'), /Key results[\s\S]*\$[^$]+\$/)
})

test('the catalogue has the course in all four branches, and the courses that need it say so', () => {
  const catalogue = JSON.parse(read('catalogue.json'))
  assert.deepEqual(catalogue.courses[COURSE].needs, ['engineering-mathematics-1'])
  for (const branch of ['Mechanical', 'Electrical', 'Electronics', 'Computer Science'])
    assert.ok(catalogue.orders[branch].includes(COURSE), branch)
  for (const other of [
    'finite-element-method',
    'operations-research',
    'communication-systems',
    'machine-learning',
    'artificial-intelligence',
  ])
    assert.ok(catalogue.courses[other].needs.includes(COURSE), other)
})
