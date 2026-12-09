// Build every course into dist/<slug>/ and write a hub page dist/index.html
const fs = require('fs'), path = require('path'), { execSync } = require('child_process')
const root = path.join(__dirname, '..'), out = path.join(root, 'dist')
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
const courses = pkg.workspaces.filter((w) => w !== 'shared')
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out)
const cards = []
for (const c of courses) {
  if (!fs.readdirSync(path.join(root, c, 'src/labs')).length) { console.log('skip (no labs yet):', c); continue }
  execSync('npx vite build --outDir ' + JSON.stringify(path.join(out, c)) + ' --emptyOutDir', { cwd: path.join(root, c), stdio: 'inherit' })
  const META = { 'robotics-lab': ['Robotics', 'NPTEL · Robotics (IIT Kharagpur, Prof. D. K. Pratihar) · 3D labs', 'Mechanical'] }
  const m = fs.readFileSync(path.join(root, c, 'src/lessons.ts'), 'utf8').match(/title: '([^']+)',\s*\n\s*subtitle: '([^']*)',\s*\n\s*branch: '([^']*)'/)
  const [t, s, br] = META[c] || (m ? [m[1], m[2], m[3]] : [c, '', 'Other'])
  cards.push({ slug: c, title: t, sub: s, branch: br, lessons: (fs.readdirSync(path.join(root, c, 'src/labs')).length) })
}
const hub = fs.readFileSync(path.join(__dirname, 'hub.html'), 'utf8').replace('/*COURSES*/[]', JSON.stringify(cards))
fs.writeFileSync(path.join(out, 'index.html'), hub)
console.log('built', cards.length, 'courses ->', out)
