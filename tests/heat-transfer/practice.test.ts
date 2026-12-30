// Spec 09, requirements 1 to 3, 13 and 14: the questions of Heat Transfer
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PRACTICE } from '../../heat-transfer/src/practice.ts'
import { QUIZ } from '../../heat-transfer/src/quiz.ts'
import { type Group, lessonNumbers } from '../../shared/src/course.ts'
import { keyResults } from '../../shared/src/practice/formulas.ts'
import { draw, mark, markNumeric } from '../../shared/src/practice/marking.ts'
import type { NumericProblem, Values } from '../../shared/src/practice/types.ts'
import { read } from '../support/courses.ts'

const LESSONS = ['01', '02', '03', '04', '06', '07', '08', '09', '10', '11', '12', '13', '14']
const numeric = PRACTICE.filter((q): q is NumericProblem => q.kind === 'numeric')
const problem = (id: string): NumericProblem => {
  const found = numeric.find((p) => p.id === id)
  assert.ok(found, `no problem ${id}`)
  return found
}
const typed = (p: NumericProblem, x: number) => `${x} ${p.unit}`.trim()

/** Right answers worked by hand from the textbook equations, at one set of values each. */
const WORKED: [string, Values, number][] = [
  // Series resistances: R = 1/10 + 0.2/0.8 + 0.05/0.04 + 1/25 = 0.1+0.25+1.25+0.04 = 1.64 m²K/W;
  // q'' = 30/1.64 = 18.2927 W/m²
  ['n-wall-flux', { L1: 20, k1: 0.8, L2: 5, k2: 0.04, hi: 10, ho: 25, Ti: 25, To: -5 }, 18.2927],
  // Same wall: Ts,i = Ti - q''/hi = 25 - 1.82927 = 23.1707 °C
  ['n-wall-surface', { L1: 20, k1: 0.8, L2: 5, k2: 0.04, hi: 10, ho: 25, Ti: 25, To: -5 }, 23.1707],
  // Sphere: rc = 2k/h = 0.4/8 = 0.05 m = 50 mm
  ['n-critical-radius', { k: 0.2, h: 8 }, 50],
  // r2 = 50 mm. ln2/(2π·0.05) = 2.206356; 1/(10·2π·0.05) = 0.318310; q' = 100/2.524666 = 39.609 W/m
  ['n-pipe-loss', { r1: 25, t: 25, k: 0.05, h: 10, dT: 100 }, 39.609],
  // Half wall: q L = h (Ts - Tf), Ts = 30 + 1e6·0.02/500 = 70 °C
  ['n-wall-generation', { q: 1, L: 20, h: 500, Tf: 30 }, 70],
  // Rod: q ro²/(4k) = 2e7·1e-4/80 = 25 K
  ['n-rod-rise', { q: 20, r: 10, k: 20 }, 25],
  // m² = 4h/(kD) = 200/0.25 = 800; mL = 28.2843·0.05 = 1.41421; tanh = 0.888386; η = 0.62818
  ['n-fin-efficiency', { h: 50, k: 50, D: 5, L: 50 }, 0.62818],
  // hPkA = 40·(π·0.005)·80·(π·0.005²/4) = π²·1e-4, root π/100, ×100 K = π W.
  // m² = 4·40/(80·0.005) = 400, mL = 20·0.08 = 1.6, tanh = 0.921669; q = 2.8955 W
  ['n-fin-heat', { h: 40, k: 80, D: 5, L: 80, dT: 100 }, 2.8955],
  // τ = ρ c r/(3h) = 2700·900·0.006/150 = 97.2 s
  ['n-time-constant', { r: 6, h: 50 }, 97.2],
  // t = τ ln((200-25)/(75-25)) = 97.2·ln 3.5 = 97.2·1.252763 = 121.769 s
  ['n-cooling-time', { r: 6, h: 50, Ti: 200, Tf: 25, T: 75 }, 121.769],
  // q'' = kΔT/√(παt); √(π·5e-6·120) = 0.0434161; 2000/0.0434161 = 46066 W/m² = 46.066 kW/m²
  ['n-surface-flux', { k: 20, alpha: 5, dT: 100, t: 120 }, 46.066],
  // Re = 4·0.5/1.6e-5 = 125000; Nu = 0.664·353.553·0.71^(1/3) (0.892112) = 209.43; h = Nu·0.026/0.5 = 10.890
  ['n-plate-h', { U: 4, L: 0.5 }, 10.89],
  // hA/(ṁcp) = 1000·π·0.02·5/(0.2·4180) = 0.375789; To = 90 - 70·e^-0.375789 (0.686747) = 41.928 °C
  ['n-outlet', { D: 20, L: 5, h: 1000, m: 0.2, Ts: 90, Ti: 20 }, 41.928],
  // Tf = 313.15 K; Ra = 9.81·40·0.5³/(313.15·1.6e-5·2.25e-5) = 49.05/1.12734e-7 = 4.3509e8
  ['n-rayleigh', { L: 0.5, Ts: 60, Tf: 20 }, 4.3509e8],
  // q ∝ ΔTe³: 200·1.5³ = 675 kW/m²
  ['n-nucleate', { q: 200, a: 10, b: 15 }, 675],
  // A1 F12 = A2 F21: F21 = 1·0.6/4 = 0.15
  ['n-reciprocity', { A1: 1, A2: 4, F: 0.6 }, 0.15],
  // σ(800⁴-400⁴) = 5.67e-8·3.84e11 = 21772.8; denominator 1.25+2-1 = 2.25; q'' = 9676.8 W/m²
  ['n-plates', { T1: 800, T2: 400, e1: 0.8, e2: 0.5 }, 9676.8],
  // Without: 2/0.8 - 1 = 1.5. With: two gaps of 1.25+10-1 = 10.25 each = 20.5. Ratio 13.667
  ['n-shield', { e: 0.8, es: 0.1 }, 13.6667],
  // Counter flow, NTU 2, Cr 0.5: (1-e^-1)/(1-0.5 e^-1) = 0.632121/0.816060 = 0.7746
  ['n-effectiveness', { N: 2, C: 0.5 }, 0.7746],
  // LMTD = 40/ln3 = 36.4096 K; q = 500·10·36.4096 = 182.05 kW
  ['n-lmtd', { U: 500, A: 10, d1: 60, d2: 20 }, 182.048],
]

