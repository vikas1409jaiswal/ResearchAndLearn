// One app for every course: home page at /, each course at /<slug>/
import react from '@vitejs/plugin-react'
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

const pages = ['index.html', ...courses.map((c) => `${c}/index.html`)]

export default defineConfig({
  base: './',
  appType: 'mpa',
  plugins: [react(), catalogue, site],
  resolve: { alias: { '@shared': at('./shared/src') } },
  optimizeDeps: { entries: pages },
  build: { rolldownOptions: { input: pages.map((p) => at(`./${p}`)) }, chunkSizeWarningLimit: 1500 },
})
