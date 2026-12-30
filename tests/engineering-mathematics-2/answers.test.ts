// Spec 12, definition of done: worked examples and practice answers recomputed independently.
// Each test reads what the lesson prints and works the same number out again, without the course's lib/.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { QUIZ } from '../../engineering-mathematics-2/src/quiz.ts'
import { read } from '../support/courses.ts'
import { near } from '../support/near.ts'

const PI = Math.PI
const R = String.raw
const page = (id: string, side: 0 | 1) =>
  read(`engineering-mathematics-2/src/content/${id}.${side}.html`).replaceAll('\r\n', '\n')
const text = (id: string) => page(id, 1)
/** Both sides of a page with runs of white space made one space. */
const flat = (id: string) => (page(id, 0) + page(id, 1)).replace(/\s+/g, ' ')
/** The printed answers of the practice problems, in order. */
const answers = (id: string) =>
  [...text(id).matchAll(/<details class="answer">\s*<summary>Answer<\/summary>([\s\S]*?)<\/details>/g)].map(
    (m) => m[1].trim().replace(/\.$/, ''),
  )
/** Worked example `k` (from 1) prints each of these. */
function prints(id: string, k: number, ...parts: string[]) {
  const example = text(id).match(/<div class="example">[\s\S]*?<\/div>/g)?.[k - 1] ?? ''
  for (const part of parts) assert.ok(example.includes(part), `${id} example ${k} lacks ${part}`)
}

type F = (x: number) => number
function simpson(f: F, a: number, b: number, n = 2000): number {
  const h = (b - a) / n
  let sum = f(a) + f(b)
  for (let i = 1; i < n; i++) sum += f(a + i * h) * (i % 2 ? 4 : 2)
  return (sum * h) / 3
}
const d1 = (f: F, x: number, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h)

type C = [number, number]
const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]]
const sub = (a: C, b: C): C => [a[0] - b[0], a[1] - b[1]]
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
const div = (a: C, b: C): C => {
  const n = b[0] ** 2 + b[1] ** 2
  return [(a[0] * b[0] + a[1] * b[1]) / n, (a[1] * b[0] - a[0] * b[1]) / n]
}
const exp = (z: C): C => [Math.exp(z[0]) * Math.cos(z[1]), Math.exp(z[0]) * Math.sin(z[1])]
const abs = (z: C) => Math.hypot(...z)
/** Integral once anticlockwise round |z| = r, by the trapezoidal rule (spectrally accurate on a circle). */
function round(f: (z: C) => C, r: number, n = 2000): C {
  let sum: C = [0, 0]
  for (let k = 0; k < n; k++) {
    const t = (2 * PI * k) / n
    const z: C = [r * Math.cos(t), r * Math.sin(t)]
    sum = add(sum, mul(f(z), [-z[1], z[0]]))
  }
  return [(sum[0] * 2 * PI) / n, (sum[1] * 2 * PI) / n]
}
const factorial = (n: number): number => (n < 2 ? 1 : n * factorial(n - 1))
/** Φ(z) from the integral of the normal density. */
const Phi = (z: number) => 0.5 + simpson((x) => Math.exp((-x * x) / 2), 0, z) / Math.sqrt(2 * PI)

test('lesson 01: examples and practice', () => {
  prints('01', 1, '$u_x=2x=0$')
  prints('01', 2, '6x-6x=0', 'v=3x^2y-y^3+C', 'f=z^3+iC')
  prints('01', 3, '(2,-4)')
  // u = x³ − 3xy², v = 3x²y − y³ at (0.7, 1.3): Cauchy–Riemann
  const u = (x: number, y: number) => x ** 3 - 3 * x * y * y
  const v = (x: number, y: number) => 3 * x * x * y - y ** 3
  near(
    d1((x) => u(x, 1.3), 0.7),
    d1((y) => v(0.7, y), 1.3),
    1e-6,
  )
  near(
    d1((y) => u(0.7, y), 1.3),
    -d1((x) => v(x, 1.3), 0.7),
    1e-6,
  )
  // w = z² at (1, 2): φ = x² − y²
  near([d1((x) => x * x - 4, 1), d1((y) => 1 - y * y, 2)], [2, -4], 1e-6)

  assert.deepEqual(answers('01'), ['$u=x^2-y^2+x$, $v=2xy+y$', 'No', '1', '$a=-1$', '$v=y^2-x^2+C$'])
  const z: C = [0.7, 1.3]
  near(add(mul(z, z), z), [0.7 ** 2 - 1.3 ** 2 + 0.7, 2 * 0.7 * 1.3 + 1.3])
  // eˣ(cos y − i sin y): u_x = eˣ cos y but v_y = −eˣ cos y
  assert.ok(Math.abs(d1((x) => Math.exp(x), 0) - d1((y) => -Math.sin(y), 0)) > 1)
  near(div([-1, 0], mul([0, 1], [0, 1])), [1, 0])
  near(2 + 2 * -1, 0)
  near(
    d1((y) => y * y - 0.49, 1.3),
    d1((x) => 2 * x * 1.3, 0.7),
    1e-6,
  )
})