test('there are 20 numeric problems, each with a worked value here', () => {
  assert.equal(numeric.length, 20)
  assert.deepEqual(numeric.map((p) => p.id).sort(), WORKED.map(([id]) => id).sort())
})

for (const [id, values, expected] of WORKED)
  test(`${id}: the answer agrees with the value worked by hand`, () => {
    const p = problem(id)
    assert.deepEqual(Object.keys(values).sort(), Object.keys(p.ranges).sort())
    for (const [name, v] of Object.entries(values)) {
      const [min, max, step] = p.ranges[name]
      const steps = (v - min) / step
      assert.ok(v >= min && v <= max && Math.abs(steps - Math.round(steps)) < 1e-6, `${name}=${v} is drawn`)
    }
    const got = p.answer(values)
    assert.ok(Math.abs(got / expected - 1) < 1e-3, `${id}: ${got} is not ${expected}`)
    assert.deepEqual(markNumeric(p, values, typed(p, expected)), { correct: true })
  })

/** A repeatable stand-in for Math.random (mulberry32). */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
/** 1000 random draws, then every combination of the ends of the ranges. */
function cases(p: NumericProblem): Values[] {
  const random = seeded(9)
  const drawn = Array.from({ length: 1000 }, () => draw(p, random))
  const corners = Object.entries(p.ranges).reduce<Values[]>(
    (all, [name, [min, max]]) => all.flatMap((v) => [min, max].map((x) => ({ ...v, [name]: x }))),
    [{}],
  )
  return [...drawn, ...corners]
}
const show = (bad: string[], of: number) => `${bad.length} of ${of} draws, for example ${bad.slice(0, 3)}`

for (const p of numeric) {
  test(`${p.id}: every draw has a finite answer, marked right with its unit`, () => {
    for (const values of cases(p)) {
      const x = p.answer(values)
      const at = JSON.stringify(values)
      assert.ok(Number.isFinite(x), `${at}: ${x}`)
      assert.deepEqual(markNumeric(p, values, typed(p, x)), { correct: true }, at)
      // As the solution writes it, to four figures
      assert.deepEqual(markNumeric(p, values, typed(p, Number(x.toPrecision(4)))), { correct: true }, at)
      const shown = [p.text(values), ...p.solution(values)].join(' ')
      assert.doesNotMatch(shown, /NaN|undefined|Infinity/, at)
    }
  })

  for (const [i, mistake] of (p.mistakes ?? []).entries())
    test(`${p.id}: known mistake ${i + 1} is marked wrong and earns its hint in every draw`, () => {
      const all = cases(p)
      const bad = all.flatMap((values) => {
        const verdict = markNumeric(p, values, typed(p, mistake.answer(values)))
        const hinted = 'correct' in verdict && !verdict.correct && verdict.hint === mistake.hint
        return hinted ? [] : [JSON.stringify(values)]
      })
      assert.equal(bad.length, 0, show(bad, all.length))
    })
}

