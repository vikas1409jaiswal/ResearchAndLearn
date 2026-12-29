import assert from 'node:assert/strict'
import { test } from 'node:test'
import { verdict } from '../../control-systems/src/lib/stability.ts'

// Each polynomial is the product written beside it, so its roots are known
test('stability: from the place of the roots', () => {
  assert.equal(verdict([1, 6, 11, 6, 6]), 'stable') // the lab at its start: 6·11 > 6, 6·60 > 36·6
  assert.equal(verdict([1, 3, 3, 1]), 'stable') // (s + 1)^3
  assert.equal(verdict([1, 6, -4, 6, -5]), 'unstable') // (s² + 1)(s² + 6s - 5): roots on the axis and at 0.74
  assert.equal(verdict([1, 1, 2, 2, 3]), 'unstable')
})
test('stability: simple roots on the imaginary axis are marginal', () => {
  assert.equal(verdict([1, 6, 11, 6, 0]), 'marginal') // s(s + 1)(s + 2)(s + 3)
  assert.equal(verdict([1, 0, 5, 0, 4]), 'marginal') // (s² + 1)(s² + 4)
})
test('stability: repeated roots on the imaginary axis are not', () => {
  assert.equal(verdict([1, 0, 2, 0, 1]), 'repeated') // (s² + 1)²
  assert.equal(verdict([1, 3, 2, 0, 0]), 'repeated') // s²(s + 1)(s + 2)
  assert.equal(verdict([1, 0, 0, 0, 0]), 'repeated') // s⁴
})
