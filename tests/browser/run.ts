// Opens every page of the built app in the installed Chrome and uses its controls.
// usage: npm run test:browser [-- <course> ...]
import { rmSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { at, courses, read } from '../support/courses.ts'
import { groupsIn } from '../support/groups.ts'
import { known, notDefined, sortOut, type Failure } from './known.ts'
import { selfCheck } from './selfCheck.ts'
import { screenshots, visit, visitHome, type Result } from './visit.ts'

const PAGES_PER_TAB = 10
const TABS = Math.min(6, Math.max(2, Math.floor(availableParallelism() / 2)))

const stop = (message: string): never => {
  console.error(message)
  process.exit(1)
}
const chosen = process.argv.slice(2)
const wrong = chosen.filter((name) => !courses.includes(name))
if (wrong.length) stop(`no course ${wrong.join(', ')}. Courses: ${courses.join(', ')}`)

const started = Date.now()
rmSync(at(screenshots), { recursive: true, force: true })
const browser = await chromium
  .launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
  .catch((error) => stop(`This test needs Google Chrome.\n${error}`))
const missed = await selfCheck(browser)
if (missed.length) stop(`The test does not work as it should:\n${missed.join('\n')}`)

const runs = (chosen.length ? chosen : courses).flatMap((course) => {
  const ids = groupsIn(read(`${course}/src/lessons.ts`)).flatMap((g) => g.pages.map((p) => p.id))
  // Every course has the 3D kit's page for authors; the shared code is the same in each, so one visit is enough
  if (course === (chosen[0] ?? courses[0])) ids.push('kit')
  return Array.from({ length: Math.ceil(ids.length / PAGES_PER_TAB) }, (_, i) => ({
    course,
    ids: ids.slice(i * PAGES_PER_TAB, (i + 1) * PAGES_PER_TAB),
  }))
})

const server = await preview({ root: at(''), logLevel: 'error', preview: { host: '127.0.0.1', open: false } })
const url = server.resolvedUrls!.local[0]
const results: Result[] = []
const queue = [...runs]
await Promise.all(
  Array.from({ length: TABS }, async () => {
    for (let run = queue.shift(); run; run = queue.shift())
      results.push(await visit(browser, url, run.course, run.ids))
  }),
)
// The home page is part of every run
results.push(await visitHome(browser, url, Object.keys(JSON.parse(read('catalogue.json')).orders)))
await browser.close()
await server.close()

const visited = results.flatMap((r) => r.visited)
if (!visited.length) console.log('no page was visited')
const sum = (key: keyof Result['counts']) => results.reduce((n, r) => n + r.counts[key], 0)
const intended = sortOut(
  results.flatMap((r) => r.failures),
  notDefined,
  visited,
)
const { unknown, expected, gone } = sortOut(intended.unknown, known, visited)
const stale = [...gone, ...intended.gone]
const print = (f: Failure) => console.log(`\n${f.page}: ${f.message}\n  ${f.setting}`)
unknown.sort((a, b) => a.page.localeCompare(b.page)).forEach(print)
if (expected.length) console.log(`\n${expected.length} known failures (tests/browser/known.ts)`)
for (const k of stale)
  console.log(
    `\n${k.page}: "${k.message}" no longer occurs. Remove it from the list in tests/browser/known.ts`,
  )
if (unknown.length) console.log(`\nScreenshots: ${screenshots}/`)
console.log(
  `\n${visited.length} pages, ${sum('sliders')} slider ends, ${sum('options')} options, ${sum('buttons')} buttons in ${Math.round((Date.now() - started) / 1000)} s: ` +
    (unknown.length || stale.length ? `${unknown.length} failures` : 'no failures'),
)
process.exit(unknown.length || stale.length || !visited.length ? 1 : 0)