// The draws of the ranges at which a known mistake comes closest to the right answer, worked by hand
const CLOSE: [string, Values, number, string][] = [
  // Without convection: q' = 100/(ln4/(2π·0.05)) = 22.662; right 100/(4.4127+0.1989) = 21.684 (4.5 % apart)
  ['n-pipe-loss', { r1: 20, t: 60, k: 0.05, h: 10, dT: 100 }, 22.662, 'no convection'],
  // Whole fin at base: h π D L ΔT = 2.5133 W; mL = 0.5, η = 0.92423, right 2.3229 W (8 % apart)
  ['n-fin-heat', { h: 20, k: 100, D: 8, L: 50, dT: 100 }, 2.5133, 'whole fin at base temperature'],
  // Parallel flow: (1-e^-1.4)/1.4 = 0.53815; counter flow (1-e^-0.6)/(1-0.4 e^-0.6) = 0.57809 (7 % apart)
  ['n-effectiveness', { N: 1, C: 0.4 }, 0.53815, 'parallel-flow formula'],
  // Arithmetic mean: 200·2·45 = 18.0 kW; LMTD 30/ln2 = 43.281, right 17.312 kW (4 % apart)
  ['n-lmtd', { U: 200, A: 2, d1: 60, d2: 30 }, 18.0, 'arithmetic mean'],
]
for (const [id, values, wrong, what] of CLOSE)
  test(`${id}: the mistake "${what}" is not accepted as right`, () => {
    const p = problem(id)
    const verdict = markNumeric(p, values, typed(p, wrong))
    assert.ok('correct' in verdict && !verdict.correct, `${typed(p, wrong)} is marked right`)
  })

test('at least one numeric problem per lesson, 6 several-choice, 3 step-order and the 26 quiz questions', () => {
  for (const lesson of LESSONS)
    assert.ok(
      numeric.some((p) => p.lesson === lesson),
      `no problem for ${lesson}`,
    )
  assert.ok(PRACTICE.filter((q) => q.kind === 'multi').length >= 6)
  assert.ok(PRACTICE.filter((q) => q.kind === 'order').length >= 3)
  assert.equal(QUIZ.length, 26)
  assert.equal(PRACTICE.filter((q) => q.kind === 'single').length, 26)
  for (const q of PRACTICE) {
    assert.ok(LESSONS.includes(q.lesson), `${q.id}: lesson ${q.lesson}`)
    assert.ok(q.marks === 1 || q.marks === 2, q.id)
    assert.match(q.id, /^[\w-]{1,80}$/)
  }
  assert.equal(new Set(PRACTICE.map((q) => q.id)).size, PRACTICE.length)
})

test('every choice and step-order question is marked right by its own answer and wrong otherwise', () => {
  for (const q of PRACTICE) {
    if (q.kind === 'numeric') continue
    const right = q.kind === 'order' ? q.steps.map((_, i) => i) : q.a
    assert.deepEqual(mark(q, right), { correct: true }, q.id)
    const wrong = q.kind === 'order' ? [...right].reverse() : right.slice(1)
    assert.deepEqual(mark(q, wrong), { correct: false }, q.id)
    if (q.kind === 'order') assert.equal(new Set(q.steps).size, q.steps.length, q.id)
    else {
      assert.ok(
        q.a.every((i) => i >= 0 && i < q.o.length),
        q.id,
      )
      assert.equal(new Set(q.a).size, q.a.length, q.id)
      assert.ok(q.kind === 'single' ? q.a.length === 1 : q.a.length >= 1, q.id)
    }
  }
})

test('every lesson marks key results, and the formula sheet finds each of them', () => {
  for (const lesson of LESSONS) {
    let found = 0
    for (const part of [0, 1]) {
      const html = read(`heat-transfer/src/content/${lesson}.${part}.html`)
      const results = keyResults(html)
      assert.equal(results.length, html.match(/class="key"/g)?.length ?? 0, `${lesson}.${part}`)
      assert.ok(
        results.every((r) => r.label && r.html && !r.html.includes('<div')),
        `${lesson}.${part}`,
      )
      found += results.length
    }
    assert.ok(found, `${lesson} marks no result`)
  }
})

test('the four new pages are under "Test yourself" and have no lesson number', () => {
  // lessons.ts cannot be loaded by Node (it holds the labs), so its pages are read as text
  const source = read('heat-transfer/src/lessons.ts')
  const pages = [...source.matchAll(/\{\s*id: '([^']+)',\s*title: '([^']+)'/g)].map(([, id, title]) => ({
    id,
    title,
  }))
  const groups: Group[] = [{ name: 'all', pages }]
  const numbers = lessonNumbers(groups)
  assert.deepEqual([...numbers.keys()].sort(), LESSONS)
  const after = source.slice(source.indexOf("name: 'Test yourself'"))
  for (const title of ['Course test', 'Revision', 'Progress', 'Formula sheet'])
    assert.ok(after.includes(`title: '${title}'`), title)
})
