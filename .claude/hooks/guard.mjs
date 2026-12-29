// PreToolUse hook: exit code 2 blocks the tool call and shows the reason to Claude.
// A safety net against mistakes, not a security boundary: string checks can be bypassed.
import { execSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'

const SECRET = /(^|[\s"'=\\/<>])\.env(?!\.example)(\.[\w-]+)?($|[\s"'\\/;|&)<>])/i

const PROSE = /(?<=\s)(-m|--message|--title|--body)[\s=]+("(\\.|[^"\\])*"|'[^']*')/g

const DANGEROUS = [
  [/\bgit\s+push\b[^;&|\n]*(\s--force(-with-lease)?\b|\s-f\b|\s\+\S)/, 'force push'],
  [/\bgit\s+push\b[^;&|\n]*[\s:]main\b/, 'direct push to main (use a pull request)'],
  [/\bgit\s+reset\s+--hard\b/, 'git reset --hard'],
  [/\bgit\s+clean\s+-\w*f/, 'git clean -f'],
  [/\brm\s+-\w*(rf|fr)\w*\s+["']?(\/|~|\.\.|\.(\s|$)|\*|[A-Za-z]:)/, 'recursive delete of a broad path'],
  [
    /\bRemove-Item\b(?=[^;|\n]*-Recurse)[^;|\n]*\s["']?([A-Za-z]:\\?|~|\.|\.\.|\*)["']?(\s|$)/i,
    'recursive delete of a broad path',
  ],
]

export function reason(tool, input = {}, branch = '') {
  const paths = [input.file_path, input.path, input.glob, input.notebook_path].filter(Boolean)
  if (paths.some((p) => SECRET.test(p))) return '.env files hold secrets'

  const command = input.command
  if (!command) return null
  // Commit messages and pull request text may mention .env; they read nothing.
  const withoutProse = command.replace(PROSE, (match) => (/\$\(|(?<!\\)`/.test(match) ? match : ''))
  if (SECRET.test(withoutProse)) return 'the command touches a .env file'
  const hit = DANGEROUS.find(([pattern]) => pattern.test(command))
  if (hit) return hit[1]
  if (branch === 'main' && /\bgit\s+(commit|push)\b/.test(command)) {
    return 'commit and push from a feature branch, not main'
  }
  return null
}

function currentBranch() {
  try {
    return execSync('git branch --show-current', {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
  } catch {
    return ''
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  let raw = ''
  for await (const chunk of process.stdin) raw += chunk
  const { tool_name, tool_input } = JSON.parse(raw)
  const why = reason(tool_name, tool_input, currentBranch())
  if (why) {
    console.error(`BLOCKED by .claude/hooks/guard.mjs: ${why}`)
    process.exit(2)
  }
}
