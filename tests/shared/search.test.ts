// Spec 08, requirement 8: matching, one typing error, and titles before everything else
import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Entry } from '../../shared/src/search/entry.ts'
import { index, search, withinOne, words } from '../../shared/src/search/match.ts'

const entry = (id: string, title: string, rest: Partial<Entry> = {}): Entry => ({
  course: 'c',
  courseTitle: 'Some course',
  id,
  title,
  headings: [],
  quantities: [],
  ...rest,
})
const found = (entries: Entry[], query: string) => search(index(entries), query).map((e) => e.id)

test('curly apostrophes, dashes, accents and capitals are read as plain', () => {
  assert.deepEqual(words('Gauss’s LAW'), words("gauss's law"))
  assert.deepEqual(words('Denavit–Hartenberg'), ['denavit', 'hartenberg'])
  assert.deepEqual(words('Thévenin'), ['thevenin'])
})

// One letter wrong, missing, extra, or two neighbours swapped
const oneError: [kind: string, typed: string][] = [
  ['a wrong letter', 'bendang'],
  ['a wrong first letter', 'lending'],
  ['a missing letter', 'bendng'],
  ['a missing first letter', 'ending'],
  ['an extra letter', 'benddng'],
  ['an extra last letter', 'bendingx'],
  ['two letters swapped', 'bendnig'],
  ['the first two swapped', 'ebnding'],
]
for (const [kind, typed] of oneError)
  test(`one typing error is tolerated: ${kind}`, () => {
    assert.ok(withinOne(typed, 'bending'), typed)
    assert.deepEqual(found([entry('a', 'Bending'), entry('b', 'Torsion')], typed), ['a'])
  })

test('a word of four letters may have one error, a word of three may not', () => {
  assert.deepEqual(found([entry('a', 'Fins and heat')], 'haet'), ['a'])
  assert.deepEqual(found([entry('a', 'Ohm law')], 'lew'), [])
})

test('two typing errors are not tolerated', () => {
  // "rnakinx" against "rankine": "an" swapped and the last letter wrong
  assert.equal(withinOne('rnakinx', 'rankine'), false)
  assert.deepEqual(found([entry('a', 'Rankine')], 'rnakinx'), [])
  assert.equal(withinOne('bend', 'bending'), false)
})

test('every word of the query must be found', () => {
  const entries = [entry('a', 'Root locus'), entry('b', 'Root finding')]
  assert.deepEqual(found(entries, 'root locus'), ['a'])
  assert.deepEqual(found(entries, 'root zebra'), [])
})

test('an empty query finds nothing', () => {
  for (const query of ['', '   ', '– ’']) assert.deepEqual(found([entry('a', 'Fins')], query), [])
})

const elsewhere: [place: string, rest: Partial<Entry>][] = [
  ['subtitle', { sub: 'insulation' }],
  ['heading', { headings: ['insulation'] }],
  ['quantity', { quantities: ['insulation'] }],
]
for (const [place, rest] of elsewhere)
  test(`a match in a title comes before one in a ${place}, also with a typing error`, () => {
    const entries = [entry('other', 'Walls', rest), entry('title', 'Insulation')]
    assert.deepEqual(found(entries, 'insulation'), ['title', 'other'])
    assert.deepEqual(found(entries, 'insulaton'), ['title', 'other'])
  })

test('a word found in a title with one error comes before the same word exact in a heading', () => {
  const entries = [entry('heading', 'Walls', { headings: ['Bernoulli'] }), entry('title', 'Bernoulli')]
  assert.deepEqual(found(entries, 'bernouli'), ['title', 'heading'])
})

test('a lesson is found by its subtitle, a heading, a derivation title and a quantity', () => {
  const entries = [
    entry('a', 'Walls', {
      sub: 'layers in series',
      headings: ['Conduction through a spherical layer'],
      quantities: ['outside film coefficient'],
    }),
    entry('b', 'Torsion'),
  ]
  for (const query of ['series', 'spherical', 'film coefficient'])
    assert.deepEqual(found(entries, query), ['a'], query)
})
