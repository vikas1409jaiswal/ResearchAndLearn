// Spec 10, requirement 5: a new version is offered, not forced in the middle of a lesson, and what an opened
// page loaded is kept for offline use. The browser is a stand-in with only what a page needs for that.
import assert from 'node:assert/strict'
import { register } from 'node:module'
import { test, type TestContext } from 'node:test'

register(new URL('../support/production.mjs', import.meta.url))
const { startOffline } = await import(new URL('../../shared/src/offline.ts?production', import.meta.url).href)

class Element {
  className = ''
  textContent = ''
  type = ''
  children: (Element | string)[] = []
  parent?: Element
  listeners: Record<string, () => void> = {}
  setAttribute() {}
  addEventListener(type: string, listener: () => void) {
    this.listeners[type] = listener
  }
  append(...more: (Element | string)[]) {
    for (const child of more) {
      if (typeof child !== 'string') child.parent = this
      this.children.push(child)
    }
  }
  remove() {
    if (this.parent) this.parent.children = this.parent.children.filter((c) => c !== this)
    this.parent = undefined
  }
}

/** A service worker, or the registration of one: what it was told, and its events. */
function target<T extends object>(more: T) {
  const listeners: Record<string, () => void> = {}
  return {
    ...more,
    listeners,
    addEventListener: (type: string, listener: () => void) => void (listeners[type] = listener),
  }
}
const worker = () => {
  const told: unknown[] = []
  return target({ state: 'installing', told, postMessage: (m: unknown) => void told.push(m) })
}
type Worker = ReturnType<typeof worker>

const settle = () => new Promise((resolve) => setImmediate(resolve))

interface Start {
  /** A worker was in charge of the page when it was opened: not a first visit */
  controlled?: boolean
  waiting?: Worker
  refused?: boolean
  loaded?: string[]
}

async function open(t: TestContext, { controlled = false, waiting, refused, loaded = [] }: Start = {}) {
  const active = worker()
  const registration = target({ waiting, installing: null as Worker | null, active })
  const registered: string[] = []
  const serviceWorker = target({
    controller: controlled ? active : null,
    ready: Promise.resolve(registration),
    register: async (path: string) => {
      registered.push(path)
      if (refused) throw new Error('refused')
      return registration
    },
  })
  const body = new Element()
  const page = { reloads: 0 }
  const window = target({})
  const globals = {
    navigator: { serviceWorker },
    window,
    location: { reload: () => void page.reloads++ },
    document: {
      body,
      createElement: () => new Element(),
      querySelector: (selector: string) =>
        body.children.find((c) => typeof c !== 'string' && `.${c.className}` === selector) ?? null,
    },
  }
  for (const [name, value] of Object.entries(globals)) {
    const before = Object.getOwnPropertyDescriptor(globalThis, name)
    Object.defineProperty(globalThis, name, { configurable: true, value })
    t.after(() => {
      if (before) Object.defineProperty(globalThis, name, before)
      else delete (globalThis as Record<string, unknown>)[name]
    })
  }
  t.mock.method(performance, 'getEntriesByType', () => loaded.map((name) => ({ name })))
  startOffline('../')
  await settle()

  const bar = () => body.children.find((c): c is Element => typeof c !== 'string')
  return {
    registered,
    active,
    page,
    bar,
    /** The text of the bar, and pressing its button */
    offered: () => bar()?.children.find((c) => typeof c === 'string'),
    accept: () => (bar()!.children.find((c) => typeof c !== 'string') as Element).listeners.click(),
    /** Another build is found on the server and finishes installing */
    update: () => {
      const next = worker()
      registration.installing = next
      registration.listeners.updatefound()
      next.state = 'installed'
      next.listeners.statechange()
      return next
    },
    takeOver: async () => {
      serviceWorker.controller = active
      serviceWorker.listeners.controllerchange()
      await settle()
    },
    load: async () => {
      window.listeners.load()
      await settle()
    },
  }
}

test('a version that is waiting is offered, and nothing happens until the student accepts', async (t) => {
  const waiting = worker()
  const app = await open(t, { controlled: true, waiting })
  assert.deepEqual(app.registered, ['../sw.js'])
  assert.match(app.offered() ?? '', /new version/i)
  assert.deepEqual(waiting.told, [])
  assert.equal(app.page.reloads, 0)

  app.accept()
  assert.deepEqual(waiting.told, [{ type: 'update' }])
  await app.takeOver()
  assert.equal(app.page.reloads, 1)
})

test('a version found while a lesson is open is offered, not forced', async (t) => {
  const app = await open(t, { controlled: true })
  assert.equal(app.bar(), undefined)
  const next = app.update()
  assert.match(app.offered() ?? '', /new version/i)
  assert.deepEqual(next.told, [])
  assert.equal(app.page.reloads, 0)
})

test('accepting in another tab does not reload this one', async (t) => {
  const app = await open(t, { controlled: true })
  await app.takeOver()
  assert.equal(app.page.reloads, 0)
  assert.match(app.offered() ?? '', /another tab/i)
  app.accept()
  assert.equal(app.page.reloads, 1)
})

test('a first visit offers nothing and does not reload', async (t) => {
  const app = await open(t)
  app.update()
  assert.equal(app.bar(), undefined)
  await app.takeOver()
  assert.equal(app.bar(), undefined)
  assert.equal(app.page.reloads, 0)
})

test('what the first visit loaded is handed to the worker to keep', async (t) => {
  const loaded = ['https://example.test/assets/lab.js']
  const app = await open(t, { loaded })
  await app.takeOver()
  assert.deepEqual(app.active.told.at(-1), { type: 'keep', urls: loaded })
  loaded.push('https://example.test/assets/late.js')
  await app.load()
  assert.deepEqual(app.active.told.at(-1), { type: 'keep', urls: loaded })
})

test('a browser that refuses the worker still shows its pages', async (t) => {
  const app = await open(t, { refused: true })
  assert.equal(app.bar(), undefined)
  assert.equal(app.page.reloads, 0)
})
