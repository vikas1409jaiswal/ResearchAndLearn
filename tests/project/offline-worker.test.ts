// Spec 10, requirement 5 and its rule: opened pages work offline, a new version waits to be accepted, and
// "the offline cache never holds an old page beside new scripts".
// The worker is sw.js as the build writes it (the `offline` plugin of vite.config.mjs), run in a sandbox with
// a stand-in for the browser's caches and for the server.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

const { default: config } = await import('../../vite.config.mjs')

const SCOPE = 'https://example.test/app/'
const at = (path: string) => new URL(path, SCOPE).href

type Files = Record<string, string>

/** A build: its pages and assets by path. The names of assets change with their content. */
function release(v: string): Files {
  return {
    'index.html': `<script src="./assets/home-${v}.js"></script><link href="./assets/home-${v}.css">`,
    'heat-transfer/index.html': `<script src="../assets/course-${v}.js"></script> page ${v}`,
    'thermodynamics/index.html': `<script src="../assets/thermo-${v}.js"></script> page ${v}`,
    [`assets/home-${v}.js`]: `home script ${v}`,
    [`assets/home-${v}.css`]: `home style ${v}`,
    [`assets/course-${v}.js`]: `course script ${v}`,
    [`assets/thermo-${v}.js`]: `thermo script ${v}`,
    [`assets/lab-${v}.js`]: `lab script ${v}`,
  }
}

/** sw.js as the build of these files writes it. */
function workerOf(files: Files): string {
  const plugin = (config.plugins as unknown[])
    .flat()
    .find((p) => (p as { name?: string })?.name === 'offline')
  const handler = (
    plugin as {
      generateBundle: { handler: (this: unknown, options: unknown, bundle: unknown) => void }
    }
  ).generateBundle.handler
  const bundle = Object.fromEntries(Object.entries(files).map(([name, source]) => [name, { source }]))
  let written = ''
  handler.call(
    { emitFile: (file: { fileName: string; source: string }) => void (written = file.source) },
    {},
    bundle,
  )
  return written
}

