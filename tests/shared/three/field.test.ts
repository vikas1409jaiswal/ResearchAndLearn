// Spec 06: field-line tracing and flux (the functions behind VectorField and FieldLines), against known solutions
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fieldLine, onSphere, type Field } from '../../../shared/src/three/math/field.ts'
import type { Vec3 } from '../../../shared/src/three/math/vec.ts'
import { near } from '../../support/near.ts'

const PI = Math.PI
const norm = (p: Vec3) => Math.hypot(...p)
const last = (line: Vec3[]) => line[line.length - 1]

test('a line of a uniform field is straight, in steps of ds, and runs backwards when ds is negative', () => {
  // direction of (3, 0, 4) is (0.6, 0, 0.8): ten steps of 0.1 give a displacement equal to the direction
  const uniform: Field = () => [3, 0, 4]
  const forward = fieldLine(uniform, [1, 2, 3], 0.1, 10)
  assert.equal(forward.length, 11)
  near(forward[0], [1, 2, 3])
  near(last(forward), [1.6, 2, 3.8])
  near(last(fieldLine(uniform, [1, 2, 3], -0.1, 10)), [0.4, 2, 2.2])
})

test('a line of a point charge is a ray from it', () => {
  // E is along r: after n steps the distance from the charge is 1 + n ds, in the same direction
  const coulomb: Field = (p) => [p[0] / norm(p) ** 3, p[1] / norm(p) ** 3, p[2] / norm(p) ** 3]
  const u = 1 / Math.sqrt(3)
  const line = fieldLine(coulomb, [u, u, u], 0.05, 20)
  near(last(line), [2 * u, 2 * u, 2 * u], 1e-9)
})

test('a line around a long straight wire is a circle', () => {
  // B is along (-y, x, 0); an arc of length pi/2 on the unit circle ends at (0, 1, 0)
  const wire: Field = ([x, y]) => [-y / (x * x + y * y), x / (x * x + y * y), 0]
  const line = fieldLine(wire, [1, 0, 0], PI / 200, 100)
  near(last(line), [0, 1, 0], 1e-6)
  for (const p of line) near(norm(p), 1, 1e-6)
})

test('a line of a dipole follows r = r0 sin^2(theta)', () => {
  // dipole along z: B ~ 3 (m.r) r / r^5 - m / r^3. From (1, 0, 0), r0 = 1.
  const dipole: Field = (p) => {
    const r = norm(p)
    return [(3 * p[2] * p[0]) / r ** 5, (3 * p[2] * p[1]) / r ** 5, (3 * p[2] * p[2]) / r ** 5 - 1 / r ** 3]
  }
  // At the equator B points down, so against the field goes up towards the north pole
  const line = fieldLine(dipole, [1, 0, 0], -0.01, 100)
  assert.equal(line.length, 101)
  assert.ok(last(line)[2] > 0.25)
  for (const p of line) {
    const sin2 = (p[0] * p[0] + p[1] * p[1]) / norm(p) ** 2
    near(norm(p), sin2, 1e-5, 'r = sin^2 theta')
  }
})

test('a line ends where the field vanishes, is not finite, or leaves the region', () => {
  near(fieldLine(() => [0, 0, 0], [1, 1, 1], 0.1, 10).flat(), [1, 1, 1])
  near(fieldLine(() => [NaN, 0, 0], [1, 1, 1], 0.1, 10).flat(), [1, 1, 1])

  const stops: Field = ([x]) => (x < 0.35 ? [1, 0, 0] : [0, 0, 0])
  const line = fieldLine(stops, [0, 0, 0], 0.1, 100)
  assert.ok(line.length < 7 && last(line)[0] < 0.45, `${line.length} points, ${last(line)}`)

  const boxed = fieldLine(
    () => [1, 0, 0],
    [0, 0, 0],
    0.1,
    100,
    (p) => p[0] <= 0.55,
  )
  assert.equal(boxed.length, 6)
  near(last(boxed), [0.5, 0, 0])
})

test('points on a sphere lie on it and are spread evenly', () => {
  const centre: Vec3 = [1, -2, 3]
  const points = onSphere(200, 2, centre)
  assert.equal(points.length, 200)
  const mean: Vec3 = [0, 0, 0]
  for (const p of points) {
    near(Math.hypot(p[0] - 1, p[1] + 2, p[2] - 3), 2)
    for (const i of [0, 1, 2]) mean[i] += p[i] / 200
  }
  near(mean, centre, 0.05)
  // Half of them in each half of the sphere
  for (const i of [0, 1, 2]) {
    const above = points.filter((p) => p[i] > centre[i]).length
    assert.ok(Math.abs(above - 100) <= 10, `axis ${i}: ${above}`)
  }
})
