// Spec 10, requirements 1 and 3: how much script a page needs, and that only 3D labs ask for three.js
import assert from 'node:assert/strict'
import { before, test } from 'node:test'
import { gzipSync } from 'node:zlib'
import { build } from 'vite'
import { at, courses, list, read } from '../support/courses.ts'

const HOME_LIMIT = 150 * 1024
const LESSON_LIMIT = 250 * 1024

interface Chunk {
  type: 'chunk'
  fileName: string
  code: string
  imports: string[]
  moduleIds: string[]
}
interface Asset {
  type: 'asset'
  fileName: string
  source: string | Uint8Array
}

let output: (Chunk | Asset)[] = []
before(async () => {
  // Built in memory: nothing on disk changes
  const result = await build({
    root: at('.'),
    configFile: at('vite.config.mjs'),
    logLevel: 'silent',
    build: { write: false },
  })
  output = (result as unknown as { output: (Chunk | Asset)[] }).output
})

const chunks = () => output.filter((o): o is Chunk => o.type === 'chunk')
const slashes = (id: string) => id.replaceAll('\\', '/')

/** The chunks and all that they import before they can run. */
function closure(names: string[]): Chunk[] {
  const seen = new Map<string, Chunk>()
  const add = (name: string) => {
    if (seen.has(name)) return
    const chunk = chunks().find((c) => c.fileName === name)
    assert.ok(chunk, `no chunk ${name}`)
    seen.set(name, chunk)
    chunk.imports.forEach(add)
  }
  names.forEach(add)
  return [...seen.values()]
}
const size = (list: Chunk[]) => list.reduce((sum, c) => sum + gzipSync(c.code).length, 0)

/** The script a page asks for before anything it loads later. */
function pageScript(page: string): Chunk[] {
  const html = output.find((o): o is Asset => o.type === 'asset' && o.fileName === page)
  assert.ok(html, `no page ${page}`)
  const names = [...String(html.source).matchAll(/(?:src|href)="(?:\.\.?\/)+([^"]+\.js)"/g)].map((m) => m[1])
  assert.ok(names.length, `${page}: no script`)
  return closure(names)
}

const hasThree = (list: Chunk[]) =>
  list.some((c) => c.moduleIds.some((id) => /node_modules\/(three|@react-three)\//.test(slashes(id))))

test('the home page needs at most 150 kB of compressed script', () => {
  const bytes = size(pageScript('index.html'))
  assert.ok(bytes <= HOME_LIMIT, `${Math.round(bytes / 1024)} kB`)
})

test('a lesson needs at most 250 kB of compressed script before its lab', () => {
  const tooBig = courses.flatMap((course) => {
    const texts = chunks().filter((c) =>
      c.moduleIds.some((id) => slashes(id).includes(`/${course}/src/content/`)),
    )
    assert.ok(texts.length, `${course}: lesson texts are not in chunks of their own`)
    // The largest two texts stand for the two parts of the longest lesson
    const longest = texts.map((c) => gzipSync(c.code).length).sort((a, b) => b - a)
    const bytes = size(pageScript(`${course}/index.html`)) + longest[0] + (longest[1] ?? 0)
    return bytes <= LESSON_LIMIT ? [] : [`${course}: ${Math.round(bytes / 1024)} kB`]
  })
  assert.deepEqual(tooBig, [])
})

test('no page asks for three.js before a 3D lab', () => {
  assert.deepEqual(
    ['index.html', ...courses.map((c) => `${c}/index.html`)].filter((page) => hasThree(pageScript(page))),
    [],
  )
})

test('a lab without a 3D view does not need three.js', () => {
  const uses3d = (code: string) =>
    /<(Lab|LabSplit)[\s/>]|from '(three|@react-three|@shared\/three\/(parts|Scene))/.test(code)
  const wrong: string[] = []
  let checked = 0
  for (const course of courses)
    for (const file of list(`${course}/src/labs`).filter((f) => f.endsWith('.tsx'))) {
      const path = `${course}/src/labs/${file}`
      if (uses3d(read(path))) continue
      const chunk = chunks().find((c) => c.moduleIds.some((id) => slashes(id).endsWith(path)))
      if (!chunk) continue
      checked++
      if (hasThree(closure([chunk.fileName]))) wrong.push(path)
    }
  assert.ok(checked > 100, `only ${checked} labs checked`)
  assert.deepEqual(wrong, [])
})
