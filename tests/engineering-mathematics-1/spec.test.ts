// Spec 11: what the requirements and the definition of done ask of the course as a whole.
// The general shape of a lesson, the sliders, the quiz formulas and the links are checked in tests/project/.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { QUIZ } from '../../engineering-mathematics-1/src/quiz.ts'
import { loadCourse } from '../../tools/lessons.ts'
import { list, read } from '../support/courses.ts'
import { groupsIn } from '../support/groups.ts'

const COURSE = 'engineering-mathematics-1'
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

/** The tables of the spec: the name of each lesson, then what "Derive or prove" lists for it. */
const SPEC: { group: string; name: RegExp; derive: [string, RegExp][] }[] = [
  {
    group: 'A · Calculus',
    name: /Limits, series and Taylor's theorem/,
    derive: [
      ['mean-value theorem', /mean-value/i],
      ['Taylor remainder', /Taylor/],
      ['convergence tests', /ratio|comparison|integral test|convergence test/i],
    ],
  },
  {
    group: 'A · Calculus',
    name: /Multivariable calculus/,
    derive: [
      ['gradient', /gradient/i],
      ['Hessian test', /Hessian/],
      ['Lagrange multipliers', /Lagrange multiplier/],
    ],
  },
  {
    group: 'A · Calculus',
    name: /Multiple integrals/,
    derive: [['change of variables and the Jacobian', /Jacobian|change of variables|area factor|\|J\|/i]],
  },
  {
    group: 'A · Calculus',
    name: /Vector calculus/,
    derive: [
      // not the derivation that only uses Green's theorem to reach Stokes'
      ["Green's theorem", /^(?!.*Stokes).*Green/],
      ["Stokes' theorem", /Stokes/],
      ["Gauss's theorem", /Gauss/],
    ],
  },
  {
    group: 'B · Linear algebra',
    name: /Linear systems/,
    derive: [
      ['elimination and LU', /elimination.*LU/i],
      ['rank–nullity theorem', /rank.nullity/i],
    ],
  },
  {
    group: 'B · Linear algebra',
    name: /Eigenvalues and diagonalisation/,
    derive: [
      ['spectral theorem', /spectral/i],
      ['Cayley–Hamilton theorem', /Cayley.Hamilton/],
    ],
  },
  {
    group: 'B · Linear algebra',
    name: /Singular value decomposition/,
    derive: [
      ['existence proof', /existence/i],
      ['best low-rank approximation', /best approximation|low.rank|rank k/i],
    ],
  },
  {
    group: 'C · Differential equations',
    name: /First- and second-order.*equations/,
    derive: [
      ['existence (Picard)', /Picard/],
      ['uniqueness', /uniqueness/i],
      ['Wronskian', /Wronskian/],
    ],
  },
  {
    group: 'C · Differential equations',
    name: /Systems and (the )?phase plane/,
    derive: [
      ['matrix exponential', /matrix exponential/i],
      ['classification of equilibria', /classif|equilibri|trace and determinant/i],
    ],
  },
  {
    group: 'C · Differential equations',
    name: /Laplace transform/,
    derive: [
      ['operational rules', /derivative|shift|operational/i],
      ['convolution theorem', /convolution/i],
    ],
  },
  {
    group: 'C · Differential equations',
    name: /Fourier series and transform/,
    derive: [
      ['convergence', /convergence/i],
      ['Parseval', /Parseval/],
    ],
  },
  {
    group: 'C · Differential equations',
    name: /Partial differential equations/,
    derive: [
      ['heat equation by separation', /heat/i],
      ['wave equation by separation', /wave equation|membrane/i],
      ['Laplace equation by separation', /Laplace/],
      ["d'Alembert solution", /d.Alembert/],
    ],
  },
  {
    group: 'C · Differential equations',
    name: /Special functions/,
    derive: [
      ['Bessel by series', /Bessel.*series/i],
      ['Legendre by series', /Legendre.*series/i],
      ['orthogonality of Legendre', /orthogonality.*Legendre/i],
      ['orthogonality of Bessel', /orthogonality.*Bessel/i],
    ],
  },
]

