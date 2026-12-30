// Typecheck every course, each with its own tsconfig
const fs = require('fs'),
  path = require('path'),
  { spawnSync } = require('child_process')
const root = path.join(__dirname, '..')
const courses = require('../package.json').workspaces.filter((w) => w !== 'shared')
const tsc = path.join(path.dirname(require.resolve('typescript/package.json')), 'bin', 'tsc')
// The home page is not a workspace but is checked like a course
const failed = [...courses, 'home'].filter((c) => {
  const app = path.join(root, c, 'tsconfig.app.json')
  const config = fs.existsSync(app) ? app : path.join(root, c, 'tsconfig.json')
  return spawnSync(process.execPath, [tsc, '--noEmit', '-p', config], { stdio: 'inherit' }).status !== 0
})
if (failed.length) {
  console.error('typecheck failed:', failed.join(', '))
  process.exit(1)
}
console.log('typecheck passed:', courses.length, 'courses')
