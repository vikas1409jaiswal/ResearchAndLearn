// Spec 10, "a printed lesson shows every derivation". Printing opens <details class="deriv"> (CLAUDE.md:
// derivations go there), so a derivation written without that class stays shut on paper.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { courses, filesIn } from '../support/courses.ts'

test('every derivation is in a <details class="deriv">', () => {
  const wrong: string[] = []
  let found = 0
  for (const course of courses)
    for (const { path, code } of filesIn(course, /\.html$/))
      for (const [, attributes, title] of code.matchAll(
        /<details([^>]*)>\s*<summary>\s*((?:Derivation|Derive|Proof)\b[^<]*)/g,
      )) {
        found++
        if (!/class="(?:[^"]*\s)?deriv(?:\s[^"]*)?"/.test(attributes)) wrong.push(`${path}: ${title}`)
      }
  assert.ok(found > 100, `only ${found} derivations found`)
  assert.deepEqual(wrong, [])
})
