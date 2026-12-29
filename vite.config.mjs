// One app for every course: home page at /, each course at /<slug>/
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const at = (p) => fileURLToPath(new URL(p, import.meta.url))
const courses = JSON.parse(fs.readFileSync(at('./package.json'), 'utf8')).workspaces.filter(
  (w) => w !== 'shared',
)
const META = {
  'robotics-lab': [
    'Robotics',
    'NPTEL · Robotics (IIT Kharagpur, Prof. D. K. Pratihar) · 3D labs',
    'Mechanical',
  ],
}

function card(slug) {
  const m = fs
    .readFileSync(at(`./${slug}/src/lessons.ts`), 'utf8')
    .match(/title: '([^']+)',\s*\n\s*subtitle: '([^']*)',\s*\n\s*branch: '([^']*)'/)
  const [title, sub, branch] = META[slug] ?? (m ? m.slice(1) : [slug, '', 'Mechanical'])
  return { slug, title, sub, branch, lessons: fs.readdirSync(at(`./${slug}/src/labs`)).length }
}

// fills the course list into the home page
const hub = {
  name: 'hub',
  transformIndexHtml: (html) => html.replace('/*COURSES*/[]', () => JSON.stringify(courses.map(card))),
}

const pages = ['index.html', ...courses.map((c) => `${c}/index.html`)]

export default defineConfig({
  base: './',
  appType: 'mpa',
  plugins: [react(), hub],
  resolve: { alias: { '@shared': at('./shared/src') } },
  optimizeDeps: { entries: pages },
  build: { rolldownOptions: { input: pages.map((p) => at(`./${p}`)) }, chunkSizeWarningLimit: 1500 },
})
