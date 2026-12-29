// Specs 01 and 03: `npm run new` makes a course from the catalogue, or adds one to it, that passes the checks
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import contentLib from '../../tools/content-lib.cjs'
import { catalogue, liveSlugs, parseCatalogue } from '../support/catalogue.ts'
import { inTempRepo, oxlint, prettier, runNode } from '../support/run.ts'

const newCourse = (root: string, ...args: string[]) =>
  runNode(root, join(root, 'tools/new-course.cjs'), ...args)
const readIn = (root: string, file: string) => readFileSync(join(root, file), 'utf8')
const workspacesIn = (root: string): string[] => JSON.parse(readIn(root, 'package.json')).workspaces

/** The files of a new course take the title from the catalogue, and both tables and the workspaces name it. */
function checkCourse(root: string, slug: string, title: string) {
  assert.match(readIn(root, `${slug}/src/lessons.ts`), new RegExp(`^ {2}slug: '${slug}',$`, 'm'))
  assert.match(readIn(root, `${slug}/index.html`), /<title>\{\{title\}\}<\/title>/)
  assert.match(readIn(root, `${slug}/src/content/home.0.html`), /<h1 class="title">\{\{title\}\}<\/h1>/)
  assert.ok(readIn(root, `${slug}/src/content/home.0.html`).includes('{{roadmap}}'), `${slug}: road map`)
  assert.equal(workspacesIn(root).filter((name) => name === slug).length, 1, `${slug}: workspaces`)
  const cell = title.replaceAll('|', '&#124;')
  assert.ok(readIn(root, 'README.md').includes(`\n| \`${slug}/\` | ${cell} |`), `${slug}: README.md`)
  assert.ok(readIn(root, 'COURSES.md').includes(` | ${cell} (\`${slug}/\`) |`), `${slug}: COURSES.md`)
}

function checkLintAndFormat(root: string, slugs: string[]) {
  const lint = runNode(root, oxlint, ...slugs)
  assert.equal(lint.status, 0, lint.output)
  const format = runNode(root, prettier, '--check', ...slugs.map((slug) => `${slug}/**/*.{ts,tsx,mjs,cjs}`))
  assert.equal(format.status, 0, format.output)
}

/** The first course at home in Common and in each branch, live or not: `makePlanned` makes them planned. */
const planned = ['Common', ...Object.keys(catalogue.orders)].map((home) =>
  Object.keys(catalogue.courses).find((slug) => catalogue.courses[slug].home === home)!,
)

/** Make the courses in `planned` planned in a temporary repo, so that the tests outlive the real ones. */
function makePlanned(root: string) {
  const write = (file: string, text: string) => writeFileSync(join(root, file), text)
  const changed = structuredClone(catalogue)
  for (const slug of planned) changed.courses[slug].status = 'planned'
  write('catalogue.json', JSON.stringify(changed))
  const pkg = JSON.parse(readIn(root, 'package.json'))
  pkg.workspaces = pkg.workspaces.filter((name: string) => !planned.includes(name))
  write('package.json', JSON.stringify(pkg))
  const folders = planned.map((slug) => `\`${slug}/\``)
  const isRow = (line: string) => line.startsWith('|') && folders.some((folder) => line.includes(folder))
  for (const file of ['README.md', 'COURSES.md']) {
    const lines = readIn(root, file).split('\n')
    write(file, lines.filter((line) => !isRow(line)).join('\n'))
  }
}

test('new course: a planned course of each branch goes live with the facts of the catalogue', () => {
  inTempRepo((root) => {
    makePlanned(root)
    const expected = parseCatalogue(readIn(root, 'catalogue.json'))
    for (const slug of planned) {
      assert.ok(!workspacesIn(root).includes(slug), `${slug} is not planned`)
      const made = newCourse(root, slug)
      assert.equal(made.status, 0, made.output)
      expected.courses[slug].status = 'live'
      checkCourse(root, slug, catalogue.courses[slug].title)
    }
    // Only the status changes
    assert.deepEqual(parseCatalogue(readIn(root, 'catalogue.json')), expected)
    checkLintAndFormat(root, planned)
  })
})

const added: [slug: string, home: string, ...args: string[]][] = [
  ['title-only', 'Mechanical', 'Test Course'],
  ['long-texts', 'Mechanical', 'T'.repeat(200), 'S'.repeat(200), 'Mechanical'],
  ['quotes', 'Electrical', `Young's "Modulus" & <b>`, `Hooke's "law" & <i>`, 'Electrical'],
  ['bar', 'Electronics', 'A | B', 'One | two', 'Electronics'],
  ['dollar', 'Computer Science', 'Cost in $& and $1', 'Money', 'Computer Science'],
]

test('new course: a new one in each branch joins the end of its order, its text unchanged', () => {
  inTempRepo((root) => {
    const expected = structuredClone(catalogue)
    for (const [slug, home, title, subtitle = '', ...branch] of added) {
      const made = newCourse(root, slug, title, ...(subtitle ? [subtitle] : []), ...branch)
      assert.equal(made.status, 0, made.output)
      expected.courses[slug] = { title, subtitle, home, needs: [], book: '', status: 'live' }
      expected.orders[home].push(slug)
      checkCourse(root, slug, title)
    }
    assert.deepEqual(parseCatalogue(readIn(root, 'catalogue.json')), expected)
    checkLintAndFormat(
      root,
      added.map(([slug]) => slug),
    )
  })
})

test('content-lib: the overview it writes has the automatic road map and no list', () => {
  inTempRepo((root) => {
    const made = newCourse(root, 'test-course', 'Test Course')
    assert.equal(made.status, 0, made.output)
    const { home, flush } = contentLib(join(root, 'test-course'))
    home('Tag', '{{title}}', 'Lede', 'Note', '$$a=b$$')
    flush()
    const html = readIn(root, 'test-course/src/content/home.0.html')
    assert.equal(html.split('{{roadmap}}').length, 2)
    assert.ok(html.includes('$$a=b$$'))
    assert.doesNotMatch(html, /<[ou]l\b/)
  })
})

const wrongCalls: [name: string, ...args: string[]][] = [
  ['no slug'],
  ['a slug that is not a folder name', 'Bad Slug', 'Title'],
  ['a slug with a path', 'a/b', 'Title'],
  ['a title for a planned course', planned[0], 'Title'],
  ['a new slug without a title', 'new-course'],
  ['an empty title', 'new-course', ''],
  ['an unknown branch', 'new-course', 'Title', 'Subtitle', 'Civil'],
  ['Common, which is not a branch', 'new-course', 'Title', 'Subtitle', 'Common'],
  ['a course that is live', liveSlugs(catalogue).find((slug) => !planned.includes(slug))!],
  ['a folder that exists', 'tools', 'Title'],
]

test('new course: a wrong call fails and changes nothing', () => {
  inTempRepo((root) => {
    makePlanned(root)
    const state = () => ({
      files: readdirSync(root, { recursive: true, encoding: 'utf8' }).sort(),
      texts: ['catalogue.json', 'package.json', 'README.md', 'COURSES.md'].map((file) => readIn(root, file)),
    })
    const before = state()
    for (const [name, ...args] of wrongCalls) {
      const { status, output } = newCourse(root, ...args)
      assert.notEqual(status, 0, name)
      assert.ok(output.trim(), `${name}: no message`)
      assert.deepEqual(state(), before, name)
    }
  })
})
