// Spec 11, definition of done: worked examples and practice answers recomputed independently.
// Each test reads what the lesson prints and works the same number out again, without the course's lib/.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { read } from '../support/courses.ts'
import { near } from '../support/near.ts'

const PI = Math.PI
const R = String.raw
const text = (id: string) =>
  read(`engineering-mathematics-1/src/content/${id}.1.html`).replaceAll('\r\n', '\n')
/** The printed answers of the practice problems, in order. */
const answers = (id: string) =>
  [...text(id).matchAll(/<details class="answer"><summary>Answer<\/summary>([\s\S]*?)<\/details>/g)].map(
    (m) => m[1].trim().replace(/\.$/, ''),
  )
/** Worked example `k` (from 1) prints each of these. */
function prints(id: string, k: number, ...parts: string[]) {
  const example = text(id).match(/<div class="example">[\s\S]*?<\/div>/g)?.[k - 1] ?? ''
  for (const part of parts) assert.ok(example.includes(part), `${id} example ${k} lacks ${part}`)
}

type F = (x: number) => number
function simpson(f: F, a: number, b: number, n = 200): number {
  const h = (b - a) / n
  let sum = f(a) + f(b)
  for (let i = 1; i < n; i++) sum += f(a + i * h) * (i % 2 ? 4 : 2)
  return (sum * h) / 3
}
const d1 = (f: F, x: number, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h)
const d2 = (f: F, x: number, h = 1e-4) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h)
type M = number[][]
const mul = (A: M, B: M): M => A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)))
const det2 = ([[a, b], [c, d]]: M) => a * d - b * c
const factorial = (n: number): number => (n < 2 ? 1 : n * factorial(n - 1))

test('lesson 01: examples and practice', () => {
  assert.deepEqual(answers('01'), [
    R`$1+2x+2x^2+\tfrac43x^3$`,
    'Yes',
    '3',
    R`About $2.6\times10^{-4}$`,
    R`For $p\gt1$`,
  ])
  // d^k e^{2x} at 0 is 2^k
  near(
    [0, 1, 2, 3].map((k) => 2 ** k / factorial(k)),
    [1, 2, 2, 4 / 3],
  )
  // Σ k/2^k = 2
  near(
    Array.from({ length: 60 }, (_, i) => (i + 1) / 2 ** (i + 1)).reduce((a, b) => a + b),
    2,
  )
  const a = (k: number) => 1 / (k * 3 ** k)
  near(a(100) / a(101), 3, 0.05)
  near(0.5 ** 5 / factorial(5), 2.6e-4, 1e-5)
  assert.ok(Math.abs(Math.sin(0.5) - (0.5 - 0.5 ** 3 / 6)) <= 0.5 ** 5 / 120)

  prints('01', 1, '1.048809', '0.001191', R`\le0.00125`)
  near(Math.sqrt(1.1), 1.048809, 1e-6)
  near(0.1 ** 2 / 8, 0.00125)
  prints('01', 2, 'n=8', '2.7182788', R`3.1\times10^{-6}`)
  const T8 = Array.from({ length: 9 }, (_, k) => 1 / factorial(k)).reduce((s, x) => s + x)
  near(T8, 2.7182788, 1e-7)
  near(Math.E - T8, 3.1e-6, 1e-7)
  prints('01', 3, R`\to\frac12`)
  near((1 - Math.cos(1e-3)) / 1e-6, 0.5, 1e-6)
})

