// The PreToolUse hook blocks what it says it blocks
import assert from 'node:assert/strict'
import { test } from 'node:test'
// @ts-expect-error plain JavaScript without types
import { reason } from '../../.claude/hooks/guard.mjs'

test('blocks dangerous commands and secrets', () => {
  assert.ok(reason('Bash', { command: 'git push --force' }))
  assert.ok(reason('Bash', { command: 'git push origin main' }, 'feature/x'))
  assert.ok(reason('Bash', { command: 'git commit -m x' }, 'main'))
  assert.ok(reason('Read', { file_path: 'a/.env' }))
})

test('allows normal work on a feature branch', () => {
  assert.equal(reason('Bash', { command: 'git commit -m "docs: mention .env"' }, 'feature/x'), null)
  assert.equal(reason('Bash', { command: 'npm test' }, 'main'), null)
})
