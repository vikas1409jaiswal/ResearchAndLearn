// Quine-McCluskey: the examples are worked by hand
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { impStr, impTerm, popcount, qm, sop, type Imp } from '../../digital-electronics/src/lib/qm.ts'

const cubes = (list: Imp[], n: number) => list.map((p) => impStr(p, n)).sort()
/** Does a cube such as 1-0 contain minterm m? */
const contains = (cube: string, m: number) =>
  [...m.toString(2).padStart(cube.length, '0')].every((bit, i) => cube[i] === '-' || cube[i] === bit)

test('popcount counts the ones', () => {
  assert.deepEqual([0, 7, 8, 0b101010].map(popcount), [0, 3, 1, 3])
})

test('an implicant as a cube and as a product term, A being the highest bit', () => {
  const p: Imp = { val: 0b0100, mask: 0b1000, m: [4, 12] }
  assert.equal(impStr(p, 4), '-100')
  assert.equal(impTerm(p, 4), "BC'D'")
  assert.equal(impTerm(p, 4, 'WXYZ'), "XY'Z'")
  assert.equal(sop([p, { val: 0b1010, mask: 0b0101, m: [10, 11, 14, 15] }], 4), "BC'D' + AC")
})

test('F = m(4, 8, 10, 11, 12, 15) + d(9, 14)', () => {
  const { primes, essential, cover } = qm(4, [4, 8, 10, 11, 12, 15], [9, 14])
  // 4,12 | 8,9,10,11 | 8,10,12,14 | 10,11,14,15
  assert.deepEqual(cubes(primes, 4), ['-100', '1--0', '1-1-', '10--'])
  assert.deepEqual(cubes(essential, 4), ['-100', '1-1-']) // only these hold 4 and 15
  assert.equal(cover.length, 3) // and either of the others for 8
  assert.ok(cubes(essential, 4).every((cube) => cubes(cover, 4).includes(cube)))
})

test('a cyclic function has no essential prime and needs three of its six', () => {
  const { primes, essential, cover } = qm(3, [0, 1, 2, 5, 6, 7])
  assert.deepEqual([primes.length, essential.length, cover.length], [6, 0, 3])
})

test('XOR cannot be simplified', () => {
  assert.deepEqual(cubes(qm(2, [1, 2]).cover, 2), ['01', '10'])
})

test('the constants 0 and 1', () => {
  assert.equal(sop(qm(2, []).cover, 2), '0')
  const one = qm(2, [0, 1, 2, 3])
  assert.equal(sop(one.cover, 2), '1')
  assert.deepEqual(
    one.columns.map((column) => column.length), // 4 minterms, 4 pairs, all together
    [4, 4, 1],
  )
})

test('every function of three variables, with every choice of don’t-cares, is covered correctly', () => {
  const wrong: string[] = []
  for (let code = 0; code < 3 ** 8; code++) {
    const table = code.toString(3).padStart(8, '0') // per minterm: 0, 1, or 2 for a don't-care
    const minterms = (value: string) => [...table].flatMap((v, m) => (v === value ? [m] : []))
    const cover = cubes(qm(3, minterms('1'), minterms('2')).cover, 3)
    const right = [...table].every(
      (v, m) => v === '2' || cover.some((cube) => contains(cube, m)) === (v === '1'),
    )
    if (!right) wrong.push(table)
  }
  assert.deepEqual(wrong, [])
})
