import { SphereGeometry } from 'three'
import { ballArc } from '../../../shared/src/three/math/solid.ts'
// Spec 06: the mesh building and layout functions behind Body, Section, Deformed, Graph3D and Cells
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { between, gridLayout, treeLayout } from '../../../shared/src/three/math/layout.ts'
import { annulus, deform, planeCut } from '../../../shared/src/three/math/solid.ts'
import { add, length, scale, sub, unit } from '../../../shared/src/three/math/vec.ts'
import { near } from '../../support/near.ts'

const PI = Math.PI

test('vectors', () => {
  near(add([1, 2, 3], [4, 5, 6]), [5, 7, 9])
  near(sub([4, 5, 6], [1, 2, 3]), [3, 3, 3])
  near(scale([1, -2, 3], 2), [2, -4, 6])
  near(length([2, 3, 6]), 7)
  near(unit([0, 3, 4]), [0, 0.6, 0.8])
  near(unit([0, 0, 0]), [0, 0, 0])
})

test('the outline of a cut ring has the area of a sector of an annulus', () => {
  const [rIn, rOut, from, to] = [1, 2, 0, PI / 2]
  const points = annulus(rIn, rOut, from, to)
  for (const p of points) {
    const r = Math.hypot(...p)
    assert.ok(Math.abs(r - rIn) < 1e-9 || Math.abs(r - rOut) < 1e-9, `${r}`)
  }
  // Shoelace; area = (to - from)(rOut^2 - rIn^2)/2 = 3 pi/4
  const area = points.reduce((sum, [x, y], i) => {
    const [u, v] = points[(i + 1) % points.length]
    return sum + (x * v - u * y) / 2
  }, 0)
  near(Math.abs(area), (3 * PI) / 4, 1e-3)
})

test('a plane cuts a triangle in a segment, and misses it when it is outside', () => {
  const triangle = [0, 0, 0, 2, 0, 0, 0, 2, 0]
  // x = 1 cuts the edge along x at (1, 0, 0) and the long edge at (1, 1, 0)
  const cut = planeCut(triangle, [0, 1, 2], 0, 1)
  assert.equal(cut.length, 1)
  const ends = [...cut[0]].sort((a, b) => a[1] - b[1])
  near(ends.flat(), [1, 0, 0, 1, 1, 0])
  assert.equal(planeCut(triangle, [0, 1, 2], 0, 3).length, 0)
  assert.equal(planeCut(triangle, [0, 1, 2], 2, 1).length, 0)
})

test('the section of a tetrahedron is a closed triangle of the right size', () => {
  // Corners at the origin and on the axes at 1; z = 0.5 leaves a right triangle with legs 0.5
  const positions = [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1]
  const cut = planeCut(positions, [0, 2, 1, 0, 1, 3, 0, 3, 2, 1, 2, 3], 2, 0.5)
  assert.equal(cut.length, 3)
  for (const p of cut.flat()) near(p[2], 0.5)
  near(
    cut.reduce((sum, [a, b]) => sum + length(sub(a, b)), 0),
    1 + Math.SQRT1_2,
  )
})

test('a deformed mesh moves by the displacement times the magnification', () => {
  // u = (0, 0, -x^2): at (2, 1, 0) it is 4 downwards, drawn 10 times as large
  const { positions, moved } = deform([0, 0, 0, 2, 1, 0], ([x]) => [0, 0, -x * x], 10)
  near(positions, [0, 0, 0, 2, 1, -40])
  near(moved, [0, 4])
  near(deform([2, 1, 0], ([x]) => [0, 0, -x * x], 0).positions, [2, 1, 0])
})

test('a tree is drawn downwards with each parent over its children', () => {
  // 0 has children 1 and 2; 1 has children 3 and 4. Leaves 3, 4, 2 at x = 0, 1, 2; node 1 at 0.5; root at 1.25;
  // then everything moved left by the middle of the leaves, 1.
  const places = treeLayout([-1, 0, 0, 1, 1])
  near(places.flat(), [0.25, 0, 0, -0.5, 0, -1, 1, 0, -1, -1, 0, -2, 0, 0, -2])
})

test('a point a share of the way from a to b', () => {
  near(between([1, 2, 3], [5, 6, 7], 0), [1, 2, 3])
  near(between([1, 2, 3], [5, 6, 7], 0.25), [2, 3, 4])
  near(between([1, 2, 3], [5, 6, 7], 1), [5, 6, 7])
})

test('cells go row by row from the top, centred on the origin', () => {
  near(gridLayout(2, 3, 2).flat(), [-2, 0, 1, 0, 0, 1, 2, 0, 1, -2, 0, -1, 0, 0, -1, 2, 0, -1])
})

test('the wedge cut out of a ball faces −y, the front', () => {
  const ball = new SphereGeometry(1, 48, 32, ...ballArc(90)).rotateX(Math.PI / 2)
  const at = ball.getAttribute('position')
  let inGap = 0,
    behind = 0
  for (let i = 0; i < at.count; i++) {
    // degrees away from −y, around the z axis
    const [x, y] = [at.getX(i), at.getY(i)]
    if (Math.hypot(x, y) < 1e-6) continue
    const away = Math.abs((Math.atan2(x, -y) * 180) / Math.PI)
    if (away < 44) inGap++
    if (away > 170) behind++
  }
  assert.equal(inGap, 0)
  assert.ok(behind > 0)
})
