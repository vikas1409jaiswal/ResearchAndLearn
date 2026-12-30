import { mkdirSync } from 'node:fs'
import type { Browser, Page } from 'playwright-core'
import { at } from '../support/courses.ts'
import { tooWide, useControls, watch, type Counts } from './inPage.ts'
import type { Failure } from './known.ts'

export const screenshots = 'tests/browser/failures'
const LIMIT = 120_000 // ms for one page
const WIDE = { width: 1200, height: 800 }
const PHONE = { width: 400, height: 800 }

export interface Result {
  /** Pages whose controls were all used */
  visited: string[]
  failures: Failure[]
  counts: Counts
}
/** One tab. `current` is the page it shows, for the failures reported from inside. */
export interface Tab {
  page: Page
  current: string
  failures: Failure[]
  /** Adds a failure of the current page, with a screenshot of the first one. */
  report: (message: string, setting: string) => Promise<void>
}

export async function openTab(browser: Browser, saveScreenshots = true): Promise<Tab> {
  const page = await browser.newPage({ viewport: WIDE })
  page.setDefaultTimeout(30_000)
  const report = async (message: string, setting: string) => {
    const first = !tab.failures.some((f) => f.page === tab.current)
    tab.failures.push({ page: tab.current, message, setting })
    if (!first || !saveScreenshots) return
    mkdirSync(at(screenshots), { recursive: true })
    await page.screenshot({ path: at(`${screenshots}/${tab.current.replace('/', '-')}.png`) }).catch(() => {})
  }
  const tab: Tab = { page, current: '', failures: [], report }
  await page.exposeFunction('reportFailure', report)
  await page.addInitScript(watch)
  page.on('response', (r) => {
    if (r.status() >= 400)
      tab.failures.push({ page: tab.current, message: `${r.status()} for ${r.url()}`, setting: 'loading' })
  })
  return tab
}

/** Every check on the page that the tab shows. */
export async function checkPage({ page, report }: Tab): Promise<Counts> {
  const counts = await page.evaluate(useControls)
  await page.setViewportSize(PHONE)
  const wide = await page.evaluate(tooWide)
  if (wide) await report(`too wide: ${wide}`, 'at 400 px')
  await page.setViewportSize(WIDE)
  return counts
}

const within = async <T>(work: Promise<T>): Promise<T> => {
  let timer: NodeJS.Timeout | undefined
  const late = new Promise<never>((_, fail) => {
    timer = setTimeout(() => fail(new Error(`not finished after ${LIMIT / 1000} s`)), LIMIT)
  })
  return Promise.race([work, late]).finally(() => clearTimeout(timer))
}

type Arrival = 'open' | 'crashed'

/** Follows a link inside the course, as a click in the menu does. React removes the whole app when a page crashes. */
async function follow(page: Page, id: string): Promise<Arrival> {
  const hash = id === 'home' ? '#/' : `#/${id}`
  await page.evaluate((h) => {
    location.hash = h
  }, hash)
  const arrived = await page.waitForFunction(
    ([h, away]) => {
      if (!document.querySelector('#side')) return 'crashed'
      const main = document.querySelector('main')
      // The page for authors is not in the menu
      if (h === '#/kit') return document.querySelector('.lab canvas') && 'open'
      if (away) return main?.textContent === 'Page not found.' && 'open'
      // A lab loads when it comes near the screen
      main?.querySelector('[data-lab-pending]')?.scrollIntoView()
      const isShown = document.querySelector('#side a.cur')?.getAttribute('href') === h
      const isReady = main?.querySelector('.pager') && !main.textContent!.includes('Loading lab…')
      return isShown && isReady && 'open'
    },
    [hash, id === AWAY ? 'away' : ''],
  )
  return (await arrived.jsonValue()) as Arrival
}
/** An address without a page. Going there first tells errors of leaving a page from errors of opening the next. */
const AWAY = 'away'

