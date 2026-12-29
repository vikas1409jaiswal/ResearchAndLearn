// Spec 07: a known failure does not fail the run, and one that no longer occurs is reported
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { sortOut, type Failure, type Known } from './known.ts'

const failure = (page: string, message: string): Failure => ({ page, message, setting: 'start' })
const listed: Known = { page: 'heat-transfer/01', message: 'NaN in a readout', spec: 17 }

test('a failure that is not in the list is unknown', () => {
  const failures = [
    failure('heat-transfer/02', 'NaN in a readout: T'), // another page
    failure('heat-transfer/01', 'empty canvas'), // another message
  ]
  const { unknown, expected } = sortOut(failures, [listed], ['heat-transfer/02'])
  assert.deepEqual(unknown, failures)
  assert.deepEqual(expected, [])
})

test('a listed failure is expected, by its page and a part of its message', () => {
  const failures = [failure('heat-transfer/01', 'NaN in a readout: T'), failure('heat-transfer/01', 'other')]
  const { unknown, expected, gone } = sortOut(failures, [listed], ['heat-transfer/01'])
  assert.deepEqual([unknown, expected, gone], [[failures[1]], [failures[0]], []])
})

test('a listed failure that no longer occurs is gone, but only if its page was visited', () => {
  const visited = ['heat-transfer/01']
  assert.deepEqual(sortOut([], [listed], visited).gone, [listed])
  assert.deepEqual(sortOut([failure('heat-transfer/01', 'other')], [listed], visited).gone, [listed])
  assert.deepEqual(sortOut([], [listed], ['heat-transfer/02']).gone, [])
})
