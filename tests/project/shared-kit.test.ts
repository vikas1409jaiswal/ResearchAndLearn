// Spec 02: helpers live once, in shared/, and every slider explains its symbol
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import { test } from 'node:test'
import { parseSync } from 'vite'
import { gloss } from '../../robotics-lab/src/lib/glossary.ts'
import { at, courses, list, read } from '../support/courses.ts'
import { inTempRepo, runNode } from '../support/run.ts'

/** Path and text of every TypeScript file of the courses and of shared/, with LF line endings. */
const sources = [...courses, 'shared'].flatMap((folder) =>
  readdirSync(at(`${folder}/src`), { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => {
      const path = `${folder}/src/${file.replaceAll('\\', '/')}`
      return { folder, path, code: read(path).replaceAll('\r\n', '\n') }
    }),
)
const libFiles = sources.filter(({ path }) => /^[^/]+\/src\/lib\//.test(path))

// Copied code

test('no two files under */src/lib/ have the same content', () => {
  assert.ok(libFiles.length, 'no lib files found')
  const first = new Map<string, string>()
  const copies = libFiles.flatMap(({ path, code }) => {
    const same = first.get(code)
    if (!same) first.set(code, path)
    return same ? [`${path} = ${same}`] : []
  })
  assert.deepEqual(copies, [])
})

const complexHelpers = 'cadd|csub|cmul|cdiv|cpar|cpolar|cabs|carg'
// A lib also keeps no helper under the names of the deleted files
const libHelpers = `${complexHelpers}|Cx|useVals|useRaf|fmt|lin|plots|Sl|div|par|polar|arg`

/** Where code defines one of `names` or the type Cx. Imports, re-exports and uses do not count. */
function definitions(code: string, names: string): string[] {
  const patterns = [
    String.raw`\b(?:function|const|let|var|interface)\s+(?:${names})\b`,
    String.raw`\binterface\s+Cx\b`,
    String.raw`\btype\s+(?:${names}|Cx)\s*[=<]`,
    String.raw`,\s*(?:${names})\s*=(?![=>])`, // a later name in `const a = 1, b = 2`
  ]
  return [...code.matchAll(new RegExp(patterns.join('|'), 'g'))].map((m) => m[0])
}

test('the search for copied helpers reports definitions', () => {
  const defined = [
    'type Cx = [number, number]',
    'export type Cx = [number, number]',
    'interface Cx { re: number; im: number }',
    'const cmul = (a: Cx, b: Cx): Cx => [0, 0]',
    'export function cdiv(a: Cx, b: Cx) {}',
    'const a = 1,\n  cabs = (z: Cx) => Math.hypot(...z)',
  ]
  for (const names of [complexHelpers, libHelpers])
    assert.deepEqual(
      defined.filter((code) => definitions(code, names).length !== 1),
      [],
    )
  assert.equal(definitions('export const fmt = (v: number) => v.toFixed(2)', libHelpers).length, 1)
})

test('the search for copied helpers skips imports, re-exports and uses', () => {
  const used = [
    "import { cabs, carg, cdiv, peval, pmul, type Cx } from '@shared/numeric'",
    "import { type Cx, cabs, cadd } from '@shared/numeric'",
    "import type { Cx } from '@shared/numeric'",
    "export { cabs, type Cx } from '@shared/numeric'",
    'export type { Cx }',
    'const s: Cx = [0, w],\n  q = cdiv(a, cadd(b, s))',
  ]
  for (const names of [complexHelpers, libHelpers])
    assert.deepEqual(
      used.flatMap((code) => definitions(code, names)),
      [],
    )
})

test('no course lib has its own copy of a shared helper', () => {
  const copies = libFiles.flatMap(({ path, code }) =>
    definitions(code, libHelpers).map((found) => `${path}: ${found}`),
  )
  assert.deepEqual(copies, [])
})

test('no course defines its own complex numbers', () => {
  const copies = sources
    .filter(({ folder }) => folder !== 'shared')
    .flatMap(({ path, code }) => definitions(code, complexHelpers).map((found) => `${path}: ${found}`))
  assert.deepEqual(copies, [])
})

test('every course, robotics too, runs in the shared shell', () => {
  for (const course of courses)
    assert.match(read(`${course}/src/main.tsx`), /import \{ CourseApp \} from '@shared\/CourseApp'/, course)
  assert.ok(!existsSync(at('robotics-lab/src/App.tsx')), 'robotics-lab still has its own shell')
  for (const name of ['Lesson', 'Sidebar', 'Shell'])
    assert.match(read(`shared/src/components/${name}.tsx`), new RegExp(`^export function ${name}\\(`, 'm'))
})

// Sliders

type Node = { type: string; [key: string]: unknown }

/** Opening tags of all JSX elements in a syntax tree. */
function jsxTags(value: unknown, found: Node[] = []): Node[] {
  if (!value || typeof value !== 'object') return found
  if ((value as Node).type === 'JSXOpeningElement') found.push(value as Node)
  for (const child of Object.values(value)) jsxTags(child, found)
  return found
}

/** Stands for a part of a text that is known only at run time. */
const HOLE = '\0'

/** The texts a JSX attribute can have; none when it is not written as text. */
function texts(node?: unknown): string[] {
  const n = node as Node | null | undefined
  switch (n?.type) {
    case 'Literal':
      return typeof n.value === 'string' ? [n.value] : []
    case 'JSXExpressionContainer':
      return texts(n.expression)
    case 'ConditionalExpression': {
      const branches = [texts(n.consequent), texts(n.alternate)]
      return branches.every((b) => b.length) ? branches.flat() : []
    }
    case 'TemplateLiteral':
      return [(n.quasis as { value: { cooked: string } }[]).map((q) => q.value.cooked).join(HOLE)]
    default:
      return []
  }
}

const plain = (text: string): string => text.trim().toLowerCase()

function textProblems(names: string[], defs: string[]): string[] {
  if (!names.length || !names.every(plain)) return ['no name']
  if (!defs.length || !defs.every(plain)) return ['no definition']
  return names.some((name) => defs.some((def) => plain(name) === plain(def))) ? ['definition = name'] : []
}

/** Number of sliders in a file, and what is wrong with their names and definitions. */
function checkSliders(path: string, code: string): { count: number; problems: string[] } {
  if (!/<Sl(ider)?\b/.test(code)) return { count: 0, problems: [] }
  const { program, errors } = parseSync(path, code, { preserveParens: false })
  assert.equal(errors.length, 0, `${path} cannot be parsed`)
  const tagName = (tag: Node) => (tag.name as Node).name
  const sliders = jsxTags(program).filter((tag) => tagName(tag) === 'Sl' || tagName(tag) === 'Slider')
  const problems = sliders.flatMap((slider) => {
    const props = new Map(
      (slider.attributes as Node[])
        .filter((a) => a.type === 'JSXAttribute')
        .map((a) => [(a.name as Node).name, a.value]),
    )
    const fromGlossary =
      path.startsWith('robotics-lab/') &&
      tagName(slider) === 'Slider' &&
      !props.has('name') &&
      !props.has('def')
    const found = fromGlossary
      ? texts(props.get('label'))
          .filter((label) => !label.includes(HOLE))
          .flatMap((label) => {
            const entry = gloss(label)
            return entry ? textProblems([entry.name], [entry.def]) : ['not in the glossary']
          })
      : textProblems(texts(props.get('name')), texts(props.get('def')))
    const line = code.slice(0, slider.start as number).split('\n').length
    return found.map((problem) => `${path}:${line}: ${problem}`)
  })
  return { count: sliders.length, problems }
}

const sliderCases: [name: string, jsx: string, problem?: string, course?: string][] = [
  ['a real definition', '<Sl label="R" name="resistance" def="Opposes the current." />'],
  ['a missing definition', '<Sl label="R" name="resistance" />', 'no definition'],
  ['an empty definition', '<Slider label="R" name="resistance" def="" />', 'no definition'],
  ['a blank definition', "<Slider label='R' name='resistance' def={' '} />", 'no definition'],
  ['a definition without a value', '<Slider label="R" name="resistance" def />', 'no definition'],
  ['a definition equal to the name', '<Sl label="R" name="mass" def="mass" />', 'definition = name'],
  ['equal but for case and space', '<Slider label="R" name="mass" def=" Mass " />', 'definition = name'],
  ['equal in one branch', '<Sl name="mass" def={a ? "Inertia." : ("mass")} />', 'definition = name'],
  ['equal templates', '<Sl name={`joint ${i}`} def={`Joint ${i}`} />', 'definition = name'],
  ['a missing name', '<Slider label="R" def="Opposes the current." />', 'no name'],
  ['neither, outside robotics', '<Slider label="q_x" />', 'no name'],
  ['robotics: symbol in the glossary', '<Slider label="q_x" />', undefined, 'robotics-lab'],
  ['robotics: unknown symbol', '<Slider label="unknown" />', 'not in the glossary', 'robotics-lab'],
  ['robotics: label built at run time', '<Slider label={`x_${i}`} />', undefined, 'robotics-lab'],
  ['robotics: name only', '<Slider label="q_x" name="shift" />', 'no definition', 'robotics-lab'],
  ['robotics: Sl has no glossary', '<Sl label="q_x" />', 'no name', 'robotics-lab'],
]

for (const [name, jsx, problem, course = 'course'] of sliderCases) {
  test(`slider check: ${name}`, () => {
    const path = `${course}/src/labs/A.tsx`
    assert.deepEqual(checkSliders(path, `export const A = () => (\n  ${jsx}\n)\n`), {
      count: 1,
      problems: problem ? [`${path}:2: ${problem}`] : [],
    })
  })
}

test('every slider has a name and a definition that says more than the name', () => {
  const checked = sources
    .filter(({ folder, path }) => folder !== 'shared' && path.endsWith('.tsx'))
    .map(({ folder, path, code }) => ({ folder, ...checkSliders(path, code) }))
  assert.deepEqual(
    checked.flatMap(({ problems }) => problems),
    [],
  )
  // About 1200 when this was written: a check that finds no sliders must not pass
  const total = checked.reduce((sum, { count }) => sum + count, 0)
  assert.ok(total > 1000, `only ${total} sliders found`)
  const without = courses.filter((c) => !checked.some(({ folder, count }) => folder === c && count))
  assert.deepEqual(without, [])
})

// Per-course Vite files

test('courses have no Vite config and no scripts that need one', () => {
  for (const course of courses) {
    assert.deepEqual(
      list(course).filter((file) => file.startsWith('vite.config.')),
      [],
      course,
    )
    const scripts = Object.keys(JSON.parse(read(`${course}/package.json`)).scripts ?? {})
    assert.deepEqual(
      scripts.filter((name) => ['dev', 'build', 'check', 'preview'].includes(name)),
      [],
      course,
    )
  }
  assert.ok(!existsSync(at('robotics-lab/tsconfig.node.json')))
})

test('a new course gets no Vite config and no scripts', () => {
  inTempRepo((root) => {
    const made = runNode(root, join(root, 'tools/new-course.cjs'), 'test-course', 'Test Course')
    assert.equal(made.status, 0, made.output)
    const files = readdirSync(join(root, 'test-course'))
    assert.ok(files.includes('package.json'))
    assert.deepEqual(
      files.filter((file) => file.startsWith('vite.config.')),
      [],
    )
    const pkg = JSON.parse(readFileSync(join(root, 'test-course/package.json'), 'utf8'))
    assert.equal(pkg.scripts, undefined)
  })
})

// Imports

/** First folder, seen from the root, of what a file imports. */
function importedFolder(path: string, target: string): string {
  const full = target.startsWith('.') ? posix.join(posix.dirname(path), target) : target.replace(/^\//, '')
  return full.split('/')[0]
}

test('the search for imports sees another course by path and by package name', () => {
  const lab = 'fluid-mechanics/src/labs/L01.tsx'
  assert.equal(importedFolder(lab, '../../../robotics-lab/src/lib/math'), 'robotics-lab')
  assert.equal(importedFolder(lab, 'robotics-lab/src/lib/math'), 'robotics-lab')
  assert.equal(importedFolder(lab, '../lib/math'), 'fluid-mechanics')
})

test('no course imports another course, and shared/ imports no course', () => {
  const imports = sources.flatMap(({ folder, path, code }) =>
    [...code.matchAll(/\b(?:from|import\s*\(?|glob\()\s*['"]([^'"\n]+)['"]/g)].map((m) => ({
      folder,
      path,
      target: m[1],
    })),
  )
  assert.ok(imports.length > sources.length, `only ${imports.length} imports found`)
  const wrong = imports.filter(({ folder, path, target }) => {
    const other = importedFolder(path, target)
    return other !== folder && courses.includes(other)
  })
  assert.deepEqual(
    wrong.map(({ path, target }) => `${path} -> ${target}`),
    [],
  )
})

// Saved progress

test('saved progress keeps its keys', () => {
  assert.ok(read('shared/src/quiz.tsx').includes('`rlab.${course}.progress.v1`'))
  assert.ok(read('robotics-lab/src/lib/progress.ts').includes("'rlab.progress.v1'"))
  // The key holds the course name, so the quiz and the progress panel must both pass the folder's name
  for (const course of courses.filter((c) => c !== 'robotics-lab')) {
    const code = sources.filter(({ folder }) => folder === course).map((source) => source.code)
    for (const tag of ['Quiz', 'ProgressPanel']) {
      const names = [...code.join('\n').matchAll(new RegExp(`<${tag}\\s+course="([^"]*)"`, 'g'))]
      assert.deepEqual([...new Set(names.map((m) => m[1]))], [course], `${tag} in ${course}`)
    }
  }
})
