// Spec 13, definition of done: worked examples and practice answers recomputed independently.
// Each number is worked again from the data of the problem, without the course's lib/, and compared with what
// the lesson prints, to the last digit printed.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { read } from '../support/courses.ts'
import { near } from '../support/near.ts'

const { PI, sqrt, sin, cos, tan, atan, acos, exp, log, hypot } = Math
const DEG = PI / 180
const g = 9.81

const page = (id: string, side: 0 | 1) =>
  read(`engineering-mechanics/src/content/${id}.${side}.html`).replaceAll('\r\n', '\n')
const examples = (id: string) => page(id, 1).match(/<div class="example">[\s\S]*?<\/div>/g) ?? []
const answers = (id: string) =>
  [
    ...page(id, 1).matchAll(/<details class="answer">\s*<summary>Answer<\/summary>([\s\S]*?)<\/details>/g),
  ].map((m) => m[1].trim())

/** `text` prints the number `printed`, and that is `value` rounded to the digits shown. */
function shows(text: string, printed: string, value: number, what = '') {
  assert.ok(text.includes(printed), `${what}: "${printed}" is not in: ${text}`)
  const digits = printed.split('.')[1]?.length ?? 0
  near(Number(printed), value, 0.5 * 10 ** -digits + 1e-9, `${what}: printed`)
}
/** Worked example `k` (from 1) of a page prints `printed` for `value`. */
const ex = (id: string, k: number, printed: string, value: number) =>
  shows(examples(id)[k - 1] ?? '', printed, value, `${id} example ${k}`)
/** The answer of practice problem `k` (from 1) prints `printed` for `value`. */
const pr = (id: string, k: number, printed: string, value: number) =>
  shows(answers(id)[k - 1] ?? '', printed, value, `${id} problem ${k}`)
const says = (id: string, k: number, words: RegExp) =>
  assert.match(answers(id)[k - 1] ?? '', words, `${id} problem ${k}`)

type V = [number, number, number]
const add = (...v: V[]): V => v.reduce((a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], [0, 0, 0])
const times = (v: V, k: number): V => [v[0] * k, v[1] * k, v[2] * k]
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: V, b: V): V => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]

test('page 07: resultants and wrenches', () => {
  // Down positive for forces, clockwise for moments about x = 0
  ex('07', 1, '12', 10 - 6 + 8)
  ex('07', 1, '3.5', (10 * 1 - 6 * 4 + 8 * 7) / 12)
  const Res: V = [6, 10, 8]
  const M = add(cross([2, 0, 0], [0, 10, 0]), cross([0, 2, 0], [0, 0, 8]), cross([0, 0, 2], [6, 0, 0]))
  near(M, [16, 12, 20])
  const p = dot(Res, M) / dot(Res, Res)
  ex('07', 2, '1.88', p)
  const point = times(cross(Res, M), 1 / dot(Res, Res))
  for (const [i, s] of ['0.52', '0.04', '-0.44'].entries()) ex('07', 2, s, point[i])
  for (const [i, s] of ['11.28', '18.8', '15.04'].entries()) ex('07', 2, s, p * Res[i])
  pr('07', 1, '30', 100 * 0.3)
  pr('07', 2, '10', hypot(...cross([0, 0, 2], [3, 4, 0])))
  pr('07', 3, '100', 50 * 2)
  says('07', 3, /clockwise/)
  // R = (0,0,10), M = (0,40,30): p = 300/100, point = R × M / 100
  pr('07', 4, '3', 300 / 100)
  pr('07', 4, '-4', cross([0, 0, 10], [0, 40, 30])[0] / 100)
  // 5i at O and 5j at (0,0,1): M = (-5,0,0), p = -25/50, point = (0,0,25)/50
  pr('07', 5, '-0.5', -25 / 50)
  pr('07', 5, '0.5', 25 / 50)
  // "Each newton-metre adds 0.04 m to the pitch": dp/dC = R_z / R² for a couple about z
  shows(page('07', 0), '0.04', 8 / 200, '07 try this')
})

test('page 01: cables', () => {
  // Lami: angles opposite the cables are 150° and 120°, opposite the weight 90°
  ex('01', 1, '50', 100 * sin(150 * DEG))
  ex('01', 1, '86.6', 100 * sin(120 * DEG))
  // t = T/L: x 2t1 = 2t2, y 2t1 + t2 = 3t3, z t1 + 2t2 + 4t3 = 700, so t = 100 and lengths 3, 3, 5
  const t = 700 / 7
  for (const [cable, length] of [
    ['A', 3],
    ['B', 3],
    ['C', 5],
  ] as const)
    assert.ok(examples('01')[1].includes(`$T_${cable}=${length * t}$ N`), `01 example 2: T_${cable}`)
  pr('01', 1, '2.88', 1 / (2 * sin(10 * DEG)))
  pr('01', 2, '141.4', 200 / (2 * cos(45 * DEG)))
  pr('01', 3, '73.9', atan(2 * tan(60 * DEG)) / DEG)
  // Anchors 1 m above the knot and 2 m out: vertical part 1/√5 of each tension
  pr('01', 4, '223.6', (300 * sqrt(5)) / 3)
})