test('lesson 02: examples and practice', () => {
  prints('02', 1, R`\frac23`, R`\frac43`, R`4\pi i`)
  near(
    round((z) => div(mul([2, 0], z), mul(sub(z, [1, 0]), add(z, [2, 0]))), 3),
    [0, 4 * PI],
    1e-8,
  )
  prints('02', 2, R`-\frac i4`, R`\frac\pi2`)
  // x = tan t turns ∫dx/(1+x²)² into ∫cos² t dt over (−π/2, π/2)
  near(
    simpson((t) => Math.cos(t) ** 2, -PI / 2, PI / 2),
    PI / 2,
    1e-9,
  )
  prints('02', 3, R`\dfrac1{3i}`, R`2\pi/3`)
  near(
    simpson((t) => 1 / (5 + 4 * Math.cos(t)), 0, 2 * PI),
    (2 * PI) / 3,
    1e-9,
  )

  assert.deepEqual(answers('02'), [R`$2\pi ie$`, '1/4', R`$2\pi i$`, '0', R`$\pi/2$`])
  near(
    round((z) => div(exp(z), sub(z, [1, 0])), 2),
    [0, 2 * PI * Math.E],
    1e-8,
  )
  // residue at 2 as the integral round a small circle about it, divided by 2πi
  const res = round((w) => div([1, 0], sub(mul(add(w, [2, 0]), add(w, [2, 0])), [4, 0])), 0.5)
  near(res, [0, (2 * PI) / 4], 1e-8)
  const sin = (z: C): C => div(sub(exp(mul([0, 1], z)), exp(mul([0, -1], z))), [0, 2])
  near(
    round((z) => div(sin(z), mul(z, z)), 1),
    [0, 2 * PI],
    1e-8,
  )
  near(
    round((z) => div([1, 0], sub(z, [3, 0])), 1),
    [0, 0],
    1e-8,
  )
  // x = 2 tan t: the integrand becomes dt/2
  near(
    simpson(() => 0.5, -PI / 2, PI / 2),
    PI / 2,
  )
})

test('lesson 03: examples and practice', () => {
  prints('03', 1, R`(u-\tfrac12)^2+v^2=\tfrac14`)
  for (const y of [-3, -0.4, 0, 2]) near(abs(sub(div([1, 0], [1, y]), [0.5, 0])), 0.5)
  prints('03', 2, R`\frac{z+i}{z-i}`)
  const w = (z: C) => div(add(z, [0, 1]), sub(z, [0, 1]))
  near(
    [-1, 0, 1].flatMap((x) => w([x, 0])),
    [0, -1, -1, 0, 0, 1],
  )
  assert.ok(abs(w([0.3, -2])) < 1)
  prints('03', 3, R`2\sqrt2`, R`45^\circ`)
  near([2, 2], mul([2, 0], [1, 1]))

  assert.deepEqual(answers('03'), [R`$z=\pm i$`, 'At $z=0$', '$|w|=1/2$', '0', R`$|f'(z_0)|^2$`])
  near(div(sub([0, 1], [1, 0]), add([0, 1], [1, 0])), [0, 1])
  near(abs(div([1, 0], [2 * Math.cos(1), 2 * Math.sin(1)])), 0.5)
  near(abs(div(sub([0, 1], [0, 1]), add([0, 1], [0, 1]))), 0)
})

