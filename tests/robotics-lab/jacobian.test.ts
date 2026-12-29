// Rows 0-2: velocity of the tool, z × (p - o) or z. Rows 3-5: angular velocity, z or 0.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { det3, jac } from '../../robotics-lab/src/lib/jacobian.ts'
import { fkChain, pos, qFromUI, type JointRow } from '../../robotics-lab/src/lib/math.ts'
import { PRESETS } from '../../robotics-lab/src/lib/presets.ts'
import { near } from '../support/near.ts'

const jacobian = (rows: JointRow[], q: number[]) => jac(rows, fkChain(rows, q))

test('planar 2R with the elbow at 90°', () => {
  // The tool is at (1.6, 1.2). Joint 1 at the origin: (-1.2, 1.6); joint 2 at (1.6, 0): (-1.2, 0)
  const J = jacobian(PRESETS.planar2R.rows, [0, Math.PI / 2])
  near(J.flat(), [-1.2, -1.2, 1.6, 0, 0, 0, 0, 0, 0, 0, 1, 1])
})

test('a prismatic joint moves the tool along its axis and does not turn it', () => {
  const J = jacobian(PRESETS.cartesian.rows, [1, 1, 1]) // the joints move along z, y and x
  near(J.flat(), [0, 0, 1, 0, 1, 0, 1, 0, 0, ...Array(9).fill(0)])
})

for (const [name, { rows, q0 }] of Object.entries(PRESETS))
  test(`${name}: every column equals a small difference of the forward kinematics`, () => {
    const q = qFromUI(rows, q0)
    const J = jacobian(rows, q)
    const T = fkChain(rows, q).at(-1)!
    const d = 1e-5
    rows.forEach((_, i) => {
      const moved = (by: number) => fkChain(rows, q.with(i, q[i] + by)).at(-1)!
      const [ahead, back] = [moved(d), moved(-d)]
      const rate = ahead.map((x, k) => (x - back[k]) / (2 * d))
      // Rate of R times R transposed is the matrix of the angular velocity
      const w = (r: number, c: number) =>
        [0, 1, 2].reduce((sum, k) => sum + rate[r * 4 + k] * T[c * 4 + k], 0)
      const column = J.map((row) => row[i])
      near(column, [...pos(rate), w(2, 1), w(0, 2), w(1, 0)], 1e-7, `joint ${i + 1}:`)
    })
  })

test('determinant of a 3 x 3 matrix', () => {
  const m = [
    [2, 0, 1],
    [1, 3, 2],
    [0, 1, 4],
  ]
  near(det3(m), 21) // 2(12 - 2) - 0 + 1(1 - 0)
  near(det3([m[1], m[0], m[2]]), -21) // two rows swapped
})

test('articulated arm: |det J| = a2 a3 |sin q3| r, zero when stretched or above the base', () => {
  const { rows } = PRESETS.articulated
  const det = (q: number[]) => Math.abs(det3(jacobian(rows, q).slice(0, 3)))
  near(det([0, Math.PI / 2, -Math.PI / 2]), 1.3 * 1.1 * 1.1) // tool at a distance r = 1.1 from the axis
  near(det([0.4, 0.9, 0]), 0) // elbow stretched
  // The tool is above the base when a2 cos q2 + a3 cos(q2 + q3) = 0
  const q2 = 1
  const q3 = Math.acos((-1.3 * Math.cos(q2)) / 1.1) - q2
  near(det([0.4, q2, q3]), 0)
  assert.ok(Math.abs(Math.sin(q3)) > 0.1, 'the elbow must be bent here')
})
