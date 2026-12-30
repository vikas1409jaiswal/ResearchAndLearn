// Spec 10: a lab that loads late scrolls back to the part asked for only if the student has not moved since.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { watchMoves } from '../../shared/src/studentMoves.ts'

test('scrolling, keys and clicks count as moving, until the app moves the page again', () => {
  for (const sign of ['wheel', 'touchmove', 'keydown', 'pointerdown']) {
    const page = new EventTarget()
    const student = watchMoves(page)
    assert.equal(student.moved(), false)
    page.dispatchEvent(new Event(sign))
    assert.equal(student.moved(), true, sign)
    student.reset()
    assert.equal(student.moved(), false)
  }
})

test('the scroll made by the app itself does not count', () => {
  const page = new EventTarget()
  const student = watchMoves(page)
  page.dispatchEvent(new Event('scroll'))
  assert.equal(student.moved(), false)
})