test('lesson 04: examples and practice', () => {
  const bayes = (prior: number, hit: number, false_: number) =>
    (prior * hit) / (prior * hit + (1 - prior) * false_)
  prints('04', 1, '0.032', '0.375', '0.625')
  near(0.6 * 0.02 + 0.4 * 0.05, 0.032)
  near(bayes(0.6, 0.02, 0.05), 0.375)
  prints('04', 2, '0.999')
  near(1 - 0.1 ** 3, 0.999)
  prints('04', 3, '0.0099/0.0594=1/6', '0.206667', '=0.798')
  near(bayes(0.01, 0.99, 0.05), 1 / 6)
  near(bayes(1 / 6, 0.99, 0.05), 0.798, 5e-4)
  // the numbers of "Try this"
  near(bayes(0.001, 0.99, 0.01), 0.09, 5e-3)
  near(bayes(0.2, 0.99, 0.01), 0.96, 5e-3)

  assert.deepEqual(answers('04'), ['0.7', '1/6', '1/6', '0.3', '0.8'])
  const rolls = [1, 2, 3, 4, 5, 6].flatMap((a) => [1, 2, 3, 4, 5, 6].map((b) => [a, b]))
  const sevens = rolls.filter(([a, b]) => a + b === 7)
  near(
    [0.5 + 0.4 - 0.2, sevens.length / 36, sevens.filter(([a]) => a === 3).length / sevens.length],
    [0.7, 1 / 6, 1 / 6],
  )
  near((3 / 5) * (2 / 4), 0.3)
  near(bayes(0.5, 0.8, 0.2), 0.8)
})

test('lesson 05: examples and practice', () => {
  prints('05', 1, R`\tfrac1{12}`)
  near(
    simpson((x) => (x - 0.5) ** 2, 0, 1),
    1 / 12,
  )
  prints('05', 2, R`\lambda e^{-\lambda y}`)
  prints('05', 3, '7a^2-12a+9', 'a=6/7', R`27/7\approx3.86`)
  const V = (a: number) => 4 * a * a + 9 * (1 - a) ** 2 + 2 * a * (1 - a) * 0.5 * 2 * 3
  near(V(0.3), 7 * 0.09 - 12 * 0.3 + 9)
  near(d1(V, 6 / 7), 0, 1e-6)
  near(V(6 / 7), 27 / 7)
  near(Math.sqrt(1 - 0.9 ** 2), 0.44, 5e-3) // "Try this": conditional spread at ρ = 0.9

  assert.deepEqual(answers('05'), ['−1 and 16', '35/12', '1/2 and 4/3', '5', '3'])
  near([5 - 2 * 3, (-2) ** 2 * 4], [-1, 16])
  const faces = [1, 2, 3, 4, 5, 6]
  near(
    faces.reduce((s, x) => s + (x - 3.5) ** 2 / 6, 0),
    35 / 12,
  )
  near([simpson((x) => x / 2, 0, 2), simpson((x) => (x * x) / 2, 0, 2)], [1, 4 / 3])
  near([Math.sqrt(9 + 16), 0.3 * 2 * 5], [5, 3])
})

test('lesson 06: examples and practice', () => {
  prints('06', 1, R`\frac19`, '0.0027')
  near(25 / 15 ** 2, 1 / 9)
  near(2 * (1 - Phi(3)), 0.0027, 5e-5)
  prints('06', 2, '(219.5-200)/10=1.95', '0.026')
  near(1 - Phi(1.95), 0.026, 5e-4)
  // the exact binomial tail agrees
  let term = 0.5 ** 400,
    tail = 0
  for (let k = 0; k <= 400; k++) {
    if (k >= 220) tail += term
    term *= (400 - k) / (k + 1)
  }
  near(tail, 0.026, 1e-3)
  prints('06', 3, '7.84', 'n=62', 'n=320')
  assert.equal(Math.ceil(((1.96 * 2) / 0.5) ** 2), 62)
  near(4 / (0.5 ** 2 * 0.05), 320, 1e-9)
  near(0.25 / (10000 * 0.02 ** 2), 0.0625) // the check under the law of large numbers

  assert.deepEqual(answers('06'), ['2', 'At most 1/9', 'At most 0.2', '4', '20 and 4'])
  near([12 / Math.sqrt(36), 1 / 3 ** 2, 4 / 20, 2 ** 2], [2, 1 / 9, 0.2, 4])
  near([100 * 0.2, Math.sqrt(100 * 0.2 * 0.8)], [20, 4])
})