test('the 13 lessons stand in the order and groups of the spec, all marked at the standard', () => {
  assert.deepEqual(
    lessonGroups.map((g) => [g.name, g.pages.length]),
    [
      ['A · Calculus', 4],
      ['B · Linear algebra', 3],
      ['C · Differential equations', 6],
    ],
  )
  assert.deepEqual(
    lessonGroups.flatMap((g) => g.pages.map(() => g.name)),
    SPEC.map((s) => s.group),
  )
  SPEC.forEach(({ name }, i) => {
    const title = raw(lessons[i].id).match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? ''
    assert.match(title, name, `lesson ${i + 1}`)
    assert.equal(lessons[i].standard, 1, `lesson ${i + 1} is not marked`)
  })
})

test('lesson 1 has a 2D lab and each of the other 12 a 3D lab', () => {
  const kinds = lessons.map((page) => {
    const file = course.labs.get(page.id)
    assert.ok(file, `${page.id}: no lab`)
    // LabSplit is a 3D view beside a plot
    return /<(Lab|LabSplit)[\s/>]/.test(read(`${COURSE}/src/${file}.tsx`)) ? '3D' : '2D'
  })
  assert.deepEqual(kinds, ['2D', ...Array(12).fill('3D')])
})

test('every 3D lab names its axes or parts and has a text readout of its numbers', () => {
  for (const page of lessons.slice(1)) {
    const code = read(`${COURSE}/src/${course.labs.get(page.id)}.tsx`)
    assert.match(code, /<(Axes|Label)\b/, `${page.id}: no axes or labels`)
    assert.match(code, /\breadout=/, `${page.id}: no readout`)
  }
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
      ...raw(lessons[i].id).matchAll(
        /<details class="deriv"><summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g,
      ),
    ].map(([, summary, body]) => ({ summary, steps: body.match(/<li>/g)?.length ?? 0 }))
    const missing = derive
      .filter(([, title]) => !found.some((d) => title.test(d.summary) && d.steps >= 2))
      .map(([item]) => item)
    assert.deepEqual(missing, [])
  })
})

test('the classification of equilibria covers a repeated eigenvalue (T² = 4Δ)', () => {
  // λ = (T ± √(T² − 4Δ))/2: T² = 4Δ is the case between node and spiral, and the lab can show it
  // (b = c = 0, a = d gives T² = 4a² = 4Δ)
  const part = raw('09').match(/<section data-part="derivation">[\s\S]*?<\/section>/)?.[0] ?? ''
  assert.match(part, /T\^2\s*(=|\\le|\\ge)\s*4|repeated|\bstar\b|degenerate|improper/i)
})

test('the best approximation in the 2-norm is not claimed to be unique', () => {
  // A = diag(2, 1), k = 1: A_1 = diag(2, 0) leaves diag(0, 1), norm 1 = σ₂.
  // B = diag(1.5, 0) also has rank 1 and leaves diag(0.5, 1), norm max(0.5, 1) = 1.
  // So σ₁ > σ₂ does not make the closest matrix of rank 1 unique in the 2-norm.
  const norm = (diagonal: number[]) => Math.max(...diagonal.map(Math.abs))
  assert.equal(norm([2 - 2, 1 - 0]), norm([2 - 1.5, 1 - 0]))
  assert.doesNotMatch(raw('07'), /for a unique \$A_k\$/)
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

test('the overview page gives the road map', () => {
  assert.match(raw('home'), /\{\{roadmap\}\}/)
})

test('the overview page gives the key results', () => {
  assert.match(raw('home'), /class="key"|\$[^$]+\$/)
})

test('the catalogue has the course in all four branches, and the courses that need it say so', () => {
  const catalogue = JSON.parse(read('catalogue.json'))
  assert.deepEqual(catalogue.courses[COURSE].needs, [])
  for (const branch of ['Mechanical', 'Electrical', 'Electronics', 'Computer Science'])
    assert.ok(catalogue.orders[branch].includes(COURSE), branch)
  for (const other of [
    'engineering-mathematics-2',
    'engineering-mechanics',
    'thermodynamics',
    'fluid-mechanics',
    'materials-science',
    'basic-electrical-circuits',
    'electromagnetics',
    'control-systems',
    'signals-and-systems',
    'semiconductor-devices',
    'machine-learning',
    'computer-graphics',
  ])
    assert.ok(catalogue.courses[other].needs.includes(COURSE), other)
})
