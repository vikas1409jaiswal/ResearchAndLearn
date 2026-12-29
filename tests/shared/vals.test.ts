import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { fmt, lin, useVals } from '../../shared/src/vals.ts'

test('fmt: fixed decimals, two unless told otherwise', () => {
  assert.equal(fmt(3.14159), '3.14')
  assert.equal(fmt(-2.5), '-2.50')
  assert.equal(fmt(3.14159, 4), '3.1416')
  assert.equal(fmt(42, 0), '42')
  assert.equal(fmt(0), '0.00')
})

test('fmt: very large and very small numbers become a power of ten in TeX', () => {
  assert.equal(fmt(123456), '1.23\\times 10^{5}')
  assert.equal(fmt(-250000), '-2.50\\times 10^{5}')
  assert.equal(fmt(0.00012), '1.20\\times 10^{-4}')
  assert.equal(fmt(1.5e-12), '1.50\\times 10^{-12}')
})

test('fmt: the limits are 10^5 and 10^-3', () => {
  assert.equal(fmt(99999), '99999.00')
  assert.equal(fmt(1e5), '1.00\\times 10^{5}')
  assert.equal(fmt(0.001, 3), '0.001')
})

test('fmt: what is not a finite number is shown as n/a', () => {
  for (const v of [NaN, Infinity, -Infinity]) assert.equal(fmt(v), '\\text{n/a}')
})

test('lin: n equal steps, both ends included', () => {
  assert.deepEqual(lin(0, 1, 4), [0, 0.25, 0.5, 0.75, 1])
  assert.deepEqual(lin(2, -2, 2), [2, 0, -2])
  assert.deepEqual(lin(5, 5, 1), [5, 5])
})

// React's server renderer runs a component without a browser; a state change during render renders it again
test('useVals: set changes one value and keeps the others', () => {
  function Probe() {
    const [v, set] = useVals({ a: 1, b: 'x' })
    if (v.a === 1) set('a', 2)
    return `${v.a} ${v.b}`
  }
  assert.equal(renderToStaticMarkup(createElement(Probe)), '2 x')
})

test('useVals: the third value replaces the whole object', () => {
  function Probe() {
    const [v, , setV] = useVals({ a: 1, b: 'x' })
    if (v.a === 1) setV({ a: 3, b: 'y' })
    return `${v.a} ${v.b}`
  }
  assert.equal(renderToStaticMarkup(createElement(Probe)), '3 y')
})