test('lesson 07: examples and practice', () => {
  prints('07', 1, R`\hat\lambda=0.2`)
  const lnL = (l: number) => 3 * Math.log(l) - l * (2 + 5 + 8)
  near(d1(lnL, 0.2), 0, 1e-6)
  prints('07', 2, '=1.0', '2.306')
  near((402 - 400) / (6 / Math.sqrt(9)), 1)
  // Student density with 8 degrees of freedom: Γ(4.5)/(√(8π) Γ(4)); the area within ±2.306 is 0.95
  const gamma45 = 3.5 * 2.5 * 1.5 * 0.5 * Math.sqrt(PI)
  const t8 = (t: number) => (gamma45 / (Math.sqrt(8 * PI) * 6)) * (1 + (t * t) / 8) ** -4.5
  near(simpson(t8, -2.306, 2.306), 0.95, 1e-4)
  prints('07', 3, '=4.2', '11.07')
  near(
    [8, 12, 9, 11, 6, 14].reduce((s, o) => s + (o - 10) ** 2 / 10, 0),
    4.2,
  )
  // χ² density with 5 degrees of freedom: x^1.5 e^(−x/2) / (3√(2π)); 95 % lies below 11.07
  near(
    simpson((x) => (x ** 1.5 * Math.exp(-x / 2)) / (3 * Math.sqrt(2 * PI)), 0, 11.07, 20000),
    0.95,
    1e-4,
  )

  assert.deepEqual(answers('07'), ['19.02 to 20.98', '4', '0.7', '11', '4'])
  near([20 - (1.96 * 4) / 8, 20 + (1.96 * 4) / 8], [19.02, 20.98])
  near([2, 4, 6].reduce((s, x) => s + (x - 4) ** 2, 0) / 2, 4)
  near(
    d1((p) => 7 * Math.log(p) + 3 * Math.log(1 - p), 0.7),
    0,
    1e-6,
  )
  // I(p) = E[(∂ ln f)²] = p(1/p)² + (1 − p)(1/(1 − p))²
  near(0.5 * (1 / 0.5) ** 2 + 0.5 * (1 / 0.5) ** 2, 4)
})

test('lesson 08: examples and practice', () => {
  prints('08', 1, R`b=\tfrac12`, R`\tfrac76`)
  // normal equations 3a + 3b = 5, 3a + 5b = 6
  near([3 * (7 / 6) + 3 * 0.5, 3 * (7 / 6) + 5 * 0.5], [5, 6])
  prints('08', 2, '5/6')
  let run = 0
  for (let k = 0; k < 200; k++) run = 0.9 * run + 0.5 * (1 - run)
  near(run, 5 / 6)
  prints('08', 3, '0.368', '0.224')
  near([Math.exp(-1), (Math.exp(-3) * 9) / factorial(2)], [0.368, 0.224], 5e-4)

  assert.deepEqual(answers('08'), ['(1/3, 2/3)', '−2', '0.5 minute', '2', '0.5'])
  near([(1 / 3) * 0.5 + (2 / 3) * 0.25, (1 / 3) * 0.5 + (2 / 3) * 0.75], [1 / 3, 2 / 3])
  near(
    simpson((t) => t * 2 * Math.exp(-2 * t), 0, 30),
    0.5,
    1e-6,
  )
  near([0.4 * 5, 2 / Math.sqrt(16)], [2, 0.5])
})

