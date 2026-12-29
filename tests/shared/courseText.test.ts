// Spec 04: the road map and the references in lesson text are made from the page list
import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Group } from '../../shared/src/course.ts'
import { escapeHtml, fillLessons } from '../../shared/src/courseText.ts'

const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Heat & <work>',
    pages: [
      { id: '07', title: 'Fins', sub: 'tip & <base>' },
      { id: '01', title: 'Cost $& <b>' },
    ],
  },
  { name: 'B · Second', pages: [{ id: '02b', title: 'Walls', sub: 'layers' }] },
  { name: 'Test yourself', pages: [{ id: '05', title: 'Concept quiz' }] },
]

test('escapeHtml: text is shown as written', () => {
  assert.equal(escapeHtml('a < b && c > d'), 'a &lt; b &amp;&amp; c &gt; d')
  assert.equal(escapeHtml('8255 PPI'), '8255 PPI')
})

test('the road map has each group, and the number, title and subtitle of each page, in order', () => {
  const html = fillLessons('<p>before</p>{{roadmap}}<p>after</p>', groups)
  assert.ok(html.startsWith('<p>before</p>') && html.endsWith('<p>after</p>'))
  const parts = [
    'A · Heat &amp; &lt;work&gt;',
    'value="1"',
    'href="#/07"',
    'Fins',
    'tip &amp; &lt;base&gt;',
    'value="2"',
    'href="#/01"',
    'Cost $&amp; &lt;b&gt;',
    'B · Second',
    'value="3"',
    'href="#/02b"',
    'Walls',
    'layers',
    'Test yourself',
    'href="#/05"',
    'Concept quiz',
  ]
  let place = 0
  for (const part of parts) {
    const found = html.indexOf(part, place)
    assert.ok(found >= 0, `${part} is missing or out of order in ${html}`)
    place = found + part.length
  }
  // The quiz has no number
  assert.equal(html.match(/value="/g)?.length, 3)
})

test('the road map follows the page list', () => {
  const moved = [groups[0], groups[2], groups[1], groups[3]]
  const html = fillLessons('{{roadmap}}', moved)
  assert.match(html, /value="1"[^>]*><a href="#\/02b"/)
  assert.match(html, /value="2"[^>]*><a href="#\/07"/)
})

test('a reference links by id and shows the current number', () => {
  assert.equal(
    fillLessons('See {{lesson:01}} and {{lesson:02b}}. {{Lesson:07}} says', groups),
    'See <a href="#/01">lesson 2</a> and <a href="#/02b">lesson 3</a>. <a href="#/07">Lesson 1</a> says',
  )
})

test('a reference to an unknown page shows a question mark', () => {
  assert.equal(fillLessons('{{lesson:99}}', groups), '<a href="#/99">lesson ?</a>')
})

test('other text stays as it is', () => {
  const text = '<h1>{{title}}</h1> $x^{{2}}$ every lesson, lesson:07, $&'
  assert.equal(fillLessons(text, groups), text)
})
