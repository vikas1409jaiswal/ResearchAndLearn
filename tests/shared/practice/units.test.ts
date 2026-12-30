// Spec 09, requirement 2: a number and a unit, compared by dimension
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseUnit, readAnswer, toSI } from '../../../shared/src/practice/units.ts'
import { near } from '../../support/near.ts'

/** The value read, in SI units; fails when the answer could not be read. */
function value(text: string, expected: string, difference = false): number {
  const read = readAnswer(text, expected, difference)
  assert.ok('value' in read, `${text} for ${expected}: ${JSON.stringify(read)}`)
  return read.value
}

test('any unit of the same dimension is accepted', () => {
  near(value('1.5 kN', 'N'), 1500)
  near(value('1500 N', 'N'), 1500)
  near(value('1500 N', 'kN'), 1500)
  near(value('50 mm', 'mm'), 0.05)
  near(value('5 cm', 'mm'), 0.05)
  near(value('0.05 m', 'mm'), 0.05)
  near(value('2 min', 's'), 120)
  near(value('1 h', 's'), 3600, 1e-6)
  near(value('46 kW/m²', 'W/m²'), 46000, 1e-6)
  near(value('1.5e3 W', 'kW'), 1500)
  near(value('0.2 MPa', 'kPa'), 2e5, 1e-6)
  near(value('.5 kW', 'W'), 500)
  near(value('1.5kN', 'N'), 1500)
})

test('the ways of writing a compound unit mean the same', () => {
  for (const unit of ['W/m²·K', 'W/(m²·K)', 'W/m^2K', 'W/m2 K', 'W m^-2 K^-1', 'W·m⁻²·K⁻¹', 'W/m²/K'])
    near(value(`10 ${unit}`, 'W/m²·K'), 10, 1e-9, unit)
  near(value('3 W/m', 'W/m'), 3)
  near(value('30 W/cm', 'W/m'), 3000, 1e-6)
})

test('a unit of another dimension is pointed out, not marked', () => {
  const wrong: [string, string][] = [
    ['5 m', 's'],
    ['5 W', 'W/m'],
    ['5 W/m', 'W/m²'],
    ['5 W/m²', 'W/m²·K'],
    ['5 J', 'W'],
    ['5 K', 'W'],
    ['5 m', ''],
    ['5 mK', 'K'], // metre kelvin
  ]
  for (const [text, expected] of wrong)
    assert.deepEqual(readAnswer(text, expected), { problem: 'dimension' }, `${text} for ${expected}`)
})

test('a missing unit is pointed out, and a dimensionless answer needs none', () => {
  assert.deepEqual(readAnswer('5', 'W'), { problem: 'unit-missing' })
  assert.deepEqual(readAnswer(' 23.5 ', '°C'), { problem: 'unit-missing' })
  near(value('0.63', ''), 0.63)
  near(value('63 %', ''), 0.63)
  near(value('4.35e8', ''), 4.35e8, 1)
})

test('what is not a number with a unit is not marked', () => {
  for (const text of ['', 'abc', 'W 5', '1,5 kN', '1,500 N']) {
    assert.deepEqual(readAnswer(text, 'N'), { problem: 'number' }, text)
  }
  for (const text of ['5 furlong', '5 W/', '5 <b>']) {
    assert.deepEqual(readAnswer(text, 'W'), { problem: 'unit-unknown' }, text)
  }
})

test('a temperature is shifted to kelvin, a difference of temperatures is not', () => {
  near(value('25 °C', '°C'), 298.15)
  near(value('25 C', '°C'), 298.15)
  near(value('25 degC', '°C'), 298.15)
  near(value('298.15 K', '°C'), 298.15)
  near(value('25 °C', 'K', true), 25)
  near(value('25 K', 'K', true), 25)
  near(value('−5 °C', '°C'), 268.15)
  near(toSI(25, '°C'), 298.15)
  near(toSI(25, '°C', true), 25)
  near(toSI(2, 'kW/m²'), 2000)
})

test('a unit that cannot be read gives nothing', () => {
  assert.equal(parseUnit('parsec'), null)
  assert.deepEqual(parseUnit('kW')?.dimensions, [2, 1, -3, 0])
  assert.equal(parseUnit('kW')?.factor, 1000)
})

test('names of object properties and very long words are unknown units, not a crash or a freeze', () => {
  for (const unit of ['constructor', 'toString', '__proto__', 'm'.repeat(90) + 'q'])
    assert.deepEqual(readAnswer(`1 ${unit}`, 'm'), { problem: 'unit-unknown' })
})

test('a power of ten written with × is read', () => {
  for (const text of ['4.35×10^8', '4.35x10^8', '4.35 × 10⁸', '4.35*10^8'])
    assert.deepEqual(readAnswer(text, ''), { value: 4.35e8 }, text)
})