/** A course with practice questions: answer a problem of its first lesson, then sit a test to its review. */
async function practise(tab: Tab, url: string, course: string) {
  const { page } = tab
  tab.current = `${course}/test`
  try {
    await page.goto('about:blank')
    await page.goto(`${url}${course}/index.html#/01`)
    const problem = page.locator('.practice .question').first()
    await problem.locator('input[type=text]').fill('1 W/m^2')
    await problem.locator('button[type=submit]').click()
    await problem.locator('.explanation').waitFor()
    await page.evaluate((c) => localStorage.removeItem(`rlab.${c}.test.v1`), course)
    await page.goto(`${url}${course}/index.html#/test`)
    await page.getByRole('button', { name: 'Start test' }).click()
    page.once('dialog', (dialog) => void dialog.accept())
    await page.getByRole('button', { name: 'Submit test' }).click()
    await page.getByText('Score:').waitFor()
  } catch (error) {
    await tab.report(`${error}`.split('\n')[0], 'answering a problem and sitting a test')
  }
  const problems = await page.evaluate(() => (window as unknown as { problems?: string[] }).problems ?? [])
  for (const message of new Set(problems)) await tab.report(message, 'practising')
}

/** Visits pages of one course in one tab, one after the other, and leaves each of them. */
export async function visit(browser: Browser, url: string, course: string, ids: string[]): Promise<Result> {
  const tab = await openTab(browser)
  const { page } = tab
  const counts: Counts = { sliders: 0, options: 0, buttons: 0 }
  const visited: string[] = []
  const problems = () =>
    page.evaluate(() => [...new Set((window as unknown as { problems: string[] }).problems.splice(0))])
  const load = async () => {
    await page.goto('about:blank')
    await page.goto(`${url}${course}/index.html#/${AWAY}`)
    await page.waitForSelector('#side')
  }
  tab.current = `${course}/${ids[0]}`
  await load()
  for (const id of ids) {
    tab.current = `${course}/${id}`
    let step = 'opening the page'
    try {
      const arrival = await within(follow(page, id))
      for (const message of await problems()) await tab.report(message, step)
      if (arrival === 'crashed') throw new Error('the page crashed')
      step = 'using the controls'
      const added = await within(checkPage(tab))
      for (const key of Object.keys(counts) as (keyof Counts)[]) counts[key] += added[key]
      visited.push(tab.current)
      step = 'leaving the page'
      const left = await within(follow(page, AWAY))
      for (const message of await problems()) await tab.report(message, step)
      if (left === 'crashed') throw new Error('the page crashed')
    } catch (error) {
      for (const message of await problems().catch(() => [])) await tab.report(message, step)
      await tab.report(`${error}`.split('\n')[0], step)
      await load()
    }
  }
  if (ids.includes('test')) await practise(tab, url, course)
  await page.close()
  return { failures: tab.failures, counts, visited }
}

/** The home page: every branch, as cards and as a path, and the search window with a result. */
export async function visitHome(browser: Browser, url: string, branches: string[]): Promise<Result> {
  const tab = await openTab(browser)
  const { page } = tab
  const counts: Counts = { sliders: 0, options: 0, buttons: 0 }
  const visited: string[] = []
  const views = [
    ['all', '#/'],
    ...branches.flatMap((b) => [
      [b, `#/${encodeURIComponent(b)}`],
      [`${b}-path`, `#/${encodeURIComponent(b)}/path`],
    ]),
  ]
  for (const [name, hash] of views) {
    tab.current = `home/${name}`
    try {
      await page.goto('about:blank')
      await page.goto(`${url}index.html${hash}`)
      await page.waitForSelector('.home .card, .home .node')
      const added = await within(checkPage(tab))
      for (const key of Object.keys(counts) as (keyof Counts)[]) counts[key] += added[key]
      await page.goto('about:blank')
      await page.goto(`${url}index.html${hash}`)
      await page.locator('#find').click()
      await page.keyboard.type('bending')
      await page.locator('dialog.search li a').first().waitFor()
      visited.push(tab.current)
    } catch (error) {
      await tab.report(`${error}`.split('\n')[0], 'opening the home page')
    }
    const problems = await page.evaluate(() => (window as unknown as { problems?: string[] }).problems ?? [])
    for (const message of new Set(problems)) await tab.report(message, 'on the home page')
  }
  await page.close()
  return { failures: tab.failures, counts, visited }
}
