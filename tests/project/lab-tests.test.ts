// Spec 07: labs at the standard use tested equations; TeX line breaks in labs; no outside data in CI commands
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { posix } from 'node:path'
import { test } from 'node:test'
import { parseSync } from 'vite'
import type { Page } from '../../shared/src/course.ts'
import { at, courses, filesIn, list, read } from '../support/courses.ts'
import { groupsIn } from '../support/groups.ts'

// Labs at the standard

/** Functions and other values that a file imports by name, as `<file without ending>#<name>`. Types do not count. */
function importsOf(path: string, code: string): { file: string; key: string }[] {
  const { program, errors } = parseSync(path, code)
  assert.equal(errors.length, 0, `${path} cannot be parsed`)
  return program.body.flatMap((node) => {
    if (node.type !== 'ImportDeclaration' || node.importKind === 'type') return []
    const from = node.source.value.replace(/^@shared\//, '/shared/src/').replace(/\.tsx?$/, '')
    const file = from.startsWith('.') ? posix.join(posix.dirname(path), from) : from.replace(/^\//, '')
    return node.specifiers.flatMap((s) =>
      s.type === 'ImportSpecifier' && s.importKind !== 'type' && s.imported.type === 'Identifier'
        ? [{ file, key: `${file}#${s.imported.name}` }]
        : [],
    )
  })
}

/** Names of the functions that a file exports. */
function functionsOf(path: string, code: string): string[] {
  return parseSync(path, code).program.body.flatMap((node) => {
    const made = node.type === 'ExportNamedDeclaration' ? node.declaration : null
    if (made?.type === 'FunctionDeclaration') return made.id ? [made.id.name] : []
    if (made?.type !== 'VariableDeclaration') return []
    return made.declarations.flatMap(({ id, init }) =>
      id.type === 'Identifier' && /^(Arrow)?FunctionExpression$/.test(init?.type ?? '') ? [id.name] : [],
    )
  })
}

type Source = (path: string) => string | undefined

/** Pages marked `standard: 1` whose lab uses no function of lib/ or shared/src/ that a test imports. */
function untestedLabs(course: string, source: Source, tested: Set<string>): string[] {
  const lessons = source(`${course}/src/lessons.ts`) ?? ''
  const pages = groupsIn(lessons).flatMap((g) => g.pages) as (Page & { standard?: number })[]
  const lines = [...lessons.matchAll(/([\w-]+)'?: lazy\(\(\) => import\('\.\/(labs\/\w+)'\)\)/g)]
  const labs = new Map(lines.map((m) => [m[1], m[2]]))
  const hasEquations = (file: string) =>
    file.startsWith(`${course}/src/lib/`) || /^shared\/src\/(?!(?:draw|vals)$)[^/]+$/.test(file)
  const isFunction = ({ file, key }: { file: string; key: string }) =>
    functionsOf(`${file}.ts`, source(`${file}.ts`) ?? '').some((name) => key === `${file}#${name}`)
  return pages
    .filter(({ standard }) => standard === 1)
    .flatMap(({ id }) => {
      const path = `${course}/src/${labs.get(id)}.tsx`
      const code = source(path)
      if (code === undefined) return [`${course} ${id}: no lab`]
      const good = importsOf(path, code).some(
        (used) => hasEquations(used.file) && tested.has(used.key) && isFunction(used),
      )
      return good ? [] : [`${course} ${id}: no tested function`]
    })
}

const testedIn = (files: { path: string; code: string }[]) =>
  new Set(files.flatMap(({ path, code }) => importsOf(path, code).map(({ key }) => key)))

test('the lab of a page at the standard uses a function that a test imports', () => {
  const tests = readdirSync(at('tests'), { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.test.ts'))
    .map((file) => `tests/${file.replaceAll('\\', '/')}`)
  const tested = testedIn(tests.map((path) => ({ path, code: read(path) })))
  // Guards the search
  for (const key of ['control-systems/src/lib/tf#tfSim', 'shared/src/numeric#routh'])
    assert.ok(tested.has(key), `${key} not found`)
  const source: Source = (path) => (existsSync(at(path)) ? read(path) : undefined)
  assert.deepEqual(
    courses.flatMap((course) => untestedLabs(course, source, tested)),
    [],
  )
})

/** What the rule says about page 01 of a small course, given the first lines of its lab. */
function verdict(lab: string | undefined, mark = ', standard: 1') {
  const files: Record<string, string | undefined> = {
    'c/src/lessons.ts': `export const groups: Group[] = [{ name: 'A', pages: [{ id: '01', title: 'A'${mark} }] }]
export const cfg = {
  labs: {
    '01': lazy(() => import('./labs/L01')),
  },
}`,
    'c/src/labs/L01.tsx': lab,
    'c/src/lib/beam.ts':
      'export interface Beam {}\nexport const G = 9.81\nexport const area = (b: number) => b\nexport function load() {}',
    'c/src/lib/other.ts': 'export function area() {}',
    'shared/src/numeric.ts': 'export function roots() {}',
    'shared/src/draw.ts': 'export function clamp() {}',
    'shared/src/vals.ts': 'export const lin = () => []',
  }
  const code = `import { area, G, type Beam } from '../../c/src/lib/beam.ts'
import { roots } from '../../shared/src/numeric.ts'
import { clamp } from '../../shared/src/draw.ts'
import { lin } from '../../shared/src/vals.ts'`
  return untestedLabs('c', (path) => files[path], testedIn([{ path: 'tests/c/beam.test.ts', code }]))
}

test('the rule accepts a tested function of lib/ or shared/src/, and pages without the mark', () => {
  assert.deepEqual(verdict("import { area } from '../lib/beam'"), [])
  assert.deepEqual(verdict("import { load, type Beam, area as size } from '../lib/beam'"), [])
  assert.deepEqual(verdict("import { roots } from '@shared/numeric'"), [])
  assert.deepEqual(verdict('export const a = 1', ''), [])
})

test('the rule reports a lab without a tested function', () => {
  const wrong: Record<string, string> = {
    'no import': 'export const a = 1',
    'drawing and values only':
      "import { clamp } from '@shared/draw'\nimport { lin } from '@shared/vals'\nimport { Lab2D } from '@shared/components/Lab'",
    'a function without a test': "import { load } from '../lib/beam'",
    'a function of the same name in another file': "import { area } from '../lib/other'",
    'a type': "import type { Beam } from '../lib/beam'",
    'a type next to a function without a test': "import { load, type Beam } from '../lib/beam'",
    'a constant': "import { G } from '../lib/beam'",
    'only a comment': "// import { area } from '../lib/beam'",
  }
  for (const [name, lab] of Object.entries(wrong))
    assert.deepEqual(verdict(lab), ['c 01: no tested function'], name)
  assert.deepEqual(verdict(undefined), ['c 01: no lab'])
})

// TeX in labs. In the source, \\text is a command and \\\\ a line break, so \\\\text prints the word "text".

/** Names of the TeX commands in the source of a lab. */
const commandsIn = (code: string) => [...code.matchAll(/(?<!\\)\\\\([a-zA-Z]{2,})/g)].map((m) => m[1])

/** Commands that lost their backslash to a line break. */
const brokenCommands = (code: string, commands: Set<string>): string[] =>
  [...code.matchAll(/(?<!\\)(?:\\{4})+([a-zA-Z]{2,})/g)].map((m) => m[1]).filter((name) => commands.has(name))

test('the search for broken commands reports them and allows rows of a matrix', () => {
  const commands = new Set(['text', 'quad', 'dfrac', 'hline'])
  const wrong = [
    String.raw`x=1\\\\text{ m}`,
    String.raw`x=1\\\\quad y`,
    String.raw`\\text{a}\\\\dfrac{1}{2}`,
    String.raw`1\\\\\\\\quad`,
  ]
  for (const code of wrong) assert.equal(brokenCommands(code, commands).length, 1, code)
  const fine = [
    String.raw`u\\\\v\\\\1`,
    String.raw`C\\\\CA`,
    String.raw`1\\\\-2`,
    String.raw`x\\quad y=\\text{a}`,
    String.raw`1\\\\\\hline 2`, // a line break, then a command
    String.raw`1\\\\ \\text{a}`,
  ]
  for (const code of fine) assert.deepEqual(brokenCommands(code, commands), [], code)
  assert.deepEqual(commandsIn(String.raw`\\text{a}\\\\CA\\\\\\hline`), ['text'])
})

test('no TeX command in a lab follows four backslashes', () => {
  const files = [...courses, 'shared'].flatMap((folder) => filesIn(folder, /\.tsx$/))
  const commands = new Set(files.flatMap(({ code }) => commandsIn(code)))
  for (const name of ['text', 'quad', 'dfrac']) assert.ok(commands.has(name), `${name} not found`)
  assert.deepEqual(
    files.flatMap(({ path, code }) => brokenCommands(code, commands).map((name) => `${path}: ${name}`)),
    [],
  )
})

// CI

/** The text of each `run:` in a workflow: the rest of its line and the deeper lines below it. */
function commandsOf(yaml: string): string[] {
  const lines = yaml.split(/\r?\n/)
  return lines.flatMap((line, i) => {
    const [, before, first] = line.match(/^(\s*(?:- +)?)run:(.*)$/) ?? []
    if (first === undefined) return []
    const rest = lines.slice(i + 1)
    const end = rest.findIndex((next) => next.trim() && next.search(/\S/) <= before.length)
    return [[first, ...(end < 0 ? rest : rest.slice(0, end))].join('\n')]
  })
}

/** Expressions in a command whose text comes from a pull request or from another job. */
const pastedIn = (yaml: string): string[] =>
  commandsOf(yaml).flatMap((command) =>
    [...command.matchAll(/\$\{\{(?:(?!\}\})[\s\S])*\}\}/g)]
      .map((m) => m[0])
      .filter((expression) => /\bgithub\.(?:event|head_ref)\b|\bmatrix\b/.test(expression)),
  )

test('the search in a workflow reports data in a command and allows it in env', () => {
  const step = (...lines: string[]) => ['    steps:', ...lines, '      - uses: a/b@v4'].join('\n')
  const wrong = [
    step('      - run: echo ${{ github.event.pull_request.title }}'),
    step('      - run: npm test -- ${{matrix.job.courses}}'),
    step('      - run: |', '          echo a', '', '          echo "${{ github.head_ref }}"'),
    step('      - id: a', '        run: >', "          echo ${{ format('{0}', matrix.job) }}"),
  ]
  for (const yaml of wrong) assert.equal(pastedIn(yaml).length, 1, yaml)
  const env = ['        env:', '          TITLE: ${{ github.event.pull_request.title }}']
  const fine = [
    step('      - id: a', ...env, '        run: echo "$TITLE"'),
    step('      - run: |', '          echo "$TITLE"', ...env),
    step('      - run: echo ${{ github.event_name }}'),
    '    name: browser ${{ matrix.job.name }}',
  ]
  for (const yaml of fine) assert.deepEqual(pastedIn(yaml), [], yaml)
})

test('CI places no data from a pull request or a matrix in a command', () => {
  const files = list('.github/workflows').filter((file) => /\.ya?ml$/.test(file))
  assert.ok(files.includes('ci.yml'))
  for (const file of files) {
    const yaml = read(`.github/workflows/${file}`)
    assert.ok(commandsOf(yaml).length, `no command found in ${file}`)
    assert.deepEqual(pastedIn(yaml), [], file)
  }
  assert.ok(commandsOf(read('.github/workflows/ci.yml')).some((c) => c.includes('GITHUB_OUTPUT')))
})
