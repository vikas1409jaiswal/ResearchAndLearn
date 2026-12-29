// Inverse kinematics: put back into forward kinematics, and worked by hand for right angles
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ik3R, solve2 } from '../../robotics-lab/src/lib/ik.ts'
import { fkChain, pos, type Vec3 } from '../../robotics-lab/src/lib/math.ts'
import { PRESETS } from '../../robotics-lab/src/lib/presets.ts'
import { near } from '../support/near.ts'

const right = Math.PI / 2

test('2R: links 1 and 1 reach (1, 1) with either elbow', () => {
  const [a, b] = [solve2(1, 1, 1, 1, 1), solve2(1, 1, 1, 1, -1)]
  assert.ok(a.ok && b.ok)
  near(a.q, [0, right]) // along x, then along y
  near(b.q, [right, -right]) // along y, then along x
})

test('2R: both solutions lead back to the point, in all quadrants', () => {
  const [l1, l2] = [1.6, 1.2]
  for (const [x, y] of [
    [2, 0.5],
    [-1, 1.4],
    [-0.6, -0.9],
    [0.3, -2.1],
  ])
    for (const elbow of [1, -1]) {
      const { ok, q } = solve2(x, y, l1, l2, elbow)
      assert.ok(ok)
      const [t1, t12] = [q[0], q[0] + q[1]]
      near(
        [l1 * Math.cos(t1) + l2 * Math.cos(t12), l1 * Math.sin(t1) + l2 * Math.sin(t12)],
        [x, y],
        1e-9,
        `elbow ${elbow}:`,
      )
      assert.equal(Math.sign(Math.sin(q[1])), elbow)
    }
})

test('2R: a point that is too far or too near is reported, with the arm pointing at it', () => {
  const far = solve2(0, 5, 2, 1, 1)
  assert.equal(far.ok, false)
  near(far.q, [right, 0]) // stretched
  const inside = solve2(0.5, 0, 2, 1, 1)
  assert.equal(inside.ok, false)
  near(Math.abs(inside.q[1]), Math.PI) // folded
})

test('3R: upper arm up, forearm level', () => {
  // Shoulder at 0.7, upper arm 1.3, forearm 1.1: the tip is at (1.1, 0, 2.0)
  const { ok, q } = ik3R([1.1, 0, 2], -1)
  assert.ok(ok)
  near(q, [0, right, -right])
})

test('3R: all four solutions lead back to the point', () => {
  const targets: Vec3[] = [
    [1.2, 0.8, 1.5],
    [-0.9, 0.7, 0.4],
    [-0.5, -1.1, 1.9],
  ]
  for (const target of targets) {
    const solutions = [1, -1].flatMap((el) => [1, -1].map((fr) => ik3R(target, el, fr)))
    for (const { ok, q } of solutions) {
      assert.ok(ok)
      near(pos(fkChain(PRESETS.articulated.rows, q).at(-1)!), target)
    }
    const different = new Set(solutions.map(({ q }) => q.map((x) => Math.cos(x).toFixed(6)).join()))
    assert.equal(different.size, 4)
  }
})

test('3R: out of reach', () => {
  assert.equal(ik3R([3, 0, 0.7]).ok, false) // 3 > 1.3 + 1.1
})