test('page 16: plates in space', () => {
  // About x: 2 T3 = 1 · 300; then T1 = T2 = (300 − 150)/2
  ex('16', 1, '150', 300 / 2)
  ex('16', 1, '75', 150 / 2)
  const vertical = (h: number) => h / hypot(2.5, h)
  const along = 2.5 / hypot(2.5, 2)
  const T = (1.25 * 200 + 1.5 * 100) / (2.5 * vertical(2))
  ex('16', 2, '256.1', T)
  const Bz = (2 * 200 + 3 * 100) / 4
  ex('16', 2, '175', Bz)
  ex('16', 2, '200', along * T)
  ex('16', 2, '-35', 200 + 100 - Bz - vertical(2) * T)
  says('16', 1, /Three; no/)
  pr('16', 3, '135', 75 + 60)
  pr('16', 3, '75', 75)
  pr('16', 3, '150', 150)
  pr('16', 4, '640.3', (1.25 * 200 + 2.5 * 300) / (2.5 * vertical(2)))
  pr('16', 5, '815.8', (1.25 * 200 + 1.5 * 100) / (2.5 * vertical(0.5)))
})

test('page 06: trusses', () => {
  // Rafters rise 3 in 5; each support gives 6 kN
  ex('06', 1, '10', 6 / (3 / 5))
  ex('06', 1, '8', (10 * 4) / 5)
  const L = hypot(2, 2.5)
  const leg = 30 / ((3 * 2.5) / L)
  ex('06', 2, '12.81', leg)
  ex('06', 2, '8.00', (leg * 2) / L)
  ex('06', 2, '4.62', (leg * 2) / L / (2 * cos(30 * DEG)))
  pr('06', 1, '20', 2 * 10)
  pr('06', 1, '16', 2 * 8)
  pr('06', 2, '13', 2 * 8 - 3)
  says('06', 3, /Yes/)
  // H = 8 kN towards A: F_B = F_C = −F_A/2 and (3/2) F_A (2/L) = −8
  const FA = -8 / ((1.5 * 2) / L)
  pr('06', 4, '8.54', -FA)
  pr('06', 4, '4.27', -FA / 2)
  says('06', 5, /Nothing/)
})

test('page 04: beams', () => {
  ex('04', 1, '15', 30 / 2)
  ex('04', 1, '45', (30 * 6) / 4)
  const RB = (20 * 2) / 8
  ex('04', 2, '5', RB)
  ex('04', 2, '15', 20 - RB)
  ex('04', 2, '22.5', 15 * 3 - (5 * 3 ** 2) / 2)
  pr('04', 1, '50', (4 * 10 ** 2) / 8)
  pr('04', 2, '-12', -4 * 3)
  pr('04', 3, '42', (20 * 3 * 7) / 10)
  // 10 m lab beam: R_A = 20·7/10 + 4·10/2 = 34; beyond the load V = 14 − 4x
  const x = (34 - 20) / 4
  pr('04', 4, '84.5', 34 * x - (4 * x * x) / 2 - 20 * (x - 3))
  pr('04', 4, '3.5', x)
  says('04', 5, /C\/2/)
})

test('page 02: friction, wedges and screws', () => {
  ex('02', 1, '200', 0.4 * 500)
  const N = 200 * cos(30 * DEG)
  ex('02', 2, '173.2', N)
  ex('02', 2, '43.3', 0.25 * N)
  ex('02', 2, '56.7', 100 - 0.25 * N)
  ex('02', 2, '143.3', 100 + 0.25 * N)
  pr('02', 1, '0.70', tan(35 * DEG))
  pr('02', 2, '16.7', atan(0.3) / DEG)
  says('02', 2, /tips/)
  pr('02', 3, '22.6', (2 * atan(0.2)) / DEG)
  const lead = atan(8 / (2 * PI * 25))
  const phi = atan(0.15)
  pr('02', 4, '50.6', 10000 * 0.025 * tan(phi + lead))
  pr('02', 5, '24.6', 10000 * 0.025 * tan(phi - lead))
})

