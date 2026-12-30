// Spec 11, group B: lab functions with values worked by hand, and the numbers of the lessons computed again.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { eigen2 } from '../../engineering-mathematics-1/src/lib/eigen.ts'
import { lu, rank, solutions, solve, threePlanes } from '../../engineering-mathematics-1/src/lib/linear.ts'
import { rankK, svd, symmetricEigen, type Matrix3 } from '../../engineering-mathematics-1/src/lib/svd.ts'
import { near } from '../support/near.ts'

test('rank, the kind of solution, and the three planes of the lab', () => {
  assert.equal(
    rank([
      [1, 2, 3],
      [2, 4, 6],
    ]),
    1,
  )
  assert.equal(rank([[0, 0]]), 0)
  const kind = (t: number, s: number) => {
    const { A, b } = threePlanes(t, s)
    return solutions(A, b)
  }
  assert.equal(kind(1, 0), 'one')
  assert.equal(kind(0, 0), 'many')
  assert.equal(kind(0, 0.5), 'none')
})

test('lesson 05: LU, the solved examples and practice', () => {
  const f = lu([
    [2, 1],
    [4, 3],
  ])!
  near(f.L.flat(), [1, 0, 2, 1])
  near(f.U.flat(), [2, 1, 0, 1])
  near(
    solve(
      [
        [1, 1, 0],
        [0, 1, 1],
        [1, 0, 1],
      ],
      [3, 5, 4],
    )!,
    [1, 2, 3],
  )
  assert.equal(
    lu([
      [0, 1],
      [1, 0],
    ]),
    null,
  )
})

test('eigenvalues and eigenvectors of a 2×2 matrix', () => {
  const found = eigen2(4, 1, 2, 3)
  assert.ok(found.real)
  near(found.values, [5, 2])
  for (const [i, [x, y]] of found.vectors.entries())
    near([4 * x + y, 2 * x + 3 * y], [found.values[i] * x, found.values[i] * y])
  const turn = eigen2(0, -1, 1, 0)
  assert.ok(!turn.real)
  near([turn.re, turn.im], [0, 1])
  // limiting cases: the identity keeps every direction, a shear only one
  const identity = eigen2(1, 0, 0, 1)
  assert.equal(identity.real && identity.vectors.length, 2)
  const shear = eigen2(3, 1, 0, 3)
  assert.equal(shear.real && shear.vectors.length, 1)
  const diagonal = eigen2(1, 0, 0, 2)
  assert.ok(diagonal.real)
  near(diagonal.vectors[0].map(Math.abs), [0, 1])
  // principal stresses of the lesson
  const stress = eigen2(50, 30, 30, -30)
  assert.ok(stress.real)
  near(stress.values, [60, -40])
  // A^3 = 39A - 70I
  near(39 * 4 - 70, 86)
})

test('Jacobi rotations give the eigenvalues of a symmetric matrix', () => {
  const S: Matrix3 = [
    [2, 1, 0],
    [1, 2, 0],
    [0, 0, 5],
  ]
  near(symmetricEigen(S).values, [5, 3, 1])
})

test('singular value decomposition rebuilds the matrix, with orthonormal vectors', () => {
  const cases: Matrix3[] = [
    [
      [1.8, 0.8, 0],
      [0, 1.1, 0.4],
      [0, 0, -0.6],
    ],
    [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 0],
    ],
    [
      [0, 2, 0],
      [0, 0, 0],
      [0, 0, 0],
    ],
    [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ],
  ]
  for (const A of cases) {
    near(rankK(A, 3).flat(), A.flat(), 1e-7)
    const { u, v, s } = svd(A)
    assert.ok(s[0] >= s[1] && s[1] >= s[2] && s[2] >= 0)
    for (const basis of [u, v])
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++)
          near(
            basis[i].reduce((sum, x, k) => sum + x * basis[j][k], 0),
            Number(i === j),
            1e-7,
          )
  }
})

test('lesson 07: the 2×2 example', () => {
  const A: Matrix3 = [
    [3, 0, 0],
    [4, 5, 0],
    [0, 0, 0],
  ]
  near(svd(A).s, [Math.sqrt(45), Math.sqrt(5), 0])
  near(rankK(A, 1).flat(), [1.5, 1.5, 0, 4.5, 4.5, 0, 0, 0, 0])
})
