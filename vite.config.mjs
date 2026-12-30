// One app for every course: home page at /, each course at /<slug>/
import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import catalogueTools from './tools/catalogue.cjs'
import { readSite } from './tools/site-index.mts'

const { escapeHtml, liveSlugs, readCatalogue } = catalogueTools

const at = (p) => fileURLToPath(new URL(p, import.meta.url))
const courses = liveSlugs(readCatalogue())

// A theme the student fixed is applied before the page is first drawn (shared/src/theme.ts)
const THEME =
  "try{const t=localStorage.getItem('rlab.theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch{}"

// Puts the title of a course into its page, and the theme script into every page
const catalogue = {
  name: 'catalogue',
  transformIndexHtml(html, { path }) {
    const slug = path.split('/').at(-2)
    const page = slug
      ? html.replaceAll('{{title}}', () => escapeHtml(readCatalogue().courses[slug].title))
      : html
    return { html: page, tags: [{ tag: 'script', children: THEME, injectTo: 'head-prepend' }] }
  },
}

// What the build reads from the courses, as modules: cards of the home page, lesson links and the search index
const MODULES = { 'virtual:home': 'home', 'virtual:links': 'links', 'virtual:search-index': 'entries' }
// The courses are read once for all three modules of a build. Without a build (a test) each load reads afresh.
let kept
const siteData = () => (kept ? (kept.site ??= readSite()) : readSite())
const site = {
  name: 'site',
  buildStart() {
    kept = {}
  },
  resolveId: (id) => (id in MODULES ? `\0${id}` : null),
  load(id) {
    const part = MODULES[id.slice(1)]
    if (!id.startsWith('\0') || !part) return null
    // `<` is escaped so that no text can end a script
    return `export default ${JSON.stringify(siteData()[part]).replaceAll('<', '\\u003c')}`
  },
  // While developing, a changed course is read again
  configureServer(server) {
    server.watcher.on('all', (_, file) => {
      if (!/catalogue\.json$|lessons\.ts$|[\\/]src[\\/](content|labs)[\\/]/.test(file)) return
      kept = {}
      for (const name of Object.keys(MODULES)) {
        const module = server.moduleGraph.getModuleById(`\0${name}`)
        if (module) server.moduleGraph.invalidateModule(module)
      }
      server.ws.send({ type: 'full-reload' })
    })
  },
}

// Writes the offline worker with the pages of this build; its version changes when any file does
const offline = {
  name: 'offline',
  apply: 'build',
  generateBundle: {
    order: 'post',
    handler(_, bundle) {
      const names = Object.keys(bundle).sort()
      const built = names.filter((n) => n.endsWith('.html'))
      const worker = readFileSync(at('./sw.js'), 'utf8')
      const version = createHash('sha256')
        .update(worker)
        .update(names.join())
        .update(built.map((n) => String(bundle[n].source)).join())
        .digest('hex')
        .slice(0, 12)
      // The home page is the way into everything: its files are kept from the start
      const home = [...String(bundle['index.html'].source).matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g)]
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: worker
          .replace('__VERSION__', version)
          .replace('__PAGES__', () => JSON.stringify(built))
          .replace('__HOME__', () => JSON.stringify(home.map((m) => m[1])))
          .replace('__ASSETS__', () => JSON.stringify(names.filter((n) => n.startsWith('assets/')))),
      })
    },
  },
}

const pages = ['index.html', ...courses.map((c) => `${c}/index.html`)]

export default defineConfig({
  base: './',
  appType: 'mpa',
  plugins: [react(), catalogue, site, offline],
  resolve: { alias: { '@shared': at('./shared/src') } },
  optimizeDeps: { entries: pages },
  build: { rolldownOptions: { input: pages.map((p) => at(`./${p}`)) }, chunkSizeWarningLimit: 1500 },
})