test('lesson 02: examples and practice', () => {
  assert.deepEqual(answers('02'), ['$(1,2)$', '$z=2x+2y-2$', 'Minimum', '25', '5'])
  near([d1((x) => x * Math.exp(0), 2), d1((y) => 2 * Math.exp(y), 0)], [1, 2], 1e-6)
  // tangent plane at (1, 1): value 2 and both slopes 2
  near(2 + 2 * (0 - 1) + 2 * (0 - 1), -2)
  assert.ok(2 * 10 - 4 ** 2 > 0)
  near(Math.max(...Array.from({ length: 1001 }, (_, i) => (i / 100) * (10 - i / 100))), 25)
  near(25 / Math.hypot(3, 4), 5)

  prints('02', 1, '0-9=-9', '36-9=27', 'f=-1')
  near(1 + 1 - 3, -1)
  prints('02', 2, R`x=y=4\ \text{m}`, R`z=2\ \text{m}`, R`S=48\ \text{m}^2`)
  // z = 32/(xy), so S = xy + 64/y + 64/x
  const S = (x: number, y: number) => x * y + 64 / x + 64 / y
  near(S(4, 4), 48)
  for (const [dx, dy] of [
    [0.1, 0],
    [0, -0.1],
    [0.1, 0.1],
    [0.1, -0.1],
  ])
    assert.ok(S(4 + dx, 4 + dy) > 48)
  prints('02', 3, '3.54')
  near((4 * 1 + 1 * 1) / Math.SQRT2, 3.54, 0.005)
})

test('lesson 03: examples and practice', () => {
  assert.deepEqual(answers('03'), ['9', '1/6', R`$8\pi$`, R`$8\pi$`, R`$-\tfrac12$`])
  near(
    simpson((x) => simpson((y) => x * y, 0, 3), 0, 2),
    9,
  )
  near(
    simpson((x) => x - x * x, 0, 1),
    1 / 6,
  )
  near(2 * PI * simpson((r) => r ** 2 * r, 0, 2), 8 * PI, 1e-7)
  near(2 * PI * simpson((r) => (4 - r * r) * r, 0, 2), 8 * PI, 1e-7)
  // x = (u+v)/2, y = (u−v)/2
  near(
    det2([
      [0.5, 0.5],
      [0.5, -0.5],
    ]),
    -0.5,
  )

  prints('03', 1, '0.859')
  near(
    simpson((x) => simpson((y) => Math.exp(y * y), x, 1), 0, 1),
    0.859,
    5e-4,
  )
  prints('03', 2, '1.7725')
  near(
    simpson((x) => Math.exp(-x * x), -8, 8, 400),
    1.7725,
    5e-5,
  )
  prints('03', 3, R`\tfrac25Ma^2`)
  // M = a = 1: density 3/(4π)
  near(
    (3 / (4 * PI)) * 2 * PI * simpson((p) => Math.sin(p) ** 3, 0, PI) * simpson((r) => r ** 4, 0, 1),
    0.4,
    1e-7,
  )
})

test('lesson 04: examples and practice', () => {
  assert.deepEqual(answers('04'), ['Both zero', '9', R`$6\pi$`, R`Yes, $\varphi=x^2y$`, R`$12\pi/5$`])
  const [x, y, z] = [0.3, -0.7, 1.1]
  // curl of (yz, xz, xy)
  near([d1((t) => x * t, y) - d1((t) => x * t, z), d1((t) => t * y, z) - d1((t) => t * y, x)], [0, 0], 1e-6)
  near((2 + 3 + 4) * 1, 9)
  near(
    simpson((t) => (3 * Math.cos(t) * 2 * Math.cos(t) + 2 * Math.sin(t) * 3 * Math.sin(t)) / 2, 0, 2 * PI),
    6 * PI,
    1e-7,
  )
  near([d1((t) => t * t * y, x), d1((t) => x * x * t, y)], [2 * x * y, x * x], 1e-6)
  // on the unit sphere F·n = x⁴ + y⁴ + z⁴
  const flux = simpson(
    (p) =>
      Math.sin(p) *
      simpson((t) => Math.sin(p) ** 4 * (Math.cos(t) ** 4 + Math.sin(t) ** 4) + Math.cos(p) ** 4, 0, 2 * PI),
    0,
    PI,
  )
  near(flux, (12 * PI) / 5, 1e-6)

  prints('04', 1, R`32\pi=100.5`)
  near(3 * (4 / 3) * PI * 8, 100.5, 0.05)
  prints('04', 2, R`\tfrac23`)
  // (0,0) → (1,0): ∫x² dx; (1,0) → (1,1): ∫2y dy; back along y = x = t: ∫(0 + 2t²) dt from 1 to 0
  near(simpson((t) => t * t, 0, 1) + simpson((t) => 2 * t, 0, 1) - simpson((t) => 2 * t * t, 0, 1), 2 / 3)
  prints('04', 3, R`18\pi=56.5`)
  // r = 3(cos t, sin t), F·dr = (−y)(−3 sin t) + x(3 cos t)
  near(
    simpson((t) => 9 * Math.sin(t) ** 2 + 9 * Math.cos(t) ** 2, 0, 2 * PI),
    56.5,
    0.05,
  )
})

