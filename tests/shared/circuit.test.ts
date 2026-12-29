import assert from 'node:assert/strict'
import { test } from 'node:test'
import { runnerImport } from 'vite'
import { at } from '../support/courses.ts'

// circuit.ts imports './draw' without an extension, which Node cannot resolve and Vite can
const { module: circuit } = await runnerImport<{
  eng: (v: number, unit: string, d?: number) => string
  engTex: (v: number, unit: string, d?: number) => string
}>(at('shared/src/circuit.ts'))
const { eng, engTex } = circuit

test('eng: a prefix from n to G keeps the number between 1 and 1000', () => {
  assert.equal(eng(3e9, 'Hz'), '3.00 GHz')
  assert.equal(eng(2.5e6, 'W'), '2.50 MW')
  assert.equal(eng(4700, 'Ω'), '4.70 kΩ')
  assert.equal(eng(230, 'V'), '230 V')
  assert.equal(eng(0.0517, 'A'), '51.7 mA')
  assert.equal(eng(2.2e-6, 'F'), '2.20 µF')
  assert.equal(eng(5e-9, 's'), '5.00 ns')
})

test('eng: zero, negative values, limits and number of digits', () => {
  assert.equal(eng(0, 'V'), '0.00 V')
  assert.equal(eng(-1500, 'W'), '-1.50 kW')
  assert.equal(eng(1000, 'V'), '1.00 kV')
  assert.equal(eng(1, 'V'), '1.00 V')
  assert.equal(eng(1234, 'V', 2), '1.2 kV')
})

test('engTex: the same as TeX, with Ω as a symbol', () => {
  assert.equal(engTex(0.0517, 'A'), '51.7\\,\\text{mA}')
  assert.equal(engTex(-1500, 'W'), '-1.50\\,\\text{kW}')
  assert.equal(engTex(4700, 'Ω'), '4.70\\,\\text{k}\\Omega')
  assert.equal(engTex(10, 'Ω'), '10.0\\,\\Omega')
})