/** The server: what is deployed now, and whether the network is there. */
function server(files: Files) {
  const state = {
    files,
    online: true,
    asked: [] as { url: string; cache?: string }[],
    fetch: async (input: string | Request): Promise<Response> => {
      const url = typeof input === 'string' ? input : input.url
      state.asked.push({ url, cache: typeof input === 'string' ? undefined : input.cache })
      if (!state.online) throw new TypeError('Failed to fetch')
      const path = url.split(/[?#]/)[0].slice(SCOPE.length)
      const body = state.files[path]
      return body === undefined ? new Response('not found', { status: 404 }) : new Response(body)
    },
  }
  return state
}
type Server = ReturnType<typeof server>

const urlOf = (key: string | { url: string }) => (typeof key === 'string' ? key : key.url)

/** The caches of one browser, which outlive a worker. */
function cacheStorage(net: Server) {
  const all = new Map<string, Map<string, Response>>()
  const open = async (name: string) => {
    const kept = all.get(name) ?? new Map<string, Response>()
    all.set(name, kept)
    // As in the browser: nothing is kept when one of the files cannot be had
    const addAll = async (requests: (string | Request)[]) => {
      const got = await Promise.all(requests.map(async (r) => [urlOf(r), await net.fetch(r)] as const))
      if (got.some(([, response]) => !response.ok)) throw new TypeError('Request failed')
      for (const [url, response] of got) kept.set(url, response)
    }
    return {
      match: async (key: string | Request) => kept.get(urlOf(key))?.clone(),
      keys: async () => [...kept.keys()].map((url) => ({ url })),
      put: async (key: string | Request, response: Response) => void kept.set(urlOf(key), response),
      add: (request: string | Request) => addAll([request]),
      addAll,
    }
  }
  return {
    all,
    open,
    keys: async () => [...all.keys()],
    delete: async (name: string) => all.delete(name),
  }
}
type Caches = ReturnType<typeof cacheStorage>

function startWorker(source: string, caches: Caches, net: Server) {
  const listeners: Record<string, (event: unknown) => void> = {}
  const asked = { skipWaiting: 0, claim: 0 }
  const self = {
    registration: { scope: SCOPE },
    clients: { claim: async () => void asked.claim++ },
    skipWaiting: async () => void asked.skipWaiting++,
    addEventListener: (type: string, listener: (event: unknown) => void) => void (listeners[type] = listener),
  }
  runInNewContext(source, { self, caches, fetch: net.fetch, URL, Request, Response, Promise })

  /** Sends an event and waits for what the worker asked to be waited for. */
  const send = async (type: string, more: object = {}) => {
    let waited: Promise<unknown> | undefined
    listeners[type]?.({ ...more, waitUntil: (p: Promise<unknown>) => void (waited = p) })
    await waited
  }
  /** The worker's answer, or undefined when it leaves the request to the browser. */
  const ask = async (url: string, mode: string, method = 'GET'): Promise<string | undefined> => {
    let answer: Promise<Response> | undefined
    listeners.fetch({
      request: { url, mode, method },
      respondWith: (p: Promise<Response>) => void (answer = p),
    })
    return answer && (await answer).text()
  }
  // The browser asks for an asset with its own request object; here its address stands for it
  const get = async (path: string) => {
    let answer: Promise<Response> | undefined
    const request = new Request(at(path))
    listeners.fetch({ request, respondWith: (p: Promise<Response>) => void (answer = p) })
    return answer && (await answer).text()
  }
  return {
    asked,
    install: () => send('install'),
    activate: () => send('activate'),
    message: (data: unknown) => send('message', { data }),
    open: (path: string) => ask(at(path), 'navigate'),
    get,
    ask,
  }
}

/** A browser that has the worker of release `v` installed and in charge. */
async function installed(v = 'v1') {
  const net = server(release(v))
  const caches = cacheStorage(net)
  const worker = startWorker(workerOf(net.files), caches, net)
  await worker.install()
  await worker.activate()
  return { net, caches, worker }
}
const keptPaths = (caches: Caches) =>
  [...caches.all.values()].flatMap((c) => [...c.keys()].map((url) => url.slice(SCOPE.length))).sort()

test('the build fills in the worker, and every build that differs has its own cache', async () => {
  const nameOf = async (files: Files) => {
    const net = server(files)
    const caches = cacheStorage(net)
    const source = workerOf(files)
    assert.doesNotMatch(source, /__(VERSION|PAGES|HOME|ASSETS)__/)
    await startWorker(source, caches, net).install()
    return (await caches.keys()).join()
  }
  const first = await nameOf(release('v1'))
  assert.equal(await nameOf(release('v1')), first, 'the same build keeps its version')
  const changedPage = { ...release('v1'), 'heat-transfer/index.html': 'another page' }
  assert.notEqual(await nameOf(changedPage), first, 'a changed page')
  const changedAsset = release('v1')
  changedAsset['assets/lab-zz.js'] = changedAsset['assets/lab-v1.js']
  delete changedAsset['assets/lab-v1.js']
  assert.notEqual(await nameOf(changedAsset), first, 'a changed script')
})

test('installing keeps every page and the home files of this build, from the server', async () => {
  const { net, caches } = await installed()
  assert.deepEqual(keptPaths(caches), [
    'assets/home-v1.css',
    'assets/home-v1.js',
    'heat-transfer/index.html',
    'index.html',
    'thermodynamics/index.html',
  ])
  // An old page from the browser's HTTP cache must not get into the cache of a new build
  assert.deepEqual(
    net.asked.map((a) => a.cache),
    ['reload', 'reload', 'reload', 'reload', 'reload'],
  )
})

test('a build that cannot be had whole is not installed', async () => {
  const net = server(release('v1'))
  const source = workerOf(net.files)
  delete net.files['thermodynamics/index.html']
  await assert.rejects(startWorker(source, cacheStorage(net), net).install())
})

test('a visited lesson reloads with its lab when the network is off', async () => {
  const { net, worker } = await installed()
  await worker.open('heat-transfer/')
  await worker.get('assets/course-v1.js')
  await worker.get('assets/lab-v1.js')
  net.online = false
  assert.match((await worker.open('heat-transfer/')) ?? '', /page v1/)
  assert.equal(await worker.get('assets/course-v1.js'), 'course script v1')
  assert.equal(await worker.get('assets/lab-v1.js'), 'lab script v1')
})

test('offline, a page is found by its folder, with a query and with the lesson in its address', async () => {
  const { net, worker } = await installed()
  net.online = false
  for (const path of [
    '',
    'index.html',
    'heat-transfer/',
    'heat-transfer/index.html',
    'heat-transfer/#/07',
    'heat-transfer/?from=home#/07/lab',
  ])
    assert.ok(await worker.open(path), path || '(the home page)')
  assert.equal(await worker.get('assets/home-v1.js'), 'home script v1')
})

test('what a page loaded before the worker was in charge is kept for offline use', async () => {
  const { net, worker } = await installed()
  await worker.message({
    type: 'keep',
    // One of them is gone from the server: the others are still kept
    urls: [at('assets/gone.js'), at('assets/course-v1.js'), at('assets/lab-v1.js')],
  })
  net.online = false
  assert.equal(await worker.get('assets/course-v1.js'), 'course script v1')
  assert.equal(await worker.get('assets/lab-v1.js'), 'lab script v1')
})

test('a page is never added to the cache after installing', async () => {
  const { net, caches, worker } = await installed()
  const [name] = await caches.keys()
  const kept = caches.all.get(name)!
  // The browser dropped one page; meanwhile a newer build is on the server
  kept.delete(at('heat-transfer/index.html'))
  net.files = { ...release('v1'), 'heat-transfer/index.html': 'page v2', 'new.html': 'new' }
  await worker.open('heat-transfer/')
  await worker.message({
    type: 'keep',
    urls: [at('heat-transfer/index.html'), at('new.html'), 'https://elsewhere.test/assets/x.js'],
  })
  assert.equal(kept.has(at('heat-transfer/index.html')), false)
  assert.equal(kept.has(at('new.html')), false)
  assert.equal(kept.has('https://elsewhere.test/assets/x.js'), false)
})

test('an error answer is not kept as a script', async () => {
  const { net, worker } = await installed()
  delete net.files['assets/lab-v1.js']
  await worker.get('assets/lab-v1.js')
  net.files['assets/lab-v1.js'] = 'lab script v1'
  assert.equal(await worker.get('assets/lab-v1.js'), 'lab script v1')
})

test('requests that are not for the pages or files of the app are left to the browser', async () => {
  const { worker } = await installed()
  assert.equal(await worker.ask(at('assets/home-v1.js'), 'cors', 'POST'), undefined)
  assert.equal(await worker.ask('https://elsewhere.test/assets/x.js', 'cors'), undefined)
  assert.equal(await worker.ask(at('api/data.json'), 'cors'), undefined)
  assert.equal(await worker.ask(at('not-a-page.html'), 'navigate'), undefined)
})

test('a new version is not forced: the old pages and scripts go on until it is accepted', async () => {
  const { net, caches, worker: old } = await installed('v1')
  await old.get('assets/course-v1.js')
  const oldNames = await caches.keys()

  // A new build replaces the old one on the server
  net.files = release('v2')
  const next = startWorker(workerOf(net.files), caches, net)
  await next.install()
  assert.equal(next.asked.skipWaiting, 0, 'it waits')
  await next.message({ type: 'something else' })
  await next.message(null)
  assert.equal(next.asked.skipWaiting, 0)
  // Old page with old scripts, not the new page that the server now has
  assert.match((await old.open('heat-transfer/')) ?? '', /course-v1\.js.*page v1/)
  assert.equal(await old.get('assets/course-v1.js'), 'course script v1')

  await next.message({ type: 'update' })
  assert.equal(next.asked.skipWaiting, 1, 'the student accepted')
  await next.activate()
  assert.equal(next.asked.claim, 1)
  assert.equal((await caches.keys()).length, 1)
  assert.notDeepEqual(await caches.keys(), oldNames)
  net.online = false
  assert.match((await next.open('heat-transfer/')) ?? '', /course-v2\.js.*page v2/)
  assert.deepEqual(
    keptPaths(caches).filter((path) => path.includes('v1')),
    [],
  )
})

test('a new version keeps the files of visited lessons that it still uses', async () => {
  const { net, caches, worker: old } = await installed('v1')
  await old.get('assets/lab-v1.js')
  await old.get('assets/course-v1.js')

  // The new build changes everything but the lab
  net.files = { ...release('v2'), 'assets/lab-v1.js': 'lab script v1' }
  delete net.files['assets/lab-v2.js']
  const next = startWorker(workerOf(net.files), caches, net)
  await next.install()
  await next.message({ type: 'update' })
  await next.activate()

  net.online = false
  assert.equal(await next.get('assets/lab-v1.js'), 'lab script v1')
  assert.equal((await caches.keys()).length, 1)
  assert.equal(keptPaths(caches).includes('assets/course-v1.js'), false)
})

test('a new version removes only the caches of this app', async () => {
  const net = server(release('v1'))
  const caches = cacheStorage(net)
  await caches.open('another-app')
  await caches.open('rlab-old')
  const worker = startWorker(workerOf(net.files), caches, net)
  await worker.install()
  await worker.activate()
  const names = await caches.keys()
  assert.ok(names.includes('another-app'))
  assert.ok(!names.includes('rlab-old'))
  assert.equal(names.length, 2)
})
