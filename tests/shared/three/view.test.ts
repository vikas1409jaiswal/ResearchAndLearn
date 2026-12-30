// Spec 06: camera views (requirement 5), the colour map (rules) and the start of the clock (requirement 8)
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { cameraPosition, VIEWS } from '../../../shared/src/three/math/camera.ts'
import { colorMap, cssColor, share } from '../../../shared/src/three/math/color.ts'
import type { Vec3 } from '../../../shared/src/three/math/vec.ts'
import { reducedMotion, useClock, type Clock } from '../../../shared/src/three/useClock.ts'
import { near } from '../../support/near.ts'

const target: Vec3 = [1, 2, 3]
const from = (view: keyof typeof VIEWS) => cameraPosition({ ...VIEWS[view], dist: 10, target })

test('front, side, top and isometric views with Z up', () => {
  // front looks along +y, side along -x, both level
  near(from('front'), [1, -8, 3])
  near(from('side'), [11, 2, 3])
  // top: straight above, to within the small tilt that keeps "up" defined
  near(from('top'), [1, 2, 13], 0.05)
  // isometric: the three axes are seen equally, so the direction is (1, -1, 1)/sqrt(3)
  const d = 10 / Math.sqrt(3)
  near(from('iso'), [1 + d, 2 - d, 3 + d], 0.01)
})

test('the colour map runs from dark purple to yellow and gets steadily lighter', () => {
  // The ends of viridis: #440154 and #fde725
  assert.equal(cssColor(0), 'rgb(68,1,84)')
  assert.equal(cssColor(1), 'rgb(253,231,37)')
  // Relative luminance (WCAG): value can then be read without telling hues apart
  const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  const lightness = (v: number) => {
    const [r, g, b] = colorMap(v).map(linear)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  for (let i = 1; i <= 100; i++)
    assert.ok(lightness(i / 100) > lightness((i - 1) / 100), `not lighter at ${i / 100}`)
})

test('values outside the range take the end colours', () => {
  near(colorMap(-1), colorMap(0))
  near(colorMap(2), colorMap(1))
  near(colorMap(NaN), colorMap(0))
})

test('share of a value in its range', () => {
  near(share(15, 10, 30), 0.25)
  near(share(5, 5, 5), 0.5)
})

/** The clock as a lab gets it when it first appears. */
function firstClock(reduce: boolean): Clock {
  Object.assign(globalThis, {
    matchMedia: (query: string) => ({ matches: reduce && query === '(prefers-reduced-motion: reduce)' }),
  })
  let clock: Clock | undefined
  function Probe() {
    clock = useClock(8)
    return null
  }
  try {
    assert.equal(reducedMotion(), reduce)
    renderToStaticMarkup(createElement(Probe))
  } finally {
    Reflect.deleteProperty(globalThis, 'matchMedia')
  }
  return clock!
}

test('with reduced motion the clock waits for play; without it, it runs', () => {
  const still = firstClock(true)
  assert.equal(still.playing, false)
  assert.equal(still.t, 0)
  const moving = firstClock(false)
  assert.equal(moving.playing, true)
  assert.equal(moving.duration, 8)
  assert.equal(moving.speed, 1)
})
