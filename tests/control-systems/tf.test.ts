// Expected values are inverse Laplace transforms worked by hand
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fresp, logspace, pmul, stepInfo, tfSim, unwrap } from '../../control-systems/src/lib/tf.ts'
import { near } from '../support/near.ts'

const step = () => 1
/** The response equals y(t) at every sample. */
function follows(num: number[], den: number[], y: (t: number) => number, u: (t: number) => number = step) {
  const sim = tfSim(num, den, u, 5)
  near(sim.t.slice(0, 3), [0, 0.01, 0.02])
  near(sim.t.at(-1)!, 5)
  near(sim.y, sim.t.map(y), 1e-7)
}

test('first-order step: 63.2 % after one time constant', () => {
  const { t, y } = tfSim([6], [4, 2], step, 10) // 6/(4s + 2) = 3/(2s + 1): gain 3, time constant 2
  const i = t.findIndex((x) => Math.abs(x - 2) < 1e-9)
  near(y[i], 3 * (1 - Math.exp(-1)), 1e-7)
  near(y[i] / 3, 0.632, 5e-4)
})

test('step responses with a known inverse transform', () => {
  follows([1], [1, 1], (t) => 1 - Math.exp(-t))
  follows([1], [1, 0, 0], (t) => t ** 2 / 2)
  // 1/(s^2 + s + 1): zeta = 0.5, wd = sqrt(0.75)
  const wd = Math.sqrt(0.75)
  follows([1], [1, 1, 1], (t) => 1 - Math.exp(-t / 2) * (Math.cos(wd * t) + (0.5 / wd) * Math.sin(wd * t)))
})

test('zeros and a numerator of the same order as the denominator', () => {
  follows([1, 2], [1, 1], (t) => 2 - Math.exp(-t)) // (s + 2)/(s(s + 1)) = 2/s - 1/(s + 1)
  follows([1, 0, 0], [1, 0, 1], Math.cos) // s/(s^2 + 1)
  follows([1, 2], [1, 3, 2], (t) => 1 - Math.exp(-t)) // (s + 2) cancels
})

test('a ramp input', () => {
  // 1/(s^2(s + 1)) = 1/s^2 - 1/s + 1/(s + 1): lags the ramp by 1
  follows(
    [1],
    [1, 1],
    (t) => t - 1 + Math.exp(-t),
    (t) => t,
  )
})

test('the step size and the number of steps per sample can be chosen', () => {
  near(tfSim([1], [1, 1], step, 1, 0.1, 2).t, [0, 0.2, 0.4, 0.6, 0.8, 1])
})

test('a response that grows without limit ends in NaN and has no step data', () => {
  const { t, y } = tfSim([1], [1, -5], step, 10)
  near(y[100], (Math.exp(5) - 1) / 5, 1e-5) // t = 1
  assert.equal(t.length, y.length)
  assert.ok(Number.isNaN(y.at(-1)))
  assert.deepEqual(stepInfo(t, y), { os: NaN, tr: NaN, ts: NaN, peak: NaN })
})

test('step data of 1/(s + 1): rise time ln 9, settling time ln 50, no overshoot', () => {
  const { t, y } = tfSim([1], [1, 1], step, 10)
  const { os, tr, ts } = stepInfo(t, y)
  assert.equal(os, 0)
  near([tr, ts], [Math.log(9), Math.log(50)], 0.011) // one sample is 0.01
})

test('step data: overshoot is 100 exp(-pi zeta/sqrt(1 - zeta^2)) %, whatever the final value', () => {
  const os = 100 * Math.exp((-Math.PI * 0.5) / Math.sqrt(0.75)) // 16.3 % for zeta = 0.5
  for (const gain of [1, 2]) {
    const { t, y } = tfSim([gain], [1, 1, 1], step, 20)
    const info = stepInfo(t, y, gain)
    near(info.os, os, 0.01)
    near(info.peak, gain * (1 + os / 100), 1e-3)
  }
})

test('step data: settled from the start, and not settled at the end', () => {
  const flat = stepInfo([0, 1, 2], [1, 1, 1])
  assert.deepEqual([flat.os, flat.ts, flat.peak], [0, 0, 1])
  assert.ok(Number.isNaN(stepInfo([0, 1, 2], [0, 0.5, 0.9]).ts))
})

test('frequency response: magnitude and phase', () => {
  const at = (num: number[], den: number[], w: number) => {
    const { mag, ph } = fresp(num, den, w)
    return [mag, (ph * 180) / Math.PI]
  }
  near(at([1], [1, 1], 1), [Math.SQRT1_2, -45])
  near(at([5], [1, 0], 10), [0.5, -90]) // 5/(10j)
  near(at([1, 1], [1], Math.sqrt(3)), [2, 60]) // 1 + j sqrt(3)
  near(at([1], [1, 1, 1], 1), [1, -90]) // 1/(-1 + j + 1)
  near(at([6], [4, 2], 0), [3, 0])
})

test('logspace: equal ratios between the powers of ten', () => {
  near(logspace(-1, 2, 4), [0.1, 1, 10, 100])
})

test('unwrap: the phase of 1/(s + 1)^3 falls to -270 degrees without a jump', () => {
  const den = pmul(pmul([1, 1], [1, 1]), [1, 1])
  near(den, [1, 3, 3, 1])
  const w = logspace(-2, 3, 200)
  const phase = unwrap(w.map((x) => fresp([1], den, x).ph))
  near(
    phase,
    w.map((x) => -3 * Math.atan(x)),
    1e-9,
  )
  near(unwrap([-3, 3, -3]), [-3, 3 - 2 * Math.PI, -3])
})
