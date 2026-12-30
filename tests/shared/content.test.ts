// Spec 10, requirement 2: lesson text loads per lesson
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadTexts, textsNow } from '../../shared/src/content.ts'
import type { CourseConfig } from '../../shared/src/course.ts'

/** A course whose text files note when they are asked for. */
function course(slug: string, files: Record<string, string>) {
  const asked: string[] = []
  const net = { online: true }
  const content = Object.fromEntries(
    Object.entries(files).map(([name, html]) => [
      `./content/${name}.html`,
      async () => {
        asked.push(name)
        if (!net.online) throw new TypeError('Failed to fetch')
        return html
      },
    ]),
  )
  const cfg: CourseConfig = { slug, groups: [], labs: {}, content }
  return { cfg, asked, net }
}

test('opening a lesson fetches its own two parts and no other lesson', async () => {
  const { cfg, asked } = course('one', { '01.0': 'before', '01.1': 'after', '02.0': 'x', '02.1': 'y' })
  assert.equal(textsNow(cfg, '01'), undefined)
  assert.deepEqual(asked, [])
  assert.deepEqual(await loadTexts(cfg, '01'), ['before', 'after'])
  assert.deepEqual(asked.sort(), ['01.0', '01.1'])
  assert.deepEqual(textsNow(cfg, '01'), ['before', 'after'])
  assert.equal(textsNow(cfg, '02'), undefined)
})

test('a lesson fetched once is read again without the network', async () => {
  const { cfg, asked, net } = course('two', { '01.0': 'before', '01.1': 'after' })
  await loadTexts(cfg, '01')
  net.online = false
  assert.deepEqual(await loadTexts(cfg, '01'), ['before', 'after'])
  assert.equal(asked.length, 2)
})

test('a page may have only one part, or none', async () => {
  const { cfg } = course('three', { 'a.0': 'only before', 'b.1': 'only after' })
  assert.deepEqual(await loadTexts(cfg, 'a'), ['only before', ''])
  assert.deepEqual(await loadTexts(cfg, 'b'), ['', 'only after'])
  assert.deepEqual(await loadTexts(cfg, 'c'), ['', ''])
})

test('a fetch that failed is not remembered: the lesson loads when the network is back', async () => {
  const { cfg, net } = course('four', { '01.0': 'before', '01.1': 'after' })
  net.online = false
  await assert.rejects(loadTexts(cfg, '01'))
  assert.equal(textsNow(cfg, '01'), undefined)
  net.online = true
  assert.deepEqual(await loadTexts(cfg, '01'), ['before', 'after'])
})

test('lessons with the same id in two courses have their own text', async () => {
  const first = course('five', { '01.0': 'first' })
  const second = course('six', { '01.0': 'second' })
  await loadTexts(first.cfg, '01')
  assert.equal(textsNow(second.cfg, '01'), undefined)
  assert.deepEqual(await loadTexts(second.cfg, '01'), ['second', ''])
  assert.deepEqual(textsNow(first.cfg, '01'), ['first', ''])
})
