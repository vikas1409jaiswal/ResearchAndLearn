// A turn by θ about the unit axis n is q = (cos θ/2, n sin θ/2)
import { test } from 'node:test'
import { I, mul, rot, rpy, type Vec3 } from '../../robotics-lab/src/lib/math.ts'
import {
  matToQ,
  qFromAxisAngle,
  qMul,
  qToAxisAngle,
  qToMat,
  slerp,
  type Quat,
} from '../../robotics-lab/src/lib/quat.ts'
import { near } from '../support/near.ts'

const h = Math.SQRT1_2
const right = Math.PI / 2
const one: Quat = [1, 0, 0, 0]
const negative = (q: Quat) => q.map((x) => -x) as Quat

test('axis and angle to quaternion; the length of the axis does not matter', () => {
  near(qFromAxisAngle([0, 0, 1], right), [h, 0, 0, h])
  near(qFromAxisAngle([0, 5, 0], Math.PI), [0, 0, 1, 0])
  near(qFromAxisAngle([1, 1, 1], (2 * Math.PI) / 3), [0.5, 0.5, 0.5, 0.5]) // sin 60°/sqrt(3) = 1/2
})

test('products: ij = k, jk = i, ki = j, ji = -k, ii = -1', () => {
  const [i, j, k]: Quat[] = [
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]
  near([qMul(i, j), qMul(j, k), qMul(k, i)].flat(), [k, i, j].flat())
  near([qMul(j, i), qMul(i, i)].flat(), [negative(k), negative(one)].flat())
})

test('quaternion to matrix', () => {
  near(qToMat(one), I())
  for (const [axis, n] of Object.entries({ x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }))
    near(qToMat(qFromAxisAngle(n as Vec3, 0.7)), rot(axis as 'x', 0.7))
  // 120° about (1, 1, 1): x -> y -> z -> x
  // prettier-ignore
  near(qToMat([0.5, 0.5, 0.5, 0.5]), [
    0, 0, 1, 0,
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 0, 1,
  ])
})

test('the product of quaternions is the product of matrices, and q and -q are the same turn', () => {
  const [a, b] = [qFromAxisAngle([1, 2, 3], 1.1), qFromAxisAngle([-2, 0, 1], 2.3)]
  near(qToMat(qMul(a, b)), mul(qToMat(a), qToMat(b)))
  near(qToMat(negative(a)), qToMat(a))
})

test('matrix to quaternion, also for turns near 180° about each axis', () => {
  near(matToQ(rot('z', right)), [h, 0, 0, h])
  near(matToQ(rot('x', Math.PI)), [0, 1, 0, 0])
  near(matToQ(rot('y', Math.PI)), [0, 0, 1, 0])
  near(matToQ(rot('z', Math.PI)), [0, 0, 0, 1])
  for (const n of [
    [3, 1, 1],
    [1, 3, 1],
    [1, 1, 3],
  ] as Vec3[])
    for (const angle of [0.2, 3]) near(matToQ(qToMat(qFromAxisAngle(n, angle))), qFromAxisAngle(n, angle))
  near(matToQ(rot('z', -right)), [h, 0, 0, -h]) // w is not negative
  near(qToMat(matToQ(rpy(2.6, 1, 0.3))), rpy(2.6, 1, 0.3))
})

test('slerp turns at a constant rate', () => {
  const b = qFromAxisAngle([0, 0, 1], right)
  near(slerp(one, b, 0), one)
  near(slerp(one, b, 1), b)
  for (const t of [0.25, 0.5]) near(slerp(one, b, t), qFromAxisAngle([0, 0, 1], t * right))
})

test('slerp takes the short way, and is right for a very small turn', () => {
  const b = qFromAxisAngle([0, 0, 1], right)
  near(slerp(one, negative(b), 0.5), qFromAxisAngle([0, 0, 1], right / 2))
  near(slerp(one, qFromAxisAngle([1, 0, 0], 0.02), 0.25), qFromAxisAngle([1, 0, 0], 0.005), 1e-6)
})

test('quaternion to axis and angle', () => {
  const { n, th } = qToAxisAngle([0.5, 0.5, 0.5, 0.5])
  near([...n, th], [...Array(3).fill(1 / Math.sqrt(3)), (2 * Math.PI) / 3])
  near(qToAxisAngle(one).th, 0)
})