test('lesson 05: examples and practice', () => {
  assert.deepEqual(answers('05'), [
    '1',
    '2',
    '$(1,2,3)$',
    R`$\ell_{21}=3$, $U=\begin{pmatrix}1&2\\0&2\end{pmatrix}$`,
    'No',
  ])
  near(
    det2([
      [1, 2],
      [3, 6],
    ]),
    0,
  )
  near([1 + 2, 2 + 3, 1 + 3], [3, 5, 4])
  near(
    mul(
      [
        [1, 0],
        [3, 1],
      ],
      [
        [1, 2],
        [0, 2],
      ],
    ).flat(),
    [1, 2, 3, 8],
  )

  prints('05', 1, R`\mathbf c=(5,1)`, 'y=1', 'x=2')
  near(
    mul(
      [
        [2, 1],
        [4, 3],
      ],
      [[2], [1]],
    ).flat(),
    [5, 11],
  )
  prints('05', 2, R`(\lambda-3)z=\mu-10`)
  // det of the coefficients, expanded along the first row, is λ − 3
  for (const l of [0, 3, 7]) near(2 * l - 3 * 2 - (l - 3) + (2 - 2), l - 3)
  // λ = 3, μ = 10: two different solutions
  for (const [x, y, z] of [
    [2, 4, 0],
    [3, 2, 1],
  ])
    near([x + y + z, x + 2 * y + 3 * z], [6, 10])
  prints('05', 3, '(-2,1,0)', '(-3,0,1)')
  near(
    mul(
      [
        [1, 2, 3],
        [2, 4, 6],
      ],
      [
        [-2, -3],
        [1, 0],
        [0, 1],
      ],
    ).flat(),
    [0, 0, 0, 0],
  )
})

test('lesson 06: examples and practice', () => {
  assert.deepEqual(answers('06'), [
    '3 and 1',
    '36',
    R`$\pm i$`,
    R`$\operatorname{diag}(1024,1)$`,
    'Only one independent eigenvector',
  ])
  for (const l of [3, 1])
    near(
      det2([
        [2 - l, 1],
        [1, 2 - l],
      ]),
      0,
    )
  near((1 * 2 * 3) ** 2, 36)
  near([2 ** 10, (-1) ** 10], [1024, 1])

  const A = [
    [4, 1],
    [2, 3],
  ]
  prints('06', 1, R`\lambda=5,2`, R`\mathbf v_5=(1,1)`, R`\mathbf v_2=(1,-2)`)
  near(
    mul(A, [
      [1, 1],
      [1, -2],
    ]).flat(),
    [5, 2, 5, -4],
  )
  prints('06', 2, R`\begin{pmatrix}3&-1\\-2&4\end{pmatrix}`, R`\begin{pmatrix}86&39\\78&47\end{pmatrix}`)
  near(
    mul(A, [
      [0.3, -0.1],
      [-0.2, 0.4],
    ]).flat(),
    [1, 0, 0, 1],
  )
  near(mul(A, mul(A, A)).flat(), [86, 39, 78, 47])
  prints('06', 3, R`60\ \text{MPa}`, R`-40\ \text{MPa}`)
  for (const l of [60, -40])
    near(
      det2([
        [50 - l, 30],
        [30, -30 - l],
      ]),
      0,
    )
})

/** 2-norm of a real 2×2 matrix: the root of the larger eigenvalue of MᵀM. */
function norm2([[a, b], [c, d]]: M) {
  const p = a * a + c * c,
    q = a * b + c * d,
    r = b * b + d * d
  return Math.sqrt((p + r) / 2 + Math.hypot((p - r) / 2, q))
}

