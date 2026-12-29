// Expected values are worked by hand from the equations in the comments
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  cabs,
  cadd,
  carg,
  cdiv,
  cmul,
  cpar,
  cpolar,
  csub,
  padd,
  peval,
  pmul,
  pscale,
  rk4,
  roots,
  routh,
  type Cx,
} from '../../shared/src/numeric.ts'

function near(actual: number[], expected: number[], tolerance = 1e-9) {
  const ok =
    actual.length === expected.length && actual.every((x, i) => Math.abs(x - expected[i]) <= tolerance)
  assert.ok(ok, `[${actual}] is not [${expected}]`)
}

test('complex arithmetic', () => {
  near(cadd([1, 2], [3, -4]), [4, -2])
  near(csub([1, 2], [3, -4]), [-2, 6])
  near(cmul([1, 2], [3, -4]), [11, 2]) // 3 - 4j + 6j + 8
  near(cdiv([11, 2], [3, -4]), [1, 2])
  near(cdiv([1, 0], [0, 1]), [0, -1]) // 1/j = -j
})

test('division by zero stays finite', () => {
  assert.ok(cdiv([1, 2], [0, 0]).every(Number.isFinite))
  assert.ok(cdiv([0, 0], [0, 0]).every(Number.isFinite))
})

test('impedances in parallel', () => {
  near(cpar([6, 0], [3, 0]), [2, 0]) // 18/9
  near(cpar([10, 0], [0, 10]), [5, 5]) // 100j/(10 + 10j) = 10j(1 - j)/2
  near(cpar([0, 10], [0, -5]), [0, -10]) // 50/(5j)
  near(cpar([4, 3], [4, 3]), [2, 1.5]) // two equal: half
})

test('polar form: angles in radians, in all four quadrants', () => {
  near(cpolar(2, Math.PI / 2), [0, 2])
  near(cpolar(2, Math.PI / 3), [1, Math.sqrt(3)])
  assert.equal(cabs([3, -4]), 5)
  near([carg([1, 1]), carg([-1, 1])], [Math.PI / 4, (3 * Math.PI) / 4])
  near([carg([-1, -1]), carg([1, -1])], [(-3 * Math.PI) / 4, -Math.PI / 4])
})

test('polynomials: highest power first', () => {
  near(peval([1, 0, 5], [0, 2]), [1, 0]) // (2j)^2 + 5
  near(peval([1, 2, 5], [-1, 2]), [0, 0]) // a root of s^2 + 2s + 5
  near(pmul([1, 1], [1, 2]), [1, 3, 2]) // (s + 1)(s + 2)
  near(padd([1, 0, 0], [2, 3]), [1, 2, 3])
  near(padd([2, 3], [1, 0, 0]), [1, 2, 3])
  near(pscale([1, -2], 3), [3, -6])
})

/** Every expected root is found, in any order. */
function sameRoots(p: number[], expected: Cx[]) {
  const found = roots(p)
  assert.equal(found.length, expected.length)
  for (const r of expected)
    assert.ok(
      found.some((z) => cabs(csub(z, r)) < 1e-6),
      `no root ${r} in ${found.join(' | ')}`,
    )
}

test('roots of a polynomial', () => {
  sameRoots(
    [1, -6, 11, -6], // (s - 1)(s - 2)(s - 3)
    [
      [1, 0],
      [2, 0],
      [3, 0],
    ],
  )
  sameRoots(
    [2, 4, 10], // 2(s^2 + 2s + 5): s = -1 ± 2j
    [
      [-1, 2],
      [-1, -2],
    ],
  )
  sameRoots([0, 2, -8], [[4, 0]]) // a leading zero is dropped
  sameRoots([7], [])
})

test('Routh: stable, (s + 1)(s + 2)(s + 3)', () => {
  const { rows, changes } = routh([1, 6, 11, 6])
  near(
    rows.map((r) => r[0]),
    [1, 6, 10, 6], // (6·11 - 1·6)/6 = 10
  )
  assert.equal(changes, 0)
})

test('Routh: two sign changes for (s + 2)(s^2 - s + 4)', () => {
  const { rows, changes } = routh([1, 1, 2, 8])
  near(
    rows.map((r) => r[0]),
    [1, 1, -6, 8], // (1·2 - 1·8)/1 = -6
  )
  assert.equal(changes, 2)
})

// The first column is 1, 1, ε, (2ε - 3)/ε < 0, 3: two changes. The code leaves 0 in place of ε and counts one.
// Older than spec 02, so it is recorded here and not hidden.
test('Routh: a zero in the first column counts as a small positive ε', { todo: 'known defect' }, () => {
  assert.equal(routh([1, 1, 2, 2, 3]).changes, 2)
})

test('RK4: exact for dx/dt = 4t^3', () => {
  near(
    rk4((t) => [4 * t ** 3], 0, [0], 1),
    [1],
    1e-12,
  )
})

test('RK4: decay follows e^-t', () => {
  let x = [1]
  for (let i = 0; i < 10; i++) x = rk4((_, [y]) => [-y], i * 0.1, x, 0.1)
  near(x, [Math.exp(-1)], 1e-6)
})

test('RK4: an oscillator (x″ = -x) follows cos t and -sin t', () => {
  let x = [1, 0]
  for (let i = 0; i < 100; i++) x = rk4((_, [y, v]) => [v, -y], i * 0.01, x, 0.01)
  near(x, [Math.cos(1), -Math.sin(1)], 1e-8)
})
