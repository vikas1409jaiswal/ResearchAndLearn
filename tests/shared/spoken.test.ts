// Spec 10, requirement 4: slider values are read with their units, and a control has a name
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { spokenSymbol, spokenValue } from '../../shared/src/spoken.ts'

test('a value is read with the name of its unit', () => {
  const cases: [number | string, string, string][] = [
    [30, '°', '30 degrees'],
    [25, ' °C', '25 degrees Celsius'],
    [300, ' K', '300 kelvin'],
    [50, '%', '50 percent'],
    [12, ' V', '12 volts'],
    [50, ' Hz', '50 hertz'],
    [101, ' kPa', '101 kilopascals'],
    [3, ' m/s', '3 metres per second'],
    [4, ' N·m', '4 newton metres'],
    // A slider with fine steps shows two decimals, and they are read as shown
    ['0.50', ' m', '0.50 metres'],
    [-10, ' N', '-10 newtons'],
    [0, ' A', '0 amperes'],
  ]
  for (const [value, unit, heard] of cases) assert.equal(spokenValue(value, unit), heard)
})

test('a unit that has no name here is still read with the value', () => {
  assert.equal(spokenValue(5, ' kg/s'), '5 kg/s')
  assert.equal(spokenValue(2, ' constructor'), '2 constructor')
  assert.equal(spokenValue(2, 'toString'), '2 toString')
})

test('a value without a unit is read alone', () => {
  assert.equal(spokenValue(7, ''), '7')
  assert.equal(spokenValue('1.25', '  '), '1.25')
})

test('a symbol without a name is read as plain words', () => {
  const cases: [string, string][] = [
    ['\\theta_1', 'theta 1'],
    ['T_{\\mathrm{in}}', 'T in'],
    ['\\dot{m}', 'm'],
    ['$R$', 'R'],
    ['x^2', 'x 2'],
  ]
  for (const [tex, heard] of cases) assert.equal(spokenSymbol(tex), heard)
})
