// Spec 05: the parts of a lesson and the blocks that have styles
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BEFORE_LAB, headingsIn, PARTS, splitAtParts } from '../../shared/src/lessonParts.ts'
import { read } from '../support/courses.ts'

test('goals to derivation come before the lab, examples to further after it', () => {
  assert.deepEqual(PARTS.slice(0, BEFORE_LAB), ['goals', 'idea', 'definitions', 'assumptions', 'derivation'])
  assert.deepEqual(PARTS.slice(BEFORE_LAB), ['examples', 'limits', 'mistakes', 'practice', 'further'])
})

test('the list of parts takes each section that starts with a heading, in order', () => {
  const html =
    '<section data-part="goals">\n<h2>Goals</h2></section>' +
    '<section data-part="idea"><p>no heading first</p><h2>Late</h2></section>' +
    '<section data-part="limits"><h2>Limits <em>and</em> uses</h2></section>'
  assert.deepEqual(headingsIn(html), [
    { part: 'goals', title: 'Goals' },
    { part: 'limits', title: 'Limits and uses' },
  ])
})

test('lesson text splits into the title and the parts, and a page without parts stays whole', () => {
  const head = '<h1>Title</h1><p>Summary</p>\n'
  const parts = '<section data-part="goals"><h2>Goals</h2></section>'
  assert.deepEqual(splitAtParts(head + parts), [head, parts])
  assert.deepEqual(splitAtParts(head), [head, ''])
})

test('there are styles for a theorem, proof, example, warning, problem and derivation step', () => {
  const css = read('shared/src/styles.css')
  for (const name of ['theorem', 'proof', 'example', 'warn', 'problem', 'steps', 'why'])
    assert.match(css, new RegExp(`\\.${name}(?![\\w-])`), name)
})

test('a part inside a comment is not a part', () => {
  const html = '<h1>T</h1><!-- <section data-part="idea"><h2>Old</h2></section> -->'
  assert.deepEqual(headingsIn(html), [])
  assert.deepEqual(splitAtParts(html), ['<h1>T</h1>', ''])
})
