// Build every course into dist/<slug>/ and write a hub page dist/index.html
const fs = require('fs'), path = require('path'), { execSync } = require('child_process')
const root = path.join(__dirname, '..'), out = path.join(root, 'dist')
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
const courses = pkg.workspaces.filter((w) => w !== 'shared')
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out)
const cards = []
for (const c of courses) {
  execSync('npx vite build --outDir ' + JSON.stringify(path.join(out, c)) + ' --emptyOutDir', { cwd: path.join(root, c), stdio: 'inherit' })
  const META = { 'robotics-lab': ['Robotics', 'NPTEL · Robotics (IIT Kharagpur, Prof. D. K. Pratihar) · 3D labs'] }
  const m = fs.readFileSync(path.join(root, c, 'src/lessons.ts'), 'utf8').match(/title: '([^']+)',\s*\n\s*subtitle: '([^']*)'/)
  const [t, s] = META[c] || (m ? [m[1], m[2]] : [c, ''])
  cards.push(`<a href="./${c}/"><b>${t}</b><span>${s}</span></a>`)
}
const hub = fs.readFileSync(path.join(__dirname, 'hub.html'), 'utf8').replace('<!--CARDS-->', cards.join('\n'))
fs.writeFileSync(path.join(out, 'index.html'), hub)
console.log('built', courses.length, 'courses ->', out)
