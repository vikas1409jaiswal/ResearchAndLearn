import assert from 'node:assert/strict'
import { runInNewContext } from 'node:vm'
import { parseSync } from 'vite'
import type { Group } from '../../shared/src/course.ts'

/** The value of a list or object written as JavaScript. */
export const evaluate = <T>(code: string): T => structuredClone(runInNewContext(`(${code})`))

/** The page list in the text of a `lessons.ts`, as JavaScript sees it. */
export function groupsIn(code: string): Group[] {
  const { program } = parseSync('lessons.ts', code)
  const init = program.body
    .flatMap((node) => (node.type === 'ExportNamedDeclaration' ? [node.declaration] : []))
    .flatMap((node) => (node?.type === 'VariableDeclaration' ? node.declarations : []))
    .find(({ id }) => id.type === 'Identifier' && id.name === 'groups')?.init
  assert.ok(init, 'no groups')
  return evaluate(code.slice(init.start, init.end))
}