test('lesson 09: examples and practice', () => {
  prints('09', 1, R`2.25,\ 2.236111,\ 2.236068`)
  const xs = [2]
  for (let k = 0; k < 3; k++) xs.push((xs[k] + 5 / xs[k]) / 2)
  near(xs, [2, 2.25, 2.236111, 2.236068], 5e-7)
  near(xs[3], Math.sqrt(5), 5e-7)
  prints('09', 2, '13.3', 'k=14')
  assert.equal(Math.ceil(Math.log2(1e4)), 14)
  prints('09', 3, '0.45970', '0.68507', '-0.08930', '0.73630', '0.739085')
  const f = (x: number) => x - Math.cos(x)
  const x2 = 1 - (f(1) * (1 - 0)) / (f(1) - f(0))
  const x3 = x2 - (f(x2) * (x2 - 1)) / (f(x2) - f(1))
  near([f(1), x2, f(x2), x3], [0.4597, 0.68507, -0.0893, 0.7363], 5e-6)
  near(f(0.739085), 0, 1e-6)
  // the check under Newton's theorem: errors for x² = 2 from 1.5
  const e = [1.5]
  for (let k = 0; k < 2; k++) e.push((e[k] + 2 / e[k]) / 2)
  // as ratios to the printed two-figure values
  near(
    [(e[0] - Math.SQRT2) / 8.6e-2, (e[1] - Math.SQRT2) / 2.5e-3, (e[2] - Math.SQRT2) / 2.1e-6],
    [1, 1, 1],
    0.03,
  )

  assert.deepEqual(answers('09'), [
    '4/3',
    '$10^{-4}$, $10^{-8}$',
    '1.5 and 1.25',
    'Linear with factor 2/3',
    '$x_{k+1}=x_k(2-ax_k)$',
  ])
  near(1 - (1 - 2) / 3, 4 / 3)
  assert.ok(1.5 ** 2 - 2 > 0 && (1 + 1.5) / 2 === 1.25)
  near((0.01 - 0.01 ** 3 / (3 * 0.01 ** 2)) / 0.01, 2 / 3)
  let x = 0.2
  for (let k = 0; k < 8; k++) x = x * (2 - 3 * x)
  near(x, 1 / 3, 1e-12)
})

const runge: F = (x) => 1 / (1 + 25 * x * x)
/** Largest error on [−1, 1] of the polynomial through Runge's function at these nodes. */
function worstError(nodes: number[]): number {
  let worst = 0
  for (let k = 0; k <= 2000; k++) {
    const x = -1 + k / 1000
    const p = nodes.reduce(
      (s, a, i) => s + runge(a) * nodes.reduce((q, b, j) => (i === j ? q : (q * (x - b)) / (a - b)), 1),
      0,
    )
    worst = Math.max(worst, Math.abs(p - runge(x)))
  }
  return worst
}
const equal = (m: number) => Array.from({ length: m }, (_, i) => -1 + (2 * i) / (m - 1))
const chebyshev = (m: number) => Array.from({ length: m }, (_, i) => Math.cos(((2 * i + 1) * PI) / (2 * m)))

test('lesson 10: examples and practice', () => {
  prints('10', 1, 'x^2+x+1')
  near(
    [0, 1, 2].map((x) => x * x + x + 1),
    [1, 3, 7],
  )
  prints('10', 2, '0.7083', '0.6944', '0.6931')
  near(
    [(0.5 / 2) * (1 + 4 / 3 + 0.5), (0.5 / 3) * (1 + 8 / 3 + 0.5), Math.LN2],
    [0.7083, 0.6944, 0.6931],
    5e-5,
  )
  prints('10', 3, '0.28868', '0.6923', '0.0008')
  const nodes = [-1, 1].map((s) => 0.5 + (s * 0.5) / Math.sqrt(3))
  const G = 0.5 * nodes.reduce((s, x) => s + 1 / (1 + x), 0)
  near(G, 0.6923, 5e-5)
  near(Math.LN2 - G, 0.0008, 5e-5)
  // "Try this": 9 nodes of each kind differ by a factor of six
  near(worstError(equal(9)) / worstError(chebyshev(9)), 6, 0.5)

  assert.deepEqual(answers('10'), ['5', '4', '8/3', '16', '5'])
  near([(2 + 8) / 2, (2 / 2) * (0 + 4), (1 / 3) * (0 + 4 * 1 + 4), 2 ** 4, 2 * 3 - 1], [5, 4, 8 / 3, 16, 5])
})