test('lesson 07: examples and practice', () => {
  assert.deepEqual(answers('07'), [
    '3 and 2',
    'Rank 2, norm 5',
    '3',
    R`3; $\sqrt{10}$`,
    R`Take determinants of $U\Sigma V^T$`,
  ])
  near(
    norm2([
      [-3, 0],
      [0, 2],
    ]),
    3,
  )
  near(Math.hypot(1, 2, 2), 3)
  near(Math.hypot(3, 1), Math.sqrt(10))

  const A = [
    [3, 0],
    [4, 5],
  ]
  prints('07', 1, '6.71', '2.24', R`\sigma_1\sigma_2=15`)
  near(norm2(A), 6.71, 0.005)
  near(Math.abs(det2(A)) / norm2(A), 2.24, 0.005)
  prints('07', 2, R`\frac32\begin{pmatrix}1&1\\3&3\end{pmatrix}`)
  near(
    norm2([
      [3 - 1.5, 0 - 1.5],
      [4 - 4.5, 5 - 4.5],
    ]),
    Math.sqrt(5),
  )
  prints('07', 3, '10^4', '10^{-2}')
  near(100 / 0.01, 1e4, 1e-6)
})

test('lesson 08: examples and practice', () => {
  assert.deepEqual(answers('08'), ['$5e^{-2t}$', '$y=t^2/3+C/t$', '$e^{3t}-e^{2t}$', '$(1+t)e^{-t}$', '3'])
  const at = 0.8
  const solves = (y: F, residual: (t: number) => number, y0: number, v0?: number) => {
    near(residual(at), 0, 1e-5, String(y))
    near(y(0), y0)
    if (v0 !== undefined) near(d1(y, 0), v0, 1e-6)
  }
  const a: F = (t) => 5 * Math.exp(-2 * t)
  solves(a, (t) => d1(a, t) + 2 * a(t), 5)
  const b: F = (t) => (t * t) / 3 + 2 / t
  near(d1(b, at) + b(at) / at - at, 0, 1e-6)
  const c: F = (t) => Math.exp(3 * t) - Math.exp(2 * t)
  solves(c, (t) => (d2(c, t) - 5 * d1(c, t) + 6 * c(t)) / 100, 0, 1)
  const d: F = (t) => (1 + t) * Math.exp(-t)
  solves(d, (t) => d2(d, t) + 2 * d1(d, t) + d(t), 1, 0)
  near(
    Math.cos(3 * at) * d1((t) => Math.sin(3 * t), at) - d1((t) => Math.cos(3 * t), at) * Math.sin(3 * at),
    3,
    1e-6,
  )

  prints('08', 1, '0.865')
  near(1 - Math.exp(-4 / 2), 0.865, 5e-4)
  prints('08', 2, R`y=\frac t4\sin2t`)
  const y: F = (t) => (t / 4) * Math.sin(2 * t)
  solves(y, (t) => d2(y, t) + 4 * y(t) - Math.cos(2 * t), 0, 0)
  prints('08', 3, '2.667', '2.718')
  near(1 + 1 + 1 / 2 + 1 / 6, 2.667, 5e-4)
})

/** e^{At} as its series. */
function exponential(A: M, t: number): M {
  let term: M = [
    [1, 0],
    [0, 1],
  ]
  let sum = term
  for (let k = 1; k < 40; k++) {
    term = mul(term, A).map((r) => r.map((x) => (x * t) / k))
    sum = sum.map((r, i) => r.map((x, j) => x + term[i][j]))
  }
  return sum
}

