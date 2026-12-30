// The course catalogue (catalogue.json): read it, write it, count lessons, name the courses in the tables.
// usage: npm run catalogue
const fs = require('fs'),
  path = require('path')
const root = path.join(__dirname, '..')
const at = (file) => path.join(root, file)

const readCatalogue = () => JSON.parse(fs.readFileSync(at('catalogue.json'), 'utf8'))
const writeCatalogue = (catalogue) =>
  fs.writeFileSync(at('catalogue.json'), JSON.stringify(catalogue, null, 2) + '\n')
const OTHER_PAGES = ['home', 'progress', 'test', 'revision', 'formulas']
const liveSlugs = ({ courses }) => Object.keys(courses).filter((slug) => courses[slug].status === 'live')

/** Number of lessons in the text of a `lessons.ts`: its pages without the overview, quiz and tool pages. */
function countLessons(source) {
  const pages = [...source.matchAll(/\{\s*id: '([^']+)',\s*title: (['"])(.*?)\2/g)]
  if (!pages.length) throw new Error('no pages found in lessons.ts')
  return pages.filter(
    ([, id, , title]) => !OTHER_PAGES.includes(id) && title.toLowerCase() !== 'concept quiz',
  ).length
}

/** `text` as HTML shows it. */
const escapeHtml = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

// Per file: the text of the generated cell (the second one) and the row of a course that has none yet
const TABLES = {
  'README.md': {
    cell: (slug, { title }) => title,
    row: (slug, { title }) => `| \`${slug}/\` | ${title} | — | — |`,
  },
  'COURSES.md': {
    cell: (slug, { title }) => `${title} (\`${slug}/\`)`,
    row: (slug, { title, book }, n) => `| ${n} | ${title} (\`${slug}/\`) | — | ${book || '—'} |`,
  },
}

/** The text of `README.md` or `COURSES.md` with the course names of the catalogue in its table. */
function updateTable(file, text, catalogue) {
  const { cell, row } = TABLES[file]
  const inTable = (slug) => {
    const course = catalogue.courses[slug]
    return { ...course, title: course.title.replaceAll('|', '&#124;') } // a bar would start a new cell
  }
  const lines = text.split('\n')
  const find = (slug) => lines.findIndex((line) => line.startsWith('|') && line.includes(`\`${slug}/\``))
  const live = liveSlugs(catalogue)
  for (const slug of live) {
    const i = find(slug)
    if (i < 0) continue
    const cells = lines[i].split('|')
    cells[2] = ` ${cell(slug, inTable(slug))} `
    lines[i] = cells.join('|')
  }
  for (const slug of live.filter((s) => find(s) < 0)) {
    const rows = live.map(find).filter((i) => i >= 0)
    if (!rows.length) throw new Error(`${file} has no course table`)
    lines.splice(Math.max(...rows) + 1, 0, row(slug, inTable(slug), rows.length + 1))
  }
  return lines.join('\n')
}

/** Write the course names of the catalogue into both tables. */
function updateTables() {
  const catalogue = readCatalogue()
  for (const file of Object.keys(TABLES)) {
    const text = fs.readFileSync(at(file), 'utf8')
    const next = updateTable(file, text, catalogue)
    if (next !== text) fs.writeFileSync(at(file), next)
    console.log(file, next === text ? 'is up to date' : 'updated')
  }
}

module.exports = {
  readCatalogue,
  writeCatalogue,
  liveSlugs,
  countLessons,
  escapeHtml,
  updateTable,
  updateTables,
}
if (require.main === module) updateTables()
