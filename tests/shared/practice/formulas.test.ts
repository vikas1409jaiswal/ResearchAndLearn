// Spec 09, requirement 12: the results that a lesson marks for the formula sheet
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { keyResults } from '../../../shared/src/practice/formulas.ts'

test('every block with class key and a label is listed, in order', () => {
  const html = `<p>text</p><div class="key" data-label="First">$$a$$</div>
<div class="callout">not one</div>
<div class="key" data-label="Second">
$$ b $$
</div>`
  assert.deepEqual(keyResults(html), [
    { label: 'First', html: '$$a$$' },
    { label: 'Second', html: '$$ b $$' },
  ])
  assert.deepEqual(keyResults('<p>none</p>'), [])
  assert.deepEqual(keyResults(''), [])
})