test('lesson 09: examples and practice', () => {
  assert.deepEqual(answers('09'), [
    'Stable node',
    'Saddle',
    R`$\begin{pmatrix}1&t\\0&1\end{pmatrix}$`,
    '$k>0$',
    R`$x_1'=x_2,\ x_2'=x_3,\ x_3'=-x_1$`,
  ])
  // diag(−1,−3): T = −4, Δ = 3; diag(1,−2): Δ = −2
  assert.ok((-4) ** 2 > 4 * 3)
  near(
    exponential(
      [
        [0, 1],
        [0, 0],
      ],
      0.7,
    ).flat(),
    [1, 0.7, 0, 1],
  )
  for (const k of [-1, 1])
    assert.equal(
      det2([
        [0, 1],
        [-k, -1],
      ]),
      k,
    )

  prints('09', 1, R`T=-2,\ \Delta=5`, R`\lambda=-1\pm2i`)
  // (−1+2i)² + 2(−1+2i) + 5 = (−3−4i) + (−2+4i) + 5
  near([-3 - 2 + 5, -4 + 4], [0, 0])
  prints('09', 2, R`\cos2t&\tfrac12\sin2t\\-2\sin2t&\cos2t`)
  near(
    exponential(
      [
        [0, 1],
        [-4, 0],
      ],
      0.7,
    ).flat(),
    [Math.cos(1.4), Math.sin(1.4) / 2, -2 * Math.sin(1.4), Math.cos(1.4)],
  )
  prints('09', 3, R`x=\cosh t,\quad y=\sinh t`)
  near(
    exponential(
      [
        [0, 1],
        [1, 0],
      ],
      0.7,
    ).map((r) => r[0]),
    [Math.cosh(0.7), Math.sinh(0.7)],
  )
})

test('lesson 10: examples and practice', () => {
  assert.deepEqual(answers('10'), ['$1/s^2$', '$(s+3)/((s+3)^2+4)$', R`$\sin4t$`, '2.5', R`$3\sin t$`])
  const laplace = (f: F, s: number) => simpson((t) => f(t) * Math.exp(-s * t), 0, 40, 8000)
  const s = 1.3
  near(
    laplace((t) => t, s),
    1 / s ** 2,
    1e-7,
  )
  near(
    laplace((t) => Math.exp(-3 * t) * Math.cos(2 * t), s),
    (s + 3) / ((s + 3) ** 2 + 4),
    1e-7,
  )
  near(
    laplace((t) => Math.sin(4 * t), s),
    4 / (s * s + 16),
    1e-7,
  )
  // 5/(s(s+2)) is the transform of (5/2)(1 − e^{−2t})
  near(
    laplace((t) => 2.5 * (1 - Math.exp(-2 * t)), s),
    5 / (s * (s + 2)),
    1e-7,
  )
  const e: F = (t) => 3 * Math.sin(t)
  near([d2(e, 0.6) + e(0.6), e(0), d1(e, 0)], [0, 0, 3], 1e-6)

  prints('10', 1, R`y=\tfrac12\left(1-e^{-2t}\right)`)
  const a: F = (t) => (1 - Math.exp(-2 * t)) / 2
  near([d1(a, 0.6) + 2 * a(0.6), a(0)], [1, 0], 1e-6)
  prints('10', 2, 'y=2e^{-t}-e^{-2t}')
  const b: F = (t) => 2 * Math.exp(-t) - Math.exp(-2 * t)
  near([d2(b, 0.6) + 3 * d1(b, 0.6) + 2 * b(0.6), b(0), d1(b, 0)], [0, 1, 0], 1e-6)
  prints('10', 3, 'f=', 't-1+e^{-t}')
  const t = 1.7
  near(
    simpson((u) => u * Math.exp(-(t - u)), 0, t),
    t - 1 + Math.exp(-t),
    1e-7,
  )
})

