// Spec 06: the surface z = f(x, y), its contour lines and cutting plane (the functions behind Surface and
// Section), against known solutions. Z is up.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { planeCut } from '../../../shared/src/three/math/solid.ts'
import { contour, surfaceMesh, type Height } from '../../../shared/src/three/math/surface.ts'
import type { Vec3 } from '../../../shared/src/three/math/vec.ts'
import { near } from '../../support/near.ts'

const PI = Math.PI
const total = (segments: [Vec3, Vec3][]) =>
  segments.reduce((sum, [a, b]) => sum + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), 0)

test('a surface has its vertices on z = f(x, y) and covers the whole rectangle, facing up', () => {
  const f: Height = (x, y) => x + 2 * y
  const mesh = surfaceMesh(f, [0, 1], [0, 2], 4)
  assert.equal(mesh.positions.length, 25 * 3)
  assert.equal(mesh.indices.length, 4 * 4 * 2 * 3)
  for (let i = 0; i < mesh.positions.length; i += 3)
    near(mesh.positions[i + 2], f(mesh.positions[i], mesh.positions[i + 1]))
  // least at (0, 0), most at (1, 2): 0 and 5
  near([mesh.zMin, mesh.zMax], [0, 5])
  // Signed areas seen from above: all counter-clockwise, adding to 1 x 2
  let area = 0
  for (let t = 0; t < mesh.indices.length; t += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => mesh.indices[t + k] * 3)
    const p = mesh.positions
    const one = ((p[b] - p[a]) * (p[c + 1] - p[a + 1]) - (p[c] - p[a]) * (p[b + 1] - p[a + 1])) / 2
    assert.ok(one > 0, `triangle ${t / 3}: ${one}`)
    area += one
  }
  near(area, 2)
})

test('a value that is not finite does not spoil the surface', () => {
  // 1/x is infinite on the line x = 0
  const mesh = surfaceMesh((x) => 1 / x, [0, 1], [0, 1], 2)
  assert.ok(mesh.positions.every(Number.isFinite))
  assert.ok(Number.isFinite(mesh.zMin) && Number.isFinite(mesh.zMax))
})

test('the contour of a paraboloid is a circle', () => {
  // x^2 + y^2 = 1.1: radius sqrt(1.1), length 2 pi sqrt(1.1)
  const segments = contour((x, y) => x * x + y * y, [-2, 2], [-2, 2], 80, 1.1)
  for (const p of segments.flat()) {
    near(Math.hypot(p[0], p[1]), Math.sqrt(1.1), 1e-3)
    near(p[2], 1.1)
  }
  near(total(segments), 2 * PI * Math.sqrt(1.1), 0.01)
  // closed: every end of a segment is the end of one other
  const ends = new Map<string, number>()
  for (const p of segments.flat()) {
    const key = `${p[0].toFixed(6)},${p[1].toFixed(6)}`
    ends.set(key, (ends.get(key) ?? 0) + 1)
  }
  assert.deepEqual([...new Set(ends.values())], [2])
})

test('the contour of a plane is a straight line across the rectangle', () => {
  // f = x = 0.25 for y from -1 to 1: length 2
  const segments = contour((x) => x, [-1, 1], [-1, 1], 9, 0.25)
  for (const p of segments.flat()) near(p[0], 0.25)
  near(total(segments), 2)
})

test('there is no contour at a level that the surface does not reach', () => {
  assert.equal(contour((x, y) => x * x + y * y, [-1, 1], [-1, 1], 10, -1).length, 0)
  assert.equal(contour((x, y) => x * x + y * y, [-1, 1], [-1, 1], 10, 5).length, 0)
})

test('the contour of a saddle lies on the hyperbola', () => {
  // x y is linear along every grid edge, so the crossings are exact
  const segments = contour((x, y) => x * y, [-1, 1], [-1, 1], 40, 0.1)
  assert.ok(segments.length > 0)
  for (const [a, b] of segments) {
    near(a[0] * a[1], 0.1, 1e-9)
    near(b[0] * b[1], 0.1, 1e-9)
    assert.ok(a[0] * b[0] > 0, `${a} and ${b} are on different branches`)
  }
})

test('a coarse cell at a saddle point does not join the two branches of the hyperbola', () => {
  // x y = 0.01 has one branch with x, y > 0 and one with x, y < 0. With 5 cells on [-1, 1] the middle cell has
  // corners 0.03, -0.05, 0.03, -0.05 relative to the level, so all four of its edges are crossed. The value at its
  // centre, -0.01, is below the level: the two corners above it are cut off separately.
  for (const [a, b] of contour((x, y) => x * y, [-1, 1], [-1, 1], 5, 0.01))
    assert.ok(a[0] + a[1] > 0 === b[0] + b[1] > 0, `segment from ${a} to ${b} joins the two branches`)
})

test('a cutting plane through a surface gives its profile', () => {
  // z = x^2 cut by y = 0.5: the curve z = x^2 from x = -1 to 1
  const mesh = surfaceMesh((x) => x * x, [-1, 1], [-1, 1], 40)
  const segments = planeCut(mesh.positions, mesh.indices, 1, 0.513)
  for (const p of segments.flat()) {
    near(p[1], 0.513)
    near(p[2], p[0] * p[0], 1e-3)
  }
  near(
    segments.reduce((sum, [a, b]) => sum + Math.abs(b[0] - a[0]), 0),
    2,
    1e-9,
  )
})
