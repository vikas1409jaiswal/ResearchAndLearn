// Spec 08, requirement 12: a fixed theme holds in every page and is applied before the page is drawn
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { readTheme, setTheme } from '../../shared/src/theme.ts'
import { liveSlugs, catalogue } from '../support/catalogue.ts'
import { read } from '../support/courses.ts'

interface Plugin {
  name?: string
  transformIndexHtml: (
    html: string,
    context: { path: string },
  ) => { tags: { tag: string; children: string; injectTo: string; attrs?: unknown }[] }
}
const { default: config } = await import('../../vite.config.mjs')
const plugin = (config.plugins.flat(Infinity) as Plugin[]).find((p) => p?.name === 'catalogue')!

const pages = ['index.html', ...liveSlugs(catalogue).map((slug) => `${slug}/index.html`)]
const scriptOf = (page: string) => {
  const { tags } = plugin.transformIndexHtml(read(page), { path: `/${page}` })
  const script = tags.find((t) => t.tag === 'script' && t.children.includes('theme'))
  assert.ok(script, `${page}: no theme script`)
  return script
}

/** Stand-ins for the parts of a browser that the theme uses. */
function browser(stored: Record<string, string>) {
  const kept = new Map(Object.entries(stored))
  return {
    localStorage: {
      getItem: (name: string) => kept.get(name) ?? null,
      setItem: (name: string, value: string) => void kept.set(name, value),
    },
    document: { documentElement: { dataset: {} as { theme?: string } } },
  }
}

test('every page runs the theme script first in its head, not as a deferred module', () => {
  for (const page of pages) {
    const { injectTo, attrs } = scriptOf(page)
    assert.equal(injectTo, 'head-prepend', page)
    assert.equal(attrs, undefined, page)
  }
})

test('a theme chosen with the control is the one the next page starts with', () => {
  const script = scriptOf('index.html').children
  for (const choice of ['light', 'dark', 'system'] as const) {
    const first = browser({ 'rlab.theme': choice === 'dark' ? 'light' : 'dark' })
    const globals = globalThis as unknown as Record<string, unknown>
    const before = ['localStorage', 'document'].map(
      (name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const,
    )
    for (const name of ['localStorage', 'document'] as const)
      Object.defineProperty(globalThis, name, { configurable: true, writable: true, value: first[name] })
    let stored: string | null
    try {
      setTheme(choice)
      assert.equal(readTheme(), choice)
      assert.equal(first.document.documentElement.dataset.theme, choice === 'system' ? undefined : choice)
      stored = first.localStorage.getItem('rlab.theme')
    } finally {
      for (const [name, descriptor] of before)
        if (descriptor) Object.defineProperty(globalThis, name, descriptor)
        else delete globals[name]
    }
    const next = browser(stored === null ? {} : { 'rlab.theme': stored })
    runInNewContext(script, next)
    assert.equal(next.document.documentElement.dataset.theme, choice === 'system' ? undefined : choice)
  }
})

test('broken or forbidden storage leaves the theme to the system', () => {
  const script = scriptOf('index.html').children
  const broken = browser({ 'rlab.theme': 'purple' })
  runInNewContext(script, broken)
  assert.equal(broken.document.documentElement.dataset.theme, undefined)
  const forbidden = {
    ...browser({}),
    localStorage: {
      getItem: () => {
        throw new Error('forbidden')
      },
    },
  }
  assert.doesNotThrow(() => runInNewContext(script, forbidden))
})
