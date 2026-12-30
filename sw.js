// The offline worker. The build writes it to dist/ with the version and the pages of that build filled in.
//
// The pages of one build are kept together in one cache, and every script and style has its content's hash in its
// name, so an old page is never shown beside new scripts. A new version waits until the student accepts it.

const VERSION = '__VERSION__'
const PAGES = __PAGES__
/** The home page's script and style */
const HOME = __HOME__
/** Every script, style and font of this build */
const ASSETS = __ASSETS__
const CACHE = `rlab-${VERSION}`

const inScope = (path) => new URL(path, self.registration.scope).href
/** Script, style and fonts: their names change when their content does. */
const isAsset = (url) => url.startsWith(inScope('assets/'))

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll([...PAGES, ...HOME].map((page) => new Request(inScope(page), { cache: 'reload' })))),
  )
})

/** Takes what this build still uses from the caches of older ones, then removes them. */
async function replaceOld() {
  const names = (await caches.keys()).filter((n) => n.startsWith('rlab-') && n !== CACHE)
  const cache = await caches.open(CACHE)
  const used = new Set(ASSETS.map(inScope))
  for (const name of names) {
    const old = await caches.open(name)
    for (const request of await old.keys()) {
      if (used.has(request.url) && !(await cache.match(request.url)))
        await cache.put(request.url, await old.match(request))
    }
    await caches.delete(name)
  }
}

self.addEventListener('activate', (event) => {
  event.waitUntil(replaceOld().then(() => self.clients.claim()))
})

/** Adds what is not kept yet; a file that cannot be had is left out. */
async function keep(urls) {
  const cache = await caches.open(CACHE)
  await Promise.all(
    urls.filter(isAsset).map(async (url) => {
      if (!(await cache.match(url))) await cache.add(url).catch(() => {})
    }),
  )
}

self.addEventListener('message', (event) => {
  if (event.data?.type === 'update') self.skipWaiting()
  // What a page loaded before this worker was in charge of it
  if (event.data?.type === 'keep' && Array.isArray(event.data.urls)) event.waitUntil(keep(event.data.urls))
})

async function fromCache(request, key) {
  const cache = await caches.open(CACHE)
  const kept = await cache.match(key, { ignoreVary: true })
  if (kept) return kept
  const response = await fetch(request)
  if (response.ok && isAsset(key)) await cache.put(key, response.clone()).catch(() => {})
  return response
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  url.hash = ''
  url.search = ''
  if (request.mode === 'navigate') {
    if (url.pathname.endsWith('/')) url.pathname += 'index.html'
    if (PAGES.some((page) => inScope(page) === url.href)) event.respondWith(fromCache(request, url.href))
  } else if (isAsset(url.href)) event.respondWith(fromCache(request, url.href))
})
