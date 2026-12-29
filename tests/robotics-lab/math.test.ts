// Expected poses are read from the geometry of each arm, not from the code
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  D2R,
  I,
  R2D,
  R3tex,
  T4tex,
  col,
  dh,
  dhMat,
  fkChain,
  inv,
  matTex,
  mul,
  mulN,
  num,
  pos,
  pt,
  qFromUI,
  rot,
  rpy,
  rpyFrom,
  trans,
  transAx,
  vecTex,
  type JointRow,
} from '../../robotics-lab/src/lib/math.ts'
import { PRESETS, type PresetKey } from '../../robotics-lab/src/lib/presets.ts'
import { near } from '../support/near.ts'

const right = Math.PI / 2
const { cos, sin } = Math

test('degrees and radians', () => {
  near([180 * D2R, Math.PI * R2D], [Math.PI, 180])
})

test('a quarter turn follows the right-hand rule: x to y, y to z, z to x', () => {
  near(pt(rot('z', right), [1, 0, 0]), [0, 1, 0])
  near(pt(rot('x', right), [0, 1, 0]), [0, 0, 1])
  near(pt(rot('y', right), [0, 0, 1]), [1, 0, 0])
})

test('translations', () => {
  near(pt(trans(1, 2, 3), [10, 20, 30]), [11, 22, 33])
  near(pos(transAx('x', 4)), [4, 0, 0])
  near(pos(transAx('y', 4)), [0, 4, 0])
  near(pos(transAx('z', 4)), [0, 0, 4])
})

test('the order of a product matters: the matrix on the right acts first', () => {
  near(pt(mul(trans(1, 0, 0), rot('z', right)), [1, 0, 0]), [1, 1, 0])
  near(pt(mul(rot('z', right), trans(1, 0, 0)), [1, 0, 0]), [0, 2, 0])
  near(mulN(rot('z', 0.2), rot('z', 0.3), I()), rot('z', 0.5))
})

test('T times its inverse is I', () => {
  const T = mulN(trans(1, -2, 3), rot('x', 0.4), rot('y', -1.1), rot('z', 2.5))
  near(mul(T, inv(T)), I())
  near(mul(inv(T), T), I())
  // Turned by 90° about z and moved by (1, 2, 3): the origin seen from there is at (-2, 1, -3)
  near(pos(inv(mul(trans(1, 2, 3), rot('z', right)))), [-2, 1, -3])
})

test('position and axes of a frame', () => {
  const T = mul(trans(1, 2, 3), rot('z', right))
  near(pos(T), [1, 2, 3])
  near([col(T, 0), col(T, 1), col(T, 2)].flat(), [0, 1, 0, -1, 0, 0, 0, 0, 1])
})

test('DH matrix: the standard form', () => {
  // prettier-ignore
  near(dh(right, 2, 3, right), [
    0, 0, 1, 0,
    1, 0, 0, 3,
    0, 1, 0, 2,
    0, 0, 0, 1,
  ])
  const [th, d, a, al] = [0.7, 0.4, 1.5, -1.2]
  // prettier-ignore
  near(dh(th, d, a, al), [
    cos(th), -sin(th) * cos(al), sin(th) * sin(al), a * cos(th),
    sin(th), cos(th) * cos(al), -cos(th) * sin(al), a * sin(th),
    0, sin(al), cos(al), d,
    0, 0, 0, 1,
  ])
})

test('roll-pitch-yaw turns about the fixed axes x, y, z in this order', () => {
  // Roll 90°, then yaw 90°: x -> x -> y, y -> z -> z, z -> -y -> x
  const T = rpy(right, 0, right)
  near([col(T, 0), col(T, 1), col(T, 2)].flat(), [0, 1, 0, 0, 0, 1, 1, 0, 0])
})

test('the angles come back from the matrix, except at a pitch of 90°', () => {
  for (const [al, be, ps] of [
    [0.3, -0.8, 2.9],
    [-2.5, 1.2, -0.4],
  ]) {
    const found = rpyFrom(rpy(al, be, ps))
    near([found.al, found.be, found.ps], [al, be, ps])
    assert.equal(found.lock, false)
  }
  const locked = rpyFrom(rpy(0, right, 0))
  assert.equal(locked.lock, true)
  near(locked.be, right)
})

