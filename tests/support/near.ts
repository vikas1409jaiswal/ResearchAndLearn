import assert from 'node:assert/strict'

/** Numbers equal to the expected ones within an absolute tolerance. */
export function near(
  actual: number | number[],
  expected: number | number[],
  tolerance = 1e-9,
  what = '',
): void {
  const [a, b] = [[actual].flat(), [expected].flat()]
  const ok = a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) <= tolerance)
  assert.ok(ok, `${what} [${a}] is not [${b}]`)
}
