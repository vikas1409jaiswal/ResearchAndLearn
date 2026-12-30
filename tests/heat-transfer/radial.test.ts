// Spec 05, requirement 8: the equations of the radial conduction lab, and every number of the reference lesson
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  conductionResistance,
  convectionResistance,
  criticalRadius,
  heatLoss,
  type Layer,
  type Shape,
  temperatureAt,
} from '../../heat-transfer/src/lib/radial.ts'
import { read } from '../support/courses.ts'
import { near } from '../support/near.ts'

const PI = Math.PI

// The equations, with values worked by hand

test('conduction resistance of a cylinder and a sphere', () => {
  // ln(r2/r1)/(2 pi k) with r2/r1 = e and k = 1/(2 pi): 1/1
  near(conductionResistance('cylinder', 1, Math.E, 1 / (2 * PI)), 1)
  // (1/1 - 1/2)/(4 pi k) with k = 1/(8 pi): 0.5/0.5
  near(conductionResistance('sphere', 1, 2, 1 / (8 * PI)), 1)
  // no layer, no resistance
  near(conductionResistance('cylinder', 0.03, 0.03, 0.05), 0)
  near(conductionResistance('sphere', 0.5, 0.5, 0.03), 0)
})

test('a thin layer is a plane wall, and a sphere keeps a finite resistance', () => {
  // t/(kA) with A = 2 pi r L (L = 1 m) or 4 pi r^2; relative error of order t/r = 1e-6
  const [r, t, k] = [0.1, 1e-7, 0.2]
  near(conductionResistance('cylinder', r, r + t, k) / (t / (k * 2 * PI * r)), 1, 1e-5)
  near(conductionResistance('sphere', r, r + t, k) / (t / (k * 4 * PI * r * r)), 1, 1e-5)
  // r2 -> infinity: 1/(4 pi k r1)
  near(conductionResistance('sphere', r, 1e12, k), 1 / (4 * PI * k * r), 1e-9)
})

test('convection resistance of the outer surface', () => {
  // cylinder: 1/(2 pi r h) with r = 1/(2 pi), h = 2: 1/2
  near(convectionResistance('cylinder', 1 / (2 * PI), 2), 0.5)
  // sphere: 1/(4 pi r^2 h) with r = 2, h = 1/(16 pi): 1/(4 pi 4/(16 pi)) = 1
  near(convectionResistance('sphere', 2, 1 / (16 * PI)), 1)
})

test('critical radius is k/h for a cylinder and 2k/h for a sphere', () => {
  near(criticalRadius('cylinder', 0.15, 10), 0.015)
  near(criticalRadius('sphere', 0.15, 10), 0.03)
})

const pipe: Layer = { shape: 'cylinder', r1: 0.01, r2: 0.01, k: 0.15, h: 10, dT: 60 }

test('a bare body loses h A dT', () => {
  // cylinder, 1 m: 10 * 2 pi 0.01 * 60 = 12 pi
  near(heatLoss(pipe), 12 * PI)
  // sphere: 10 * 4 pi 0.5^2 * 223 = 2230 pi
  near(heatLoss({ ...pipe, shape: 'sphere', r1: 0.5, r2: 0.5, dT: 223 }), 2230 * PI, 1e-8)
})

test('an outer radius below the bare radius means no insulation', () => {
  for (const shape of ['cylinder', 'sphere'] as Shape[])
    near(heatLoss({ ...pipe, shape, r1: 0.03, r2: 0.01 }), heatLoss({ ...pipe, shape, r1: 0.03, r2: 0.03 }))
})

test('heat loss is largest at the critical radius', () => {
  // ln 1.5/(2 pi 0.15) = 0.405465/0.942478 = 0.430212; 1/(2 pi 0.015 10) = 1.061033; 60/1.491245 = 40.235
  near(heatLoss({ ...pipe, r2: 0.015 }), 40.235, 1e-3)
  for (const shape of ['cylinder', 'sphere'] as Shape[]) {
    const rc = shape === 'cylinder' ? 0.015 : 0.03
    const q = (r2: number) => heatLoss({ ...pipe, shape, r2 })
    assert.ok(q(rc) > q(rc * 0.99) && q(rc) > q(rc * 1.01), shape)
  }
})

test('a body larger than the critical radius loses less with every layer', () => {
  let last = Infinity
  for (let r2 = 0.03; r2 <= 0.08; r2 += 0.005) {
    const q = heatLoss({ ...pipe, r1: 0.03, r2 })
    assert.ok(q < last, `${r2}`)
    last = q
  }
})

