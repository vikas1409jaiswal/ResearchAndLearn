// Spec 01: format and lint setup. CI lints and format-checks the whole repository in its own steps.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { at, courses, list, read } from '../support/courses.ts'
import { inTempRepo, oxlint, runNode } from '../support/run.ts'

const lines = (path: string): string[] => read(path).split(/\r?\n/)

test('Prettier: 110 columns, no semicolons, single quotes', () => {
  const config = JSON.parse(read('.prettierrc.json'))
  assert.equal(config.printWidth, 110)
  assert.equal(config.semi, false)
  assert.equal(config.singleQuote, true)
  assert.ok(lines('.prettierignore').includes('robotics-docs/'))
})

test('the root config is the only one', () => {
  const extra = [...courses, 'shared'].flatMap((folder) =>
    list(folder)
      .filter((file) => /^(\.prettierrc|prettier\.config|\.oxlintrc|oxlint\.config)/.test(file))
      .map((file) => `${folder}/${file}`),
  )
  assert.deepEqual(extra, [])
})

test('package.json: scripts and development dependencies', () => {
  const pkg = JSON.parse(read('package.json'))
  assert.match(pkg.scripts.lint, /^oxlint\b/)
  assert.doesNotMatch(pkg.scripts.lint, /deny-warnings|max-warnings/)
  // Exactly these file types: lesson text (HTML) must not be reflowed
  assert.match(pkg.scripts['format:check'], /^prettier --check "\*\*\/\*\.\{ts,tsx,mjs,cjs\}"$/)
  for (const tool of ['prettier', 'oxlint']) {
    assert.ok(pkg.devDependencies[tool], `${tool} is not a development dependency`)
    assert.ok(!pkg.dependencies?.[tool], `${tool} is a runtime dependency`)
  }
})

test('robotics-lab no longer has its own Oxlint', () => {
  const pkg = JSON.parse(read('robotics-lab/package.json'))
  assert.equal(pkg.scripts.lint, undefined)
  assert.equal(pkg.dependencies?.oxlint, undefined)
  assert.equal(pkg.devDependencies?.oxlint, undefined)
})

test('CI runs lint and format check next to typecheck, test and build', () => {
  const steps = lines('.github/workflows/ci.yml').map((line) => line.trim().replace(/^- /, ''))
  const commands = ['npm run lint', 'npm run format:check', 'npm run typecheck', 'npm test', 'npm run build']
  for (const command of commands) assert.ok(steps.includes(`run: ${command}`), `CI does not run ${command}`)
})

test('line endings: LF, and CRLF for *.cmd', () => {
  const git = spawnSync('git', ['check-attr', 'eol', '--', 'a.ts', 'b/c.html', 'launch.cmd'], {
    cwd: at(''),
    encoding: 'utf8',
  })
  assert.deepEqual(git.stdout?.trim().split(/\r?\n/), [
    'a.ts: eol: lf',
    'b/c.html: eol: lf',
    'launch.cmd: eol: crlf',
  ])
})

const lintCases = [
  {
    name: 'any is an error',
    file: 'course/a.ts',
    code: 'export const f = (x: any) => x\n',
    rule: 'no-explicit-any',
    fails: true,
  },
  {
    name: 'a conditional hook is an error',
    file: 'course/a.tsx',
    code: `import { useState } from 'react'
export function A({ on }: { on: boolean }) {
  if (on) useState(0)
  return null
}
`,
    rule: 'rules-of-hooks',
    fails: true,
  },
  {
    name: 'a missing hook dependency is a warning',
    file: 'course/a.tsx',
    code: `import { useEffect } from 'react'
export function A({ n }: { n: number }) {
  useEffect(() => {
    console.log(n)
  }, [])
  return null
}
`,
    rule: 'exhaustive-deps',
    fails: false,
  },
  {
    name: 'a default rule is a warning',
    file: 'course/a.ts',
    code: 'export const f = (x: number) => x === NaN\n',
    rule: 'use-isnan',
    fails: false,
  },
]