test('a joint moves θ (revolute) or d (prismatic), with its offset', () => {
  const row: JointRow = { t: 'R', th: 0.9, d: 2, a: 3, al: 0.5, off: 0.1, lo: 0, hi: 0 }
  near(dhMat(row, 0.4), dh(0.5, 2, 3, 0.5))
  near(dhMat({ ...row, t: 'P' }, 0.4), dh(0.9, 0.5, 3, 0.5))
  near(dhMat({ ...row, off: undefined }, 0.4), dh(0.4, 2, 3, 0.5))
})

test('slider values: degrees become radians, metres stay', () => {
  near(qFromUI(PRESETS.scara.rows, [180, 90, 0.2]), [Math.PI, right, 0.2])
})

// Slider values and the place of the tool, found by drawing the arm
const poses: [arm: PresetKey, sliders: number[], tip: number[]][] = [
  ['planar2R', [30, 60], [1.6 * cos(30 * D2R), 1.6 * sin(30 * D2R) + 1.2, 0]], // second link points along y
  ['cartesian', [1, 1.2, 1.4], [1.4, 1.2, 1]], // the joints move along z, y and x
  ['cylindrical', [0, 0.8, 1], [0, 1, 1.1]], // lift 0.3 + 0.8, reach along y
  ['spherical', [0, 0, 1.5], [0, 0, 2.2]], // straight up from 0.7
  ['spherical', [0, 90, 1.5], [1.5, 0, 0.7]], // level
  ['scara', [90, -90, 0.2], [0.8, 1, 0.7]], // links along y, then x; the slide goes down
  ['articulated', [0, 0, 0], [2.4, 0, 0.7]], // stretched out level
  ['articulated', [0, 90, -90], [1.1, 0, 2]], // upper arm up, forearm level
  ['articulated', [90, 0, 90], [0, 1.3, 1.8]], // turned to y, forearm up
]
for (const [arm, sliders, tip] of poses)
  test(`forward kinematics: ${arm} at (${sliders})`, () => {
    const { rows } = PRESETS[arm]
    const frames = fkChain(rows, qFromUI(rows, sliders))
    assert.equal(frames.length, rows.length + 1)
    near(frames[0], I())
    near(pos(frames.at(-1)!), tip)
  })

test('forward kinematics starts at the base, and a missing joint value is 0', () => {
  const { rows } = PRESETS.planar2R
  near(pos(fkChain(rows, [], trans(1, 2, 3)).at(-1)!), [1 + 2.8, 2, 3])
})

test('numbers are rounded, without trailing zeros and without -0', () => {
  assert.deepEqual(
    [num(1.239), num(5), num(2 / 3, 3), num(-0.001), num(-1.5)],
    ['1.24', '5', '0.667', '0', '-1.5'],
  )
})

test('matrices as TeX', () => {
  const [cell, row] = [String.raw`\begin{bmatrix}`, String.raw`\end{bmatrix}`]
  assert.equal(
    matTex([
      [1, 0.333],
      ['x', 2],
    ]),
    String.raw`${cell}1 & 0.33 \\ x & 2${row}`,
  )
  assert.equal(vecTex([1, 2.55], 1), matTex([[1], [2.55]], 1))
  const T = mul(trans(7, 8, 9), rot('z', right))
  assert.equal(R3tex(T), String.raw`${cell}0 & -1 & 0 \\ 1 & 0 & 0 \\ 0 & 0 & 1${row}`)
  const body = String.raw`0 & -1 & 0 & 7 \\ 1 & 0 & 0 & 8 \\ 0 & 0 & 1 & 9 \\ \hline 0 & 0 & 0 & 1`
  assert.equal(T4tex(T), String.raw`\left[\begin{array}{ccc|c}${body}\end{array}\right]`)
})