test('heat loss is proportional to the temperature difference, inwards when it is negative', () => {
  const at = (dT: number) => heatLoss({ ...pipe, r2: 0.02, dT })
  near(at(120), 2 * at(60))
  near(at(-60), -at(60))
  near(at(0), 0)
})

test('the ends of the sliders give finite losses', () => {
  for (const r1 of [0.005, 0.03])
    for (const r2 of [0.01, 0.08])
      for (const k of [0.03, 0.5])
        for (const h of [5, 50]) {
          const q = heatLoss({ ...pipe, r1, r2, k, h })
          assert.ok(Number.isFinite(q) && q > 0, `${[r1, r2, k, h]}: ${q}`)
        }
})

// Spec 06, requirement 10: the temperature that colours the cut-away pipe, from the thermal-resistance solution

const lagged = { r1: 0.01, r2: 0.02, k: 0.15, h: 10, dT: 60 }

test('pipe temperature: dT at the bare surface, q times the air resistance at the outside', () => {
  near(temperatureAt(lagged, 0.01), 60)
  // ln 2/(2 pi 0.15) = 0.735452; 1/(2 pi 0.02 10) = 0.795775; 60 0.795775/1.531227 = 31.182
  near(temperatureAt(lagged, 0.02), 31.182, 1e-3)
  // at sqrt(r1 r2) half the conduction resistance is passed: 60 - 60 0.367726/1.531227 = 45.591
  near(temperatureAt(lagged, 0.01 * Math.SQRT2), 45.591, 1e-3)
})

test("pipe temperature satisfies Fourier's law: the same heat crosses every radius", () => {
  // q = -k 2 pi r dT/dr, with q = 60/1.531227 = 39.184 W/m
  const d = 1e-7
  for (const r of [0.011, 0.013, 0.016, 0.019]) {
    const slope = (temperatureAt(lagged, r + d) - temperatureAt(lagged, r - d)) / (2 * d)
    near(-0.15 * 2 * PI * r * slope, 39.184, 1e-2)
  }
})

test('pipe temperature outside the layer, without insulation, and for a cold pipe', () => {
  near(temperatureAt(lagged, 0.005), 60)
  near(temperatureAt(lagged, 0.05), temperatureAt(lagged, 0.02))
  // an outer radius below the bare radius means no insulation: the surface is the outside
  for (const r of [0.01, 0.03]) near(temperatureAt({ ...lagged, r1: 0.03, r2: 0.01 }, r), 60)
  near(temperatureAt({ ...lagged, dT: -60 }, 0.02), -31.182, 1e-3)
})

// The numbers of the lesson text, recomputed from the physics that the text states.
// SI units. These formulas are written out here so that the text is not checked against the lab's own code.

const lnR = (r1: number, r2: number, k: number) => Math.log(r2 / r1) / (2 * PI * k)
const airR = (r: number, h: number) => 1 / (2 * PI * r * h)

const before = read('heat-transfer/src/content/07.0.html')
const after = read('heat-transfer/src/content/07.1.html')

/** The text shows each of these. A number must not be part of a longer one. */
function shows(text: string, ...expected: string[]) {
  for (const value of expected) {
    const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const start = /^\d/.test(value) ? '(?<![\\d.])' : ''
    const end = /\d$/.test(value) ? '(?!\\.?\\d)' : ''
    assert.match(text, new RegExp(start + escaped + end), `not shown: ${value}`)
  }
}

/** The blocks of the text that begin with `mark`, each up to the next one. */
const blocks = (mark: string, end: string) =>
  after
    .split(mark)
    .slice(1)
    .map((b) => b.split(end)[0])
const examples = blocks('<div class="example">', '</section>')
const problems = blocks('<li class="problem">', '</section>')
const answerOf = (problem: string) => problem.match(/<details class="answer">[\s\S]*?<\/details>/)![0]

/** Where the loss with insulation equals that of the bare pipe: ln x = (k/(h r1))(1 - 1/x), x = r2/r1 > 1. */
function breakEven(r1: number, k: number, h: number): number {
  const excess = (x: number) => lnR(r1, x * r1, k) + airR(x * r1, h) - airR(r1, h)
  // excess < 0 (more loss than bare) at the critical radius, > 0 far out
  let [lo, hi] = [k / (h * r1), 100]
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2
    if (excess(mid) < 0) lo = mid
    else hi = mid
  }
  return lo
}

