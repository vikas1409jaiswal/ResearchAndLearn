import { spawnSync } from 'node:child_process'
import { copyFileSync, cpSync, mkdtempSync, realpathSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { at } from './courses.ts'

export const oxlint = at('node_modules/oxlint/bin/oxlint')
export const prettier = at('node_modules/prettier/bin/prettier.cjs')

/** Run a JavaScript file with this Node; returns its exit code and everything it printed. */
export function runNode(cwd: string, script: string, ...args: string[]) {
  const r = spawnSync(process.execPath, [script, ...args], { cwd, encoding: 'utf8' })
  return { status: r.status, output: `${r.stdout}${r.stderr}` }
}

/** Call `body` with a temporary folder holding tools/, package.json and the lint and format config. */
export function inTempRepo(body: (root: string) => void) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'research-and-learn-')))
  try {
    cpSync(at('tools'), join(root, 'tools'), { recursive: true })
    for (const file of ['package.json', '.oxlintrc.json', '.prettierrc.json', '.prettierignore'])
      copyFileSync(at(file), join(root, file))
    body(root)
  } finally {
    rmSync(root, { recursive: true, force: true, maxRetries: 5 })
  }
}