test('page 09: belts', () => {
  ex('09', 1, '659', 100 * exp(0.3 * 2 * PI))
  const T2 = 1200 / exp(0.25 * 165 * DEG)
  ex('09', 2, '584', T2)
  ex('09', 2, '6.16', ((1200 - T2) * 10) / 1000)
  pr('09', 1, '110', 50 * exp(0.25 * PI))
  pr('09', 2, '2.08', log(10000 / 200) / 0.3 / (2 * PI))
  pr('09', 3, '9.94', exp((0.25 * PI) / sin(20 * DEG)))
  pr('09', 4, '8.0', ((800 - 800 / 3) * 15) / 1000)
  pr('09', 5, '257', 100 * exp(0.3 * PI))
  shows(page('09', 0), '6.6', exp(0.3 * 2 * PI), '09 try this')
})

test('page 08: centroids and inertia', () => {
  ex('08', 1, '1777', 2 * PI * 10 * PI * 3 ** 2)
  ex('08', 1, '1184', 2 * PI * 10 * 2 * PI * 3)
  const hole = PI * 20 ** 2
  const x = (9600 * 60 - hole * 85) / (9600 - hole)
  ex('08', 2, '56.23', x)
  const plate = (80 * 120 ** 3) / 12 + 9600 * (60 - x) ** 2
  const cut = (PI * 40 ** 4) / 64 + hole * (85 - x) ** 2
  ex('08', 2, '10.49', (plate - cut) / 1e6)
  says('08', 1, /2a\/\\pi/)
  pr('08', 2, '15', (600 * 5 + 400 * 30) / 1000)
  pr('08', 2, '20', (600 * 30 + 400 * 5) / 1000)
  says('08', 3, /bh\^3\/3/)
  says('08', 4, /5, 4, 2/)
  says('08', 5, /twice/)
})

test('page 10: virtual work', () => {
  ex('10', 1, '1192', 1000 / tan(40 * DEG))
  ex('10', 2, '49.1', (10 * g) / (2 * 1))
  pr('10', 1, '60', (300 * 0.2) / 1)
  says('10', 2, /x=1\$ stable, \$x=-1\$ unstable/)
  pr('10', 3, '-464', 1000 / tan(30 * DEG) - 5000 * (2 * 0.6 * cos(30 * DEG) - 0.6))
  // Largest load: W = k(2L sinθ − L tanθ) is greatest where cos³θ = 1/2
  const th = acos(Math.cbrt(0.5))
  pr('10', 4, '1351', 5000 * 0.6 * (2 * sin(th) - tan(th)))
  // "Try this": P = 0 near 21° and 50°, so P = W cot θ − T changes sign across each
  const P = (deg: number) => 1000 / tan(deg * DEG) - 5000 * 0.6 * (2 * cos(deg * DEG) - 1)
  assert.ok(P(20) * P(22) < 0 && P(49) * P(51) < 0)
})

test('page 03: projectiles', () => {
  ex('03', 1, '2.04', (2 * 20 * 0.5) / g)
  ex('03', 1, '5.10', 10 ** 2 / (2 * g))
  ex('03', 1, '35.3', (400 * sin(60 * DEG)) / g)
  // Envelope at y = −20: x² = (v²/2g + 20)·2v²/g
  const x = sqrt((400 / (2 * g) + 20) * ((2 * 400) / g))
  ex('03', 2, '57.4', x)
  ex('03', 2, '35.4', atan(400 / (g * x)) / DEG)
  pr('03', 1, '91.7', 900 / g)
  says('03', 2, /30\^\\circ\$ and \$60\^\\circ/)
  near((400 * sin(60 * DEG)) / g, 35.3, 0.05)
  pr('03', 3, '15.5', 400 / (2 * g) - (g * 400) / 800)
  pr('03', 4, '31.3', sqrt(g / 0.01))
})

test('page 11: curvilinear motion', () => {
  ex('11', 1, '2.25', 15 ** 2 / 100)
  ex('11', 1, '3.01', hypot(2, 2.25))
  ex('11', 2, '-2.8', -0.7 * 4)
  ex('11', 2, '0.8', 2 * 0.2 * 2)
  ex('11', 2, '2.91', hypot(2.8, 0.8))
  pr('11', 1, '17.2', sqrt(0.6 * g * 50))
  pr('11', 2, '10.2', 10 ** 2 / g)
  // Helix: ρ = (a² + c²)/a
  pr('11', 3, '2.5', (2 ** 2 + 1) / 2)
  pr('11', 4, '0.93', (1.5 ** 2 + 0.25 ** 2) / 2.5)
  // r = 2, θ = t² at t = 1: a_r = −r·4, a_θ = r·2
  pr('11', 5, '8.9', hypot(-8, 4))
})