test('the warning before the lab: with h falling as r^-1/4 the critical radius is 0.75 k/h', () => {
  // R' = ln(r/r1)/(2 pi k) + 1/(2 pi C r^(3/4)); dR'/dr = 0: 1/(k r) = (3/4)/(C r^(7/4)), so r h = C r^(3/4) = 3k/4
  const [k, C] = [0.15, 2]
  const rc = ((3 * k) / (4 * C)) ** (4 / 3)
  const total = (r: number) => lnR(0.001, r, k) + airR(r, C * r ** -0.25)
  assert.ok(total(rc) < total(0.99 * rc) && total(rc) < total(1.01 * rc))
  shows(before, 'r_2h=\\tfrac34k', '0.75\\,k/h')
})

test('the lesson has two examples and five problems, all of which are recomputed below', () => {
  assert.equal(examples.length, 2)
  assert.equal(problems.length, 5)
})

test('Try this', () => {
  const text = after.split('<h3>Try this</h3>')[1].split('<section')[0]
  const [r1, k, h] = [0.01, 0.15, 10]
  shows(text, '0.15/10', '10 mm', 'from 10 to 15 mm')
  // r_c = 0.15/10 = 0.015 m
  shows(text, `=${((k / h) * 1000).toFixed(0)}$ mm`)
  // "q' rises" from 10 mm to 15 mm
  assert.ok(lnR(r1, 0.015, k) + airR(0.015, h) < airR(r1, h))
  // ln x = 1.5 (1 - 1/x): x = 2.39 gives -0.0011, x = 2.40 gives +0.0005, so r2 = 24.0 mm
  shows(text, `about ${(breakEven(r1, k, h) * r1 * 1000).toFixed(0)} mm`)
  // r1 = 30 mm is larger than r_c = 15 mm: the resistance only grows
  shows(text, 'r_1=30')
  assert.ok(0.03 > k / h)
  assert.ok(lnR(0.03, 0.0301, k) + airR(0.0301, h) > airR(0.03, h))
  // a fan: at h = 50 (the top of the slider) r_c = 3 mm, below the 10 mm pipe
  assert.ok(k / 50 < r1)
})

test('worked example 1: the insulated steam pipe', () => {
  const text = examples[0]
  shows(text, '30 mm', '180', '40 mm', 'k=0.05', '25', 'h=10')
  const [r1, r2, k, h, T1, Tair] = [0.03, 0.03 + 0.04, 0.05, 10, 180, 25]
  // ln(70/30)/(2 pi 0.05) = 0.847298/0.314159 = 2.6970; 1/(2 pi 0.07 10) = 0.22736
  const cond = lnR(r1, r2, k)
  const air = airR(r2, h)
  // 155/2.92440 = 53.002; 25 + 53.002 * 0.22736 = 37.051
  const q = (T1 - Tair) / (cond + air)
  const bare = (T1 - Tair) / airR(r1, h) // 2 pi 0.03 10 155 = 292.17
  shows(text, `r_2=${(r2 * 1000).toFixed(0)}$ mm`, `r_c=k/h=${((k / h) * 1000).toFixed(0)}$ mm`)
  shows(text, cond.toFixed(3), air.toFixed(3), (cond + air).toFixed(3), q.toFixed(1))
  shows(text, (Tair + q * air).toFixed(1), `=${bare.toFixed(0)}$ W/m`, (T1 - Tair).toFixed(0))
  shows(text, `saves ${(100 * (1 - q / bare)).toFixed(0)} %`) // 1 - 53.00/292.17 = 0.8186
})

test('worked example 2: insulating a wire', () => {
  const text = examples[1]
  shows(text, 'diameter 2 mm', '4 W per metre', '30', 'h=8', '2 mm of insulation', 'k=0.16')
  const [r1, r2, q, k, h, Tair] = [0.001, 0.001 + 0.002, 4, 0.16, 8, 30]
  // 4/(2 pi 0.001 8) = 4/0.050265 = 79.577
  const bare = q * airR(r1, h)
  // ln 3/(2 pi 0.16) = 1.09281; 1/(2 pi 0.003 8) = 6.63146; 4 * 7.72427 = 30.897
  const cond = lnR(r1, r2, k)
  const air = airR(r2, h)
  const covered = q * (cond + air)
  shows(text, `r_c=0.16/8=${((k / h) * 1000).toFixed(0)}$ mm`, `of ${(r2 * 1000).toFixed(0)} mm`)
  shows(text, bare.toFixed(1), (Tair + bare).toFixed(1))
  shows(text, cond.toFixed(3), air.toFixed(3), (cond + air).toFixed(3))
  shows(text, covered.toFixed(1), (Tair + covered).toFixed(1))
  shows(text, `by ${(bare - covered).toFixed(1)} K`) // 79.577 - 30.897 = 48.680
  // I^2 R' is proportional to dT at fixed total thermal resistance: sqrt(79.577/30.897) = 1.6049
  const ratio = Math.sqrt(bare / covered)
  shows(text, `=${ratio.toFixed(2)}$`, `${(100 * (ratio - 1)).toFixed(0)} % more current`)
})

