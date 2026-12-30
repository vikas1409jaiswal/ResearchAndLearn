// Spec 08, requirement 3: the path view places courses in levels and marks all that comes before one
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { before, direct, levels, type Node } from '../../home/src/path.ts'
import { catalogue } from '../support/catalogue.ts'

const node = (slug: string, ...needs: string[]): Node => ({ slug, needs })
// a -> b -> d, a -> c -> d -> e, and e also names a directly; f stands alone
const graph = [node('e', 'd', 'a'), node('d', 'b', 'c'), node('b', 'a'), node('c', 'a'), node('a'), node('f')]
const sorted = (set: Iterable<string>) => [...set].sort()

test('a level is one more than the highest level needed, in whatever order the courses come', () => {
  assert.deepEqual(Object.fromEntries(levels(graph)), { a: 0, b: 1, c: 1, d: 2, e: 3, f: 0 })
})

test('everything before a course is marked, and nothing else', () => {
  assert.deepEqual(sorted(before('e', graph)), ['a', 'b', 'c', 'd'])
  assert.deepEqual(sorted(before('b', graph)), ['a'])
  assert.deepEqual(sorted(before('a', graph)), [])
  assert.deepEqual(sorted(before('f', graph)), [])
})

test('a prerequisite outside the branch is ignored', () => {
  const few = [node('x', 'elsewhere'), node('y', 'x', 'elsewhere')]
  assert.deepEqual(Object.fromEntries(levels(few)), { x: 0, y: 1 })
  assert.deepEqual(sorted(before('y', few)), ['x'])
})

test('a line already implied by another is not needed, and no prerequisite is lost', () => {
  assert.deepEqual(direct('e', graph), ['d'])
  assert.deepEqual(sorted(direct('d', graph)), ['b', 'c'])
})

const branchNodes = (branch: string): Node[] =>
  catalogue.orders[branch].map((slug) => node(slug, ...catalogue.courses[slug].needs))

for (const branch of Object.keys(catalogue.orders)) {
  test(`${branch}: every course has a level, and the lines lead to exactly its prerequisites`, () => {
    const courses = branchNodes(branch)
    const level = levels(courses)
    assert.deepEqual(sorted(level.keys()), sorted(catalogue.orders[branch]))
    for (const { slug } of courses) {
      // The closure of the catalogue, worked out here: add needs until nothing is new
      const wanted = new Set(catalogue.courses[slug].needs)
      for (const need of wanted) for (const more of catalogue.courses[need].needs) wanted.add(more)
      assert.deepEqual(sorted(before(slug, courses)), sorted(wanted), slug)

      const needs = catalogue.courses[slug].needs.map((n) => level.get(n)!)
      assert.equal(level.get(slug), needs.length ? Math.max(...needs) + 1 : 0, slug)

      const drawn = new Set(direct(slug, courses))
      for (const n of drawn) for (const more of direct(n, courses)) drawn.add(more)
      assert.deepEqual(sorted(drawn), sorted(wanted), `${slug}: lines`)
    }
  })
}

test('Mechanical: levels and prerequisites worked by hand from the catalogue', () => {
  const courses = branchNodes('Mechanical')
  const level = levels(courses)
  // maths I 0; mechanics 1; fluids needs mechanics and maths I, so 2; heat needs thermo (1) and fluids (2)
  assert.deepEqual(
    ['engineering-mathematics-1', 'engineering-mechanics', 'fluid-mechanics', 'heat-transfer'].map((s) =>
      level.get(s),
    ),
    [0, 1, 2, 3],
  )
  assert.deepEqual(sorted(before('heat-transfer', courses)), [
    'engineering-mathematics-1',
    'engineering-mechanics',
    'fluid-mechanics',
    'thermodynamics',
  ])
})