test('lesson 11: examples and practice', () => {
  prints('11', 1, '0.05 %', R`\kappa\approx4000`)
  // Cramer's rule for [[1,1],[1,1.001]]
  for (const [b, x, y] of [
    [2.001, 1, 1],
    [2.002, 0, 2],
  ])
    near([(2 * 1.001 - b) / 0.001, (b - 2) / 0.001], [x, y], 1e-9)
  // symmetric: κ = ratio of the roots of λ² − 2.001λ + 0.001
  const root = Math.sqrt(2.001 ** 2 - 0.004)
  near((2.001 + root) / (2.001 - root), 4000, 10)
  prints('11', 2, '1.667', '0.917', '(2,1)')
  near([9 / 4, 5 / 3, (5 - 9 / 4) / 3], [2.25, 1.667, 0.917], 5e-4)
  near([4 * 2 + 1, 2 + 3 * 1], [9, 5])
  prints('11', 3, '0.289', '1/12')
  near(Math.sqrt((1 / 4) * (1 / 3)), 0.289, 5e-4)

  assert.deepEqual(answers('11'), ['$10^{-2}$', '100', 'Yes', '6', 'Divergence from almost every start'])
  near([1e4 * 1e-6, 10 / 0.1, -Math.log10(0.1 ** 6)], [0.01, 100, 6])
})

test('lesson 12: examples and practice', () => {
  prints('12', 1, '1.105', '1.10517')
  near(1 + 0.05 * (1 + 1.1), 1.105)
  near(Math.exp(0.1), 1.10517, 5e-6)
  prints('12', 2, '2/1000=2', '2500')
  near(5 / 0.002, 2500)
  prints('12', 3, '0.0099')
  near(1 / (1 + 1000 * 0.1), 0.0099, 5e-5)

  assert.deepEqual(answers('12'), ['0.5', '0.04', '2', '16', '1'])
  near([1 + 0.25 * -2, 2 / 50, 2 ** 4], [0.5, 0.04, 16])
  near(abs(div(add([1, 0], [0, 0.5]), sub([1, 0], [0, 0.5]))), 1)
  // midpoint method on y' = y: the error of one step falls as h³, so the order is 2
  const err = (h: number) => Math.exp(h) - (1 + h * (1 + h / 2))
  near(Math.log2(err(0.02) / err(0.01)), 3, 0.02)
})

test('lesson 13: examples and practice', () => {
  prints('13', 1, R`=0.0417\ \text{s}`, 'Take 0.041 s')
  // Δx²/(2α) = 10⁻⁶ / 2.4×10⁻⁵ = 1/24 = 0.041666… s; the step taken, 0.041 s, gives r = 0.492 ≤ ½
  near(0.001 ** 2 / (2 * 1.2e-5), 0.0417, 5e-5)
  assert.ok((1.2e-5 * 0.041) / 0.001 ** 2 <= 0.5)
  prints('13', 2, '=6')
  near(8 + 0.25 * (4 - 16 + 4), 6)
  prints('13', 3, '14.7')
  near((0.005 / 340) * 1e6, 14.7, 0.05)

  assert.deepEqual(answers('13'), ['Yes', '−1.4', '0.8', '1/4', '0'])
  near((1e-4 * 0.4) / 0.01 ** 2, 0.4)
  near([1 - 4 * 0.6, (2 * 0.1) / 0.25, 0.5 ** 2, Math.abs(1 - 0.5 - 0.5)], [-1.4, 0.8, 0.25, 0])
})

/** The option I hold to be right for each question, worked from the theory and not from the key. */
const KEY: Record<string, string> = {
  q01: R`$u_x=v_y$ and $u_y=-v_x$`,
  q02: R`$\bar z$`,
  q03: 'harmonic',
  q04: R`when $f$ is analytic on and inside $C$`,
  q05: R`$2\pi i$`,
  q06: 'zero',
  q07: R`$f'(z_0)\ne0$`,
  q08: 'a circle or a straight line',
  q09: 'three',
  q10: 'the condition is still unlikely',
  q11: 'dependent',
  q12: '$P(E)+P(F)-P(EF)$',
  q13: R`$\mathrm{Var}X+\mathrm{Var}Y$`,
  q14: 'no linear relation, not necessarily independence',
  q15: 'between $-1$ and $1$',
  q16: R`$\sigma/\sqrt n$`,
  q17: 'the standardised mean is nearly normal',
  q18: 'it holds for every law with finite variance',
  q19: R`95 % of intervals built this way contain the parameter`,
  q20: 'the variance of unbiased estimators',
  q21: 'the $t$ statistic',
  q22: 'the sum of squared vertical distances',
  q23: R`$\pi=\pi P$`,
  q24: 'exponential',
  q25: 'quadratically',
  q26: 'a change of sign of a continuous function',
  q27: 'linear with factor one half',
  q28: 'exactly one polynomial of degree at most $n$',
  q29: '3',
  q30: 'Chebyshev nodes',
  q31: 'small data errors can cause large solution errors',
  q32: 'the spectral radius of $G$ is below 1',
  q33: 'uses each new value at once',
  q34: '$O(h^p)$',
  q35: R`$h\le0.02$`,
  q36: 'an implicit method',
  q37: R`$\alpha\Delta t/\Delta x^2\le\frac12$`,
  q38: 'necessary for an explicit scheme to converge',
  q39: 'is exact',
}

