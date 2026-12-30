// A source file imported as `file.ts?production` is loaded as the production build sees it: Vite replaces
// `import.meta.env.PROD`, which Node does not have.
// usage: register(new URL('../support/production.mjs', import.meta.url))
export async function load(url, context, next) {
  const result = await next(url, context)
  if (!url.endsWith('?production')) return result
  const source = typeof result.source === 'string' ? result.source : new TextDecoder().decode(result.source)
  return { ...result, source: source.replaceAll('import.meta.env.PROD', 'true') }
}