test('page 17: work and energy', () => {
  const v2 = 2 * g * 4 * (sin(30 * DEG) - 0.2 * cos(30 * DEG))
  ex('17', 1, '25.65', v2)
  ex('17', 1, '5.06', sqrt(v2))
  ex('17', 2, '2.5', 2 + 1 / 2)
  pr('17', 1, '-200', -(0.5 * 1000 * 20 ** 2) / 1000)
  says('17', 2, /V=-x\^2y/)
  pr('17', 3, '3.13', sqrt(2 * g * (1 - cos(60 * DEG))))
  // h(x, 0) = h0((x/1.5)² − 1)²
  const h = 0.6 * ((2.2 / 1.5) ** 2 - 1) ** 2
  pr('17', 4, '1.96', sqrt(2 * g * (h - 0.6)))
  pr('17', 5, '4', sqrt((800 * 0.1 ** 2) / 0.5))
  shows(page('17', 0), '5.9', g * 0.6, '17 try this')
})

test('page 12: impact', () => {
  const J = 1.8 * (2 / 3) * 5
  ex('12', 1, '6', J)
  ex('12', 1, '1', 4 - J / 2)
  ex('12', 1, '5', -1 + J / 1)
  ex('12', 1, '16.5', 0.5 * 2 * 16 + 0.5 * 1 * 1)
  ex('12', 1, '13.5', 0.5 * 2 * 1 + 0.5 * 1 * 25)
  ex('12', 2, '4.33', 5 * cos(30 * DEG))
  ex('12', 2, '2.5', 5 * sin(30 * DEG))
  pr('12', 1, '0.8', sqrt(1.28 / 2))
  pr('12', 2, '26.6', atan(0.5) / DEG)
  pr('12', 3, '2', (2 * 3) / 3)
  pr('12', 3, '3', 0.5 * 2 * 9 - 0.5 * 3 * 4)
  // Opening state of the lab: 2 kg at 2 m/s, 1 kg at −1 m/s, offset 0.5 turned 30° about x, e = 0.8
  const n: V = [sqrt(0.75), 0.5 * cos(30 * DEG), 0.5 * sin(30 * DEG)]
  const u = 3 * n[0]
  const impulse = 1.8 * (2 / 3) * u
  pr('12', 4, '1.01', hypot(...add([2, 0, 0], times(n, -impulse / 2))))
  pr('12', 4, '2.31', hypot(...add([-1, 0, 0], times(n, impulse))))
  pr('12', 5, '0.81', 0.5 * (2 / 3) * u * u * (1 - 0.8 ** 2))
})

test('page 18: orbits', () => {
  const mu = 398600 // km³/s²
  ex('18', 1, '7.67', sqrt(mu / 6778))
  // 6778³ / 398600 = 781209, its root 883.860, times 2π = 5553.46 s
  ex('18', 1, '5553', 2 * PI * sqrt(6778 ** 3 / mu))
  const a = Math.cbrt((mu * 86164 ** 2) / (4 * PI * PI))
  ex('18', 2, '42164', a)
  ex('18', 2, '35786', a - 6378)
  pr('18', 1, '10500', (7000 + 14000) / 2)
  says('18', 1, /1\/3/)
  says('18', 2, /Twice/)
  pr('18', 3, '8', 4 ** 1.5)
  pr('18', 4, '10.85', sqrt((2 * mu) / 6778))
  const T = 2 * PI * sqrt(4 ** 3 / 20)
  pr('18', 5, '11.24', T)
  // Area of the ellipse π a b, b = a√(1 − e²) = 3.2
  pr('18', 5, '5.03', (PI * 4 * 3.2) / 8)
})

test('page 13: mechanisms', () => {
  ex('13', 1, '40', 12 / 0.3)
  ex('13', 1, '24', 40 * 0.6)
  const w = (600 * 2 * PI) / 60
  ex('13', 2, '62.83', w)
  ex('13', 2, '-20.9', (-w * 0.1) / 0.3)
  ex('13', 2, '-526', -0.1 * w * w * (1 + 1 / 3))
  pr('13', 1, '17.0', 12 * sqrt(2))
  pr('13', 2, '0.75', (3 * 1) / 4)
  pr('13', 3, '200', 2 * 0.1 * 1000)
  pr('13', 4, '6.28', 0.1 * w)
  says('13', 5, /Zero/)
})

