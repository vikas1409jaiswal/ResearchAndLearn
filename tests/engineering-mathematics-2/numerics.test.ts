import assert from 'node:assert/strict'
import { test } from 'node:test'
import { amplification, solve } from '../../engineering-mathematics-2/src/lib/integrators.ts'
import {
  gauss2,
  interpolate,
  nodes,
  runge,
  simpson,
  trapezoid,
} from '../../engineering-mathematics-2/src/lib/interpolation.ts'
import { coupled, iterate, radius, sweep } from '../../engineering-mathematics-2/src/lib/iterative.ts'
import { march, worstGrowth } from '../../engineering-mathematics-2/src/lib/pde.ts'
import {
  bisection,
  newton,
  newtonComplex,
  POLYNOMIALS,
  secant,
} from '../../engineering-mathematics-2/src/lib/roots.ts'
import { near } from '../support/near.ts'

const f = (x: number) => x * x - 2

test('the three root finders reach √2', () => {
  near(bisection(f, 1, 2, 30)[29], Math.SQRT2, 1e-8)
  near(
    newton(f, (x) => 2 * x, 1, 2),
    [1, 1.5, 17 / 12],
    1e-12,
  )
  near(secant(f, 1, 2, 8).at(-1)!, Math.SQRT2, 1e-10)
})

test('complex Newton finds a cube root of 1 and can cycle on z³ − 2z + 2', () => {
  const run = newtonComplex(POLYNOMIALS.cube, [-1, 1])
  assert.ok(run.converged)
  near(run.end, [-0.5, Math.sqrt(3) / 2], 1e-6)
  // From 0 the iterates go 0, 1, 0, 1, …
  assert.equal(newtonComplex(POLYNOMIALS.trap, [0, 0]).converged, false)
})

test('interpolation reproduces a cubic, and Runge’s function defeats equal spacing', () => {
  const xs = nodes('equal', 4)
  near(
    interpolate(
      xs,
      xs.map((x) => x ** 3),
      0.3,
    ),
    0.027,
    1e-12,
  )
  const worst = (kind: 'equal' | 'chebyshev', n: number) => {
    const p = nodes(kind, n)
    const y = p.map(runge)
    return Math.max(
      ...Array.from({ length: 401 }, (_, i) =>
        Math.abs(interpolate(p, y, -1 + i / 200) - runge(-1 + i / 200)),
      ),
    )
  }
  assert.ok(worst('equal', 17) > worst('equal', 9))
  assert.ok(worst('chebyshev', 17) < worst('chebyshev', 9))
})

test('quadrature rules', () => {
  const sq = (x: number) => x * x
  near(trapezoid(sq, 0, 1, 2), 0.375, 1e-12)
  near(
    simpson((x) => x ** 3, 0, 2, 2),
    4,
    1e-12,
  )
  near(
    gauss2((x) => x ** 3 + x, 0, 2),
    6,
    1e-12,
  )
})

test('Jacobi and Gauss–Seidel solve the coupled system', () => {
  const A = coupled(0.4),
    b = [1.8, 1.8, 1.8]
  near(iterate(A, b, [0, 0, 0], 'seidel', 60)[60], [1, 1, 1], 1e-9)
  near(sweep(A, b, [0, 0, 0], 'jacobi'), [1.8, 1.8, 1.8], 1e-12)
  // Jacobi's matrix has eigenvalues −2c, c, c
  near(radius(A, 'jacobi'), 0.8, 1e-3)
  assert.ok(radius(coupled(0.6), 'jacobi') > 1 && radius(coupled(0.6), 'seidel') < 1)
  // No coupling: solved in one sweep
  assert.equal(radius(coupled(0), 'jacobi'), 0)
})

test('amplification factors and their limits', () => {
  near(amplification.euler([-1, 0]), [0, 0], 1e-12)
  near(amplification.rk4([1, 0])[0], 1 + 1 + 1 / 2 + 1 / 6 + 1 / 24, 1e-12)
  near(amplification.backward([-1, 0]), [0.5, 0], 1e-12)
  // The trapezoidal rule has |R| = 1 on the imaginary axis
  near(Math.hypot(...amplification.trapezoid([0, 3])), 1, 1e-12)
  near(solve('euler', -10, 0.3, 2), [1, -2, 4], 1e-12)
})

test('finite differences: stable up to the limit, unstable beyond it', () => {
  near(worstGrowth('heat', 0.5), 1, 1e-12)
  assert.ok(worstGrowth('heat', 0.6) > 1.3)
  near(worstGrowth('advection', 1), 1, 1e-12)
  assert.ok(worstGrowth('advection', 1.2) > 1.3)
  const size = (r: number) => Math.max(...march('heat', r, 20, 60)[60].map(Math.abs))
  assert.ok(size(0.4) < 1)
  assert.ok(size(0.7) > 100)
  // Courant number 1 carries the shape along exactly, one cell per step
  const u = march('advection', 1, 20, 3)
  near(u[3][9], u[0][6], 1e-12)
})

test('at its pole an implicit method is infinitely unstable, not stable', () => {
  assert.equal(Math.hypot(...amplification.backward([1, 0])), Infinity)
  assert.equal(Math.hypot(...amplification.trapezoid([2, 0])), Infinity)
})
