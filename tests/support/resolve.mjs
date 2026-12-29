// Lets Node load the source files as Vite does: `@shared/x` and imports without a file ending.
// usage: node --import ./tests/support/resolve.mjs …
import { register } from 'node:module'
import { isMainThread } from 'node:worker_threads'

const shared = new URL('../../shared/src/', import.meta.url)

/** Called by Node for each import, in a thread of its own. */
export async function resolve(name, context, next) {
  const path = name.startsWith('@shared/') ? new URL(name.slice('@shared/'.length), shared).href : name
  const isSource = path !== name || /^\.\.?\//.test(name)
  if (!isSource || /\.\w+$/.test(path)) return next(path, context)
  return next(`${path}.ts`, context)
}

if (isMainThread) register(import.meta.url)