test('page 19: rotating frames', () => {
  const earth = 7.2921e-5 // rad/s, one turn in a sidereal day
  ex('19', 1, '-4.5', -9 * 0.5)
  ex('19', 1, '12', 2 * 3 * 2)
  ex('19', 1, '12.8', hypot(4.5, 12))
  ex('19', 2, '0.031', 2 * earth * 300 * sin(45 * DEG))
  pr('19', 1, '47.9', 23.934 / sin(30 * DEG))
  pr('19', 2, '12', 2 * 2 * 3)
  pr('19', 3, '0.034', earth ** 2 * 6378000)
  says('19', 4, /Centrifugal \$\\Omega\^2r\$ outwards and Coriolis \$2\\Omega\^2r\$ inwards/)
  pr('19', 5, '27.3', (2 * PI) / (0.3 * sin(50 * DEG)))
})

test('page 14: rolling', () => {
  ex('14', 1, '3.27', (2 / 3) * g * 0.5)
  ex('14', 1, '0.19', tan(30 * DEG) / 3)
  const a = (5 / 7) * g * sin(20 * DEG)
  ex('14', 2, '2.40', a)
  ex('14', 2, '3.10', sqrt(2 * a * 2))
  pr('14', 1, '0.18', tan(20 * DEG) / 2)
  // Times go as √(1 + k²/R²): hoop 2, solid ball 1.4
  pr('14', 2, '20', (sqrt(2 / 1.4) - 1) * 100)
  says('14', 3, /2v_0\/\(7\\mu g\)[\s\S]*5v_0\/7/)
  for (const [printed, k2] of [
    ['2.40', 0.4],
    ['2.24', 0.5],
    ['1.68', 1],
  ] as const)
    pr('14', 4, printed, (g * sin(20 * DEG)) / (1 + k2))
  pr('14', 5, '5.79', g * (sin(55 * DEG) - 0.4 * cos(55 * DEG)))
})

test('page 20: rotation in space', () => {
  // Box of 12 kg, sides 3, 2, 0.8: I = m(sum of the other two squares)/12
  const I = [2 ** 2 + 0.8 ** 2, 3 ** 2 + 0.8 ** 2, 3 ** 2 + 2 ** 2]
  ex('20', 1, '4.64', I[0])
  ex('20', 1, '9.64', I[1])
  ex('20', 1, '13', I[2])
  ex('20', 2, '0.2', 1.2 / (0.02 * 300))
  says('20', 1, /1 and 3/)
  pr('20', 2, '77.1', 0.5 * I[1] * 16)
  pr('20', 2, '38.6', I[1] * 4)
  pr('20', 3, '2.1', sqrt((16 * (I[1] - I[0]) * (I[2] - I[1])) / (I[0] * I[2])))
  pr('20', 4, '0.33', (2 * g * 0.1) / (0.12 * 50))
})

test('page 15: vibration', () => {
  const wn = sqrt(800 / 2)
  const z = 12 / (2 * sqrt(800 * 2))
  ex('15', 1, '20', wn)
  ex('15', 1, '0.15', z)
  ex('15', 1, '0.95', (2 * PI * z) / sqrt(1 - z * z))
  ex('15', 1, '3.33', 1 / (2 * z))
  const w = (1500 * 2 * PI) / 60
  ex('15', 2, '157.1', w)
  ex('15', 2, '52.4', w / 3)
  ex('15', 2, '274', (100 * (w / 3) ** 2) / 1000)
  ex('15', 2, '0.125', 1 / (9 - 1))
  pr('15', 1, '20', sqrt(2000 / 5))
  pr('15', 2, '0.11', log(2) / sqrt(4 * PI * PI + log(2) ** 2))
  pr('15', 3, '7.9', sqrt(g / 0.004) / (2 * PI))
  pr('15', 4, '5.03', 1 / (2 * 0.1 * sqrt(1 - 0.01)))
  pr('15', 5, '2.31', 1 / hypot(1 - 0.8 ** 2, 2 * 0.15 * 0.8))
})

test('page 21: Lagrange', () => {
  // L = ½·5ẋ² + g(3 − 2)x
  ex('21', 1, '1.96', g / 5)
  ex('21', 2, '4.43', sqrt(g / (1 * cos(60 * DEG))))
  pr('21', 1, '57.0', acos(g / (0.5 * 6 ** 2)) / DEG)
  says('21', 2, /All three/)
  // Double pendulum: ω² = (g/l)(2 ∓ √2)
  pr('21', 3, '1.96', sqrt((g / 1.5) * (2 - sqrt(2))))
  pr('21', 3, '4.73', sqrt((g / 1.5) * (2 + sqrt(2))))
  pr('21', 4, '2.53', 1.5 ** 2 * sin(60 * DEG) ** 2 * 1.5)
  says('21', 5, /no virtual work/)
})
