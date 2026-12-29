// One app for every course: home page at /, each course at /<slug>/
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import catalogueTools from './tools/catalogue.cjs'

const { countLessons, escapeHtml, liveSlugs, readCatalogue } = catalogueTools

const at = (p) => fileURLToPath(new URL(p, import.meta.url))
const readText = (p) => fs.readFileSync(at(p), 'utf8')
const courses = liveSlugs(readCatalogue())

/** What the home page shows: the study order of each branch and every course. */
function homeData() {
  const { orders, courses } = readCatalogue()
  const cards = Object.entries(courses).map(([slug, { title, subtitle, home, status }]) => {
    const live = status === 'live'
    return {
      slug,
      title,
      subtitle,
      home,
      live,
      lessons: live ? countLessons(readText(`./${slug}/src/lessons.ts`)) : 0,
    }
  })
  return { orders, courses: cards }
}

// Fills the catalogue into the home page, and its title into the page of a course
const catalogue = {
  name: 'catalogue',
  transformIndexHtml(html, { path }) {
    const slug = path.split('/').at(-2)
    if (slug) return html.replaceAll('{{title}}', () => escapeHtml(readCatalogue().courses[slug].title))
    // `<` is escaped so that no text can end the script
    return html.replace('/*CATALOGUE*/ null', () => JSON.stringify(homeData()).replaceAll('<', '\\u003c'))
  },
}

const pages = ['index.html', ...courses.map((c) => `${c}/index.html`)]

export default defineConfig({
  base: './',
  appType: 'mpa',
  plugins: [react(), catalogue],
  resolve: { alias: { '@shared': at('./shared/src') } },
  optimizeDeps: { entries: pages },
  build: { rolldownOptions: { input: pages.map((p) => at(`./${p}`)) }, chunkSizeWarningLimit: 1500 },
})