test('every quiz key names the right option', () => {
  assert.equal(QUIZ.length, Object.keys(KEY).length, 'a question has no independent answer here')
  for (const q of QUIZ) assert.equal(q.o[q.a], KEY[q.id], q.id)
  // q05, q06 and q35 worked numerically
  near(
    round((z) => div([1, 0], z), 1),
    [0, 2 * PI],
    1e-8,
  )
  near(
    round((z) => div([1, 0], add(mul(z, z), [1, 0])), 2),
    [0, 0],
    1e-8,
  )
  assert.ok(Math.abs(1 - 100 * 0.02) <= 1 && Math.abs(1 - 100 * 0.0201) > 1)
})

// ---- statements of the lessons that can be settled by calculation ----

test('lesson 09: a real start of z³ − 1 is not said to reach a different root', () => {
  // Newton's formula with real z gives a real number, and 1 is the only real root
  for (let i = 1; i <= 40; i++) {
    let x = -0.05 * i
    for (let k = 0; k < 500; k++) x -= (x ** 3 - 1) / (3 * x * x)
    near(x, 1, 1e-9, `from ${-0.05 * i}`)
  }
  assert.doesNotMatch(flat('09'), /along the real axis to negative values[^<]*different root/)
})

test('lesson 09: the example that solves x = cos x is not called a friction factor', () => {
  assert.doesNotMatch(text('09'), /Secant on a friction factor/)
})

test('lesson 10: with Chebyshev nodes the largest error is called steady only if it is', () => {
  // "raise the nodes from 5 to 21 ... Switch to Chebyshev nodes and repeat"
  const errors = Array.from({ length: 17 }, (_, i) => worstError(chebyshev(i + 5)))
  const steady = errors.every((e, i) => i === 0 || e < errors[i - 1])
  assert.ok(
    steady || !/largest error now falls steadily/.test(flat('10')),
    `errors for 5 to 21 nodes: ${errors.map((e) => e.toFixed(3)).join(' ')}`,
  )
})

test('lesson 11: Jacobi on a symmetric matrix is not said to spiral', () => {
  // G = −c(J − I) is symmetric, so its eigenvalues (−2c, c, c) are real: the error cannot rotate.
  // At c = 0.55 the part along (1,1,1) is multiplied by −1.1: it jumps from side to side and grows.
  const G = (e: number[]) => e.map((_, i) => -0.55 * (e[(i + 1) % 3] + e[(i + 2) % 3]))
  near(G([1, 1, 1]), [-1.1, -1.1, -1.1])
  near(G([1, -1, 0]), [0.55, -0.55, 0])
  assert.doesNotMatch(flat('11'), /iterates spiral/)
})

test('lesson 03: the check of the inverse map says that d and a swap', () => {
  // z = (dw − b)/(−cw + a): the entries a and d of the matrix change places
  assert.doesNotMatch(flat('03'), /\$d\\,z\$ and \$a\$ swap/)
})

test('lesson 13: the Crank–Nicolson factor is not said to be below 1 for every wave', () => {
  // g = (1 − 2r sin²(θ/2))/(1 + 2r sin²(θ/2)) equals 1 at θ = 0
  const g = (r: number, t: number) => (1 - 2 * r * Math.sin(t / 2) ** 2) / (1 + 2 * r * Math.sin(t / 2) ** 2)
  near(g(3, 0), 1)
  assert.doesNotMatch(flat('13'), /of modulus below 1 for every \$r\$/)
})