test('lesson 11: examples and practice', () => {
  assert.deepEqual(answers('11'), [
    'All $b_n$',
    R`$2\pi^2/3$`,
    '0',
    R`$1-\tfrac13+\tfrac15-\dots=\pi/4$`,
    'About 81 %',
  ])
  near(simpson((x) => x * x, -PI, PI) / PI, (2 * PI * PI) / 3, 1e-7)
  let leibniz = 0
  for (let k = 0; k < 100000; k++) leibniz += (-1) ** k / (2 * k + 1)
  near(leibniz, PI / 4, 1e-5)
  near((4 / PI) ** 2 / 2, 0.81, 0.005)

  prints('11', 1, R`4/(n\pi)`)
  for (const n of [1, 2, 3])
    near((2 / PI) * simpson((x) => Math.sin(n * x), 0, PI), n % 2 ? 4 / (n * PI) : 0, 1e-7)
  prints('11', 2, R`\frac{\pi^2}6`)
  for (const n of [1, 2, 3])
    near(simpson((x) => x * Math.sin(n * x), -PI, PI) / PI, (2 * (-1) ** (n + 1)) / n, 1e-6)
  let sum = 0
  for (let n = 1; n <= 100000; n++) sum += 1 / n ** 2
  near(sum, PI ** 2 / 6, 2e-5)
  prints('11', 3, R`\frac{2\sin\omega a}\omega`)
  near(
    simpson((t) => Math.cos(3 * t), -0.5, 0.5),
    (2 * Math.sin(1.5)) / 3,
    1e-8,
  )
})

test('lesson 12: examples and practice', () => {
  assert.deepEqual(answers('12'), [
    'Elliptic (Laplace)',
    'Four times as fast',
    '2',
    R`$\sin x\cos2t$`,
    'Linear from 20 to 80 °C',
  ])
  near((2 * PI) ** 2 / PI ** 2, 4)
  near(Math.hypot(2, 2) / Math.hypot(1, 1), 2)
  const [x, t] = [0.7, 0.4]
  const u = (p: number, q: number) => Math.sin(p) * Math.cos(2 * q)
  near(
    d2((q) => u(x, q), t),
    4 * d2((p) => u(p, t), x),
    1e-5,
  )

  prints('12', 1, R`t=176\ \text{s}`)
  near(Math.log(2) / (1e-4 * (PI / 0.5) ** 2), 176, 0.5)
  prints('12', 2, R`141\ \text{Hz}`, R`224\ \text{Hz}`)
  near((80 / (2 * 0.4)) * Math.hypot(1, 1), 141, 0.5)
  near((80 / (2 * 0.4)) * Math.hypot(1, 2), 224, 0.5)
  prints('12', 3, 'height 1 mm', '2 m to either side')
  near([100 * 0.02, 2 / 2], [2, 1])
})

/** J_n by its series. */
const bessel = (n: number, x: number) => {
  let sum = 0
  for (let j = 0; j < 30; j++) sum += ((-1) ** j * (x / 2) ** (2 * j + n)) / (factorial(j) * factorial(j + n))
  return sum
}

test('lesson 13: examples and practice', () => {
  assert.deepEqual(answers('13'), ['$-0.125$', '1 and 0', 'Differentiate the series', '$2/7$', '7'])
  near((3 * 0.25 - 1) / 2, -0.125)
  near([bessel(0, 0), bessel(1, 0)], [1, 0])
  near(
    d1((x) => bessel(0, x), 1.9),
    -bessel(1, 1.9),
    1e-8,
  )
  near(
    simpson((x) => ((5 * x ** 3 - 3 * x) / 2) ** 2, -1, 1),
    2 / 7,
    1e-7,
  )

  const P2: F = (x) => (3 * x * x - 1) / 2
  prints('13', 1, R`x^2=\tfrac13P_0+\tfrac23P_2`)
  for (const x of [-0.6, 0.2, 1]) near(1 / 3 + (2 / 3) * P2(x), x * x)
  prints('13', 2, R`u=\frac13+\frac23\left(\frac\rho a\right)^2P_2(\cos\phi)`, R`u=\tfrac13`)
  // mean of cos²φ over a sphere
  near(simpson((p) => Math.cos(p) ** 2 * Math.sin(p), 0, PI) / 2, 1 / 3, 1e-8)
  prints('13', 3, '2.405', R`153\ \text{Hz}`)
  let [lo, hi] = [2, 3]
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2
    if (bessel(0, mid) > 0) lo = mid
    else hi = mid
  }
  near(lo, 2.405, 5e-4)
  near((lo * 80) / (2 * PI * 0.2), 153, 0.5)
})