for (const { name, file, code, rule, fails } of lintCases) {
  test(`Oxlint: ${name}`, () => {
    inTempRepo((root) => {
      mkdirSync(dirname(join(root, file)), { recursive: true })
      writeFileSync(join(root, file), code)
      const { status, output } = runNode(root, oxlint)
      assert.ok(output.includes(rule), output)
      assert.equal(status !== 0, fails, output)
    })
  })
}

test('Oxlint: robotics-docs/ is ignored', () => {
  inTempRepo((root) => {
    mkdirSync(join(root, 'robotics-docs'))
    writeFileSync(join(root, 'robotics-docs/a.ts'), 'export const f = (x: any) => x\n')
    const { status, output } = runNode(root, oxlint)
    assert.equal(status, 0, output)
    assert.ok(!output.includes('no-explicit-any'), output)
  })
})

// The type `any`, told apart from the English word by what stands before and after it on the line
const anyType = [
  /(?:[:|&<=]|=>|\bas|\bextends|\bsatisfies)\s*any\s*[;,)>\]}|&=[]/,
  /[,[(]\s*any\s*[>\],|&[]/,
  /\)\s*:\s*any\s*\{/,
  /(?:[|&=]|=>|\]:|\):)\s*any$/,
  /^\s*(?:(?:export|declare|readonly|const|let|var)\s+)*[\w$]+[?!]?:\s*any$/,
  /(?:=|\breturn\b).*\bas any$/,
]
const usesAny = (line: string): boolean => anyType.some((pattern) => pattern.test(line.trimEnd()))

test('the search for `any` finds types and skips prose', () => {
  const types = [
    '  v: any',
    '  opts?: any',
    'const x = y as any',
    'f(x as any, 1)',
    'const f = (x: any) => x',
    'function f(): any {',
    'let a: any[] = []',
    'type T = Record<string, any>',
    'type T = any',
    'const m = new Map<any, number>()',
    '  [key: string]: any',
    'type T = string | any',
  ]
  assert.deepEqual(
    types.filter((line) => !usesAny(line)),
    [],
  )
  const prose = [
    'THREE.Object3D.DEFAULT_UP.set(0, 0, 1) // Z up for any 3D lab',
    'NAND and NOR are <i>universal</i>: any Boolean function can be built from NANDs alone.',
    'works the same as any',
    'NAND gates are universal: any',
    'universal: any {n}-bit function',
    '                      step="any"',
    "    q: 'A Hamming code (any $m$) corrects…',",
    "    o: ['linear circuits', 'any circuit', 'power calculation'],",
    '/** Simulate num(s)/den(s) (proper, any order) driven by u(t). */',
  ]
  assert.deepEqual(prose.filter(usesAny), [])
})

test('no `any` in the source outside a commented exception', () => {
  const excepted = (line = ''): boolean => /(?:eslint|oxlint)-disable.*no-explicit-any/.test(line)
  const found = [...courses, 'shared'].flatMap((folder) =>
    readdirSync(at(`${folder}/src`), { recursive: true, encoding: 'utf8' })
      .filter((file) => /\.tsx?$/.test(file))
      .flatMap((file) => {
        const source = lines(`${folder}/src/${file}`)
        return source.flatMap((line, i) =>
          usesAny(line) && !excepted(line) && !excepted(source[i - 1])
            ? [`${folder}/src/${file}:${i + 1}: ${line.trim()}`]
            : [],
        )
      }),
  )
  assert.deepEqual(found, [])
})

test('the copies of src/lib/ui.tsx are identical', () => {
  const copies = courses.map((c) => `${c}/src/lib/ui.tsx`).filter((path) => existsSync(at(path)))
  const different = copies.filter((path) => lines(path).join('\n') !== lines(copies[0]).join('\n'))
  assert.deepEqual(different, [])
})