test('problem 1: critical radius of a cylinder and a sphere', () => {
  const [k, h] = [0.17, 8.5]
  shows(problems[0], 'k=0.17', 'h=8.5')
  const rc = k / h // 0.020 m; sphere 0.040 m
  shows(
    answerOf(problems[0]),
    `${(rc * 1000).toFixed(0)} mm for the cylinder`,
    `${(2 * rc * 1000).toFixed(0)} mm for the sphere`,
  )
  shows(problems[0], `=${rc.toFixed(3)}$ m`, `=${(2 * rc).toFixed(3)}$ m`)
})

test('problem 2: conduction resistance of one metre', () => {
  shows(problems[1], 'k=0.08', '25 mm to 50 mm')
  // ln 2/(2 pi 0.08) = 0.693147/0.502655 = 1.3790
  const R = lnR(0.025, 0.05, 0.08)
  shows(answerOf(problems[1]), `${R.toFixed(2)} m·K/W`)
  shows(problems[1], Math.log(2).toFixed(3), (2 * PI * 0.08).toFixed(3), `=${R.toFixed(2)}$ m·K/W`)
})

test('problem 3: loss of an insulated pipe', () => {
  shows(problems[2], 'radius 25 mm', '120', '25 mm of insulation', 'k=0.06', '20', 'h=15')
  // ln 2/(2 pi 0.06) = 1.83864; 1/(2 pi 0.05 15) = 0.21221; 100/2.05084 = 48.760
  const cond = lnR(0.025, 0.05, 0.06)
  const air = airR(0.05, 15)
  const q = (120 - 20) / (cond + air)
  shows(answerOf(problems[2]), `${q.toFixed(1)} W/m`)
  shows(problems[2], cond.toFixed(3), air.toFixed(3), (cond + air).toFixed(3), `=${q.toFixed(1)}$ W/m`)
})

test('problem 4: heat leaking into a sphere of liquid nitrogen', () => {
  shows(problems[3], 'radius 0.5 m', '−196', '0.1 m of insulation', 'k=0.03', '27', 'h=10')
  const [r1, r2, k, h] = [0.5, 0.6, 0.03, 10]
  // (2 - 1.66667)/(4 pi 0.03) = 0.88419; 1/(4 pi 0.36 10) = 0.02210; 223/0.90630 = 246.06
  const cond = (1 / r1 - 1 / r2) / (4 * PI * k)
  const air = 1 / (4 * PI * r2 * r2 * h)
  const dT = 27 - -196
  const q = dT / (cond + air)
  shows(answerOf(problems[3]), `${q.toFixed(0)} W`)
  shows(problems[3], cond.toFixed(3), air.toFixed(3), (cond + air).toFixed(3))
  shows(problems[3], `q=${dT}/`, `=${q.toFixed(0)}$ W`)
})

test('problem 5: outer radius at which insulation starts to help', () => {
  shows(problems[4], 'radius 10 mm', 'k=0.15', 'h=10')
  const [r1, k, h] = [0.01, 0.15, 10]
  // h r1/k = 0.1/0.15 = 2/3, k/(h r1) = 1.5; root of ln x = 1.5 (1 - 1/x) lies between 2.39 and 2.40
  const x = breakEven(r1, k, h)
  near((h * r1) / k, 2 / 3)
  shows(problems[4], 'hr_1/k=2/3', `=${(k / (h * r1)).toFixed(1)}\\left`)
  shows(problems[4], `x=${x.toFixed(2)}`, `r_2=${(x * r1 * 1000).toFixed(1)}$ mm`)
  shows(answerOf(problems[4]), `${(x * r1 * 1000).toFixed(1)} mm`)
})
