// Spec 08: the home page loads no three.js and no lesson text, and search loads its index only when opened
import assert from 'node:assert/strict'
import { existsSync, statSync } from 'node:fs'
import { posix } from 'node:path'
import { test } from 'node:test'
import { parseSync } from 'vite'
import { at, courses, filesIn, read } from '../support/courses.ts'

/** What a source file imports when it runs; `import type` is erased and does not count. */
function importsOf(path: string): { name: string; lazy: boolean }[] {
  const code = read(path)
  const { program, errors } = parseSync(path, code)
  assert.equal(errors.length, 0, `${path} cannot be parsed`)
  const fixed = program.body.flatMap((node) => {
    if (node.type === 'ImportDeclaration')
      return node.importKind === 'type' ? [] : [{ name: node.source.value, lazy: false }]
    if (node.type === 'ExportNamedDeclaration' || node.type === 'ExportAllDeclaration')
      return node.source && node.exportKind !== 'type' ? [{ name: node.source.value, lazy: false }] : []
    return []
  })
  const lazy = [...code.matchAll(/\bimport\(\s*['"]([^'"]+)['"]\s*\)/g)].map((m) => ({
    name: m[1],
    lazy: true,
  }))
  return [...fixed, ...lazy]
}

/** The file that a relative or `@shared/` import leads to. */
function resolve(from: string, name: string): string {
  const base = name.startsWith('@shared/')
    ? `shared/src/${name.slice('@shared/'.length)}`
    : posix.join(posix.dirname(from), name)
  const file = ['', '.ts', '.tsx', '/index.ts', '/index.tsx']
    .map((end) => base + end)
    .find((path) => existsSync(at(path)) && statSync(at(path)).isFile())
  assert.ok(file, `${from}: cannot find ${name}`)
  return file
}

/** Everything the home page pulls in, starting from its entry. */
function graph() {
  const files = new Set(['home/src/main.tsx'])
  const outside: { from: string; name: string; lazy: boolean }[] = []
  for (const file of files) {
    if (!/\.tsx?$/.test(file)) continue
    for (const { name, lazy } of importsOf(file))
      if (/^(\.|@shared\/)/.test(name)) files.add(resolve(file, name))
      else outside.push({ from: file, name, lazy })
  }
  return { files: [...files], outside }
}

test('the home page starts at home/src/main.tsx', () => {
  assert.match(read('index.html'), /<script type="module" src="\.\/home\/src\/main\.tsx">/)
})

test('the home page pulls in no three.js, no course file and no lesson text', () => {
  const { files, outside } = graph()
  // Guards the walk: it reaches the search window and the matching
  assert.ok(files.includes('shared/src/search/match.ts'), files.join(', '))
  assert.deepEqual(
    outside.filter(({ name }) => /^(three($|[-/])|@react-three\/)/.test(name)),
    [],
  )
  assert.deepEqual(
    files.filter((f) => f.endsWith('.html') || courses.some((c) => f.startsWith(`${c}/`))),
    [],
  )
  // Of the generated modules only the cards, and the search index when asked for
  assert.deepEqual(
    [
      ...new Set(outside.filter((i) => i.name.startsWith('virtual:')).map((i) => `${i.name} ${i.lazy}`)),
    ].sort(),
    ['virtual:home false', 'virtual:search-index true'],
  )
})

test('no page imports the search index before it is wanted', () => {
  const sources = ['shared', 'home', ...courses].flatMap((folder) => filesIn(folder, /\.tsx?$/))
  const uses = sources
    .filter(({ path }) => !path.endsWith('.d.ts'))
    .flatMap(({ path }) => importsOf(path).filter((i) => i.name === 'virtual:search-index'))
  assert.ok(uses.length, 'nothing loads the index')
  assert.deepEqual(
    uses.filter((i) => !i.lazy),
    [],
  )
})
