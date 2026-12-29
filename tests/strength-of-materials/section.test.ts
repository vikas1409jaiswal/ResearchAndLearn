// Lengths in mm. The code integrates in strips, so the tolerance is a fraction of the exact value.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { makeSection } from '../../strength-of-materials/src/lib/section.ts'
import { near } from '../support/near.ts'

type Section = ReturnType<typeof makeSection>
type Property = 'A' | 'I' | 'S' | 'Zp' | 'c'
/** Properties of a section, divided by the exact ones, are 1. */
function has(section: Section, exact: Partial<Record<Property, number>>, tolerance: number) {
  for (const [name, value] of Object.entries(exact))
    near(section[name as Property] / value, 1, tolerance, `${name}/${value}`)
}

test('rectangle 40 x 100', () => {
  const s = makeSection('rect', 40, 100, 0, 0)
  // bh, bh^3/12, bh^2/6, bh^2/4
  has(s, { A: 4000, I: 4e7 / 12, S: 4e5 / 6, Zp: 1e5, c: 50 }, 1e-5)
  near(s.Q(0) / 50_000, 1, 1e-5) // bh^2/8
  near(s.Q(20) / 42_000, 1, 1e-5) // (b/2)(h^2/4 - y^2) = 20(2500 - 400)
  near(s.Q(50), 0)
})

test('circle of diameter 100: the height is the diameter', () => {
  const s = makeSection('circle', 100, 7, 0, 0)
  const d = 100
  has(
    s,
    { A: (Math.PI * d ** 2) / 4, I: (Math.PI * d ** 4) / 64, S: (Math.PI * d ** 3) / 32, Zp: d ** 3 / 6 },
    1e-3,
  )
  assert.equal(s.H, 100)
  near(s.Q(0) / ((2 * 50 ** 3) / 3), 1, 1e-3)
  near([s.w(0), s.w(30), s.w(50)], [100, 80, 0]) // 2 sqrt(50^2 - 30^2)
})

test('I-beam 100 x 200, flanges 10, web 6', () => {
  const s = makeSection('ibeam', 100, 200, 10, 6)
  // A = 2·100·10 + 180·6; I = (100·200^3 - 94·180^3)/12; Zp = 100·10·190 + 6·180^2/4
  has(s, { A: 3080, I: 251_792_000 / 12, S: 251_792_000 / 1200, Zp: 238_600 }, 1e-4)
  near(s.Q(90) / 95_000, 1, 1e-4) // the flange alone: 100·10·95
  near(s.Q(0) / 119_300, 1, 1e-4) // half of Zp
  assert.deepEqual([s.w(0), s.w(-89), s.w(95), s.w(-95)], [6, 6, 100, 100])
})

test('an I-beam whose web is as wide as its flanges is a rectangle', () => {
  const [beam, rect] = [makeSection('ibeam', 40, 100, 10, 40), makeSection('rect', 40, 100, 0, 0)]
  near([beam.A, beam.I, beam.Zp], [rect.A, rect.I, rect.Zp], 1e-6)
})

test('no material beyond the section, and strips run from edge to edge', () => {
  for (const type of ['rect', 'circle', 'ibeam'] as const) {
    const s = makeSection(type, 80, 80, 10, 6)
    assert.deepEqual([s.w(40.1), s.w(-40.1)], [0, 0], type)
    near([s.ys[0], s.ys.at(-1)!], [-40, 40])
  }
})

test('shape factor and largest shear stress: 1.5 and 1.5 V/A for a rectangle, 1.70 and 4/3 V/A for a circle', () => {
  const factors = (s: Section) => [s.Zp / s.S, (s.Q(0) * s.A) / (s.I * s.w(0))] // V Q/(I b) over V/A
  near(factors(makeSection('rect', 40, 100, 0, 0)), [1.5, 1.5], 1e-3)
  near(factors(makeSection('circle', 100, 100, 0, 0)), [16 / (3 * Math.PI), 4 / 3], 2e-3)
})
