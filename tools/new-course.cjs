// usage: npm run new -- <slug> ["<Title>" "<subtitle>" [branch]]   (only the slug for a planned course)
const fs = require('fs'),
  path = require('path')
const { liveSlugs, readCatalogue, updateTables, writeCatalogue } = require('./catalogue.cjs')

const [slug, ...facts] = process.argv.slice(2)
const [title, subtitle = '', home = 'Mechanical'] = facts
const root = path.join(__dirname, '..'),
  dir = path.join(root, slug || '')
const catalogue = readCatalogue()
const branches = Object.keys(catalogue.orders)
const stop = (message) => {
  console.error(message)
  process.exit(1)
}

if (!slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))
  stop(`usage: npm run new -- <slug> "<Title>" "<subtitle>" [${branches.join('|')}]\n<slug>: a-z, 0-9 and -`)
if (fs.existsSync(dir)) stop(slug + ' exists')
const known = Object.hasOwn(catalogue.courses, slug)
if (known && catalogue.courses[slug].status === 'live') stop(slug + ' is already live in catalogue.json')
if (known && facts.length)
  stop(slug + ' is in catalogue.json: give only the slug, and change its title or subtitle there')
if (!known && !title?.trim()) stop(slug + ' is not in catalogue.json: give a title')
if (!known && !branches.includes(home)) stop(`unknown branch "${home}": use ${branches.join(', ')}`)

const w = (f, s) => {
  fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true })
  fs.writeFileSync(path.join(dir, f), s)
}
w(
  'package.json',
  JSON.stringify(
    {
      name: slug,
      private: true,
      version: '0.0.0',
      type: 'module',
      dependencies: {
        '@react-three/drei': '^10.7.9',
        '@react-three/fiber': '^9.8.2',
        katex: '^0.19.1',
        react: '^19.3.1',
        'react-dom': '^19.3.1',
        'react-router-dom': '^7.18.7',
        three: '^0.187.0',
      },
      devDependencies: {
        '@types/katex': '^0.16.8',
        '@types/node': '^26.6.6',
        '@types/react': '^19.3.0',
        '@types/react-dom': '^19.3.0',
        '@types/three': '^0.187.0',
        '@vitejs/plugin-react': '^6.3.0',
        typescript: '~7.0.2',
        vite: '^8.4.0',
      },
    },
    null,
    2,
  ) + '\n',
)
w(
  'index.html',
  `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" href="data:,">\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>{{title}}</title>\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="./src/main.tsx"></script>\n  </body>\n</html>\n`,
)
w(
  'tsconfig.json',
  JSON.stringify(
    {
      compilerOptions: {
        target: 'es2023',
        lib: ['ES2023', 'DOM'],
        module: 'esnext',
        types: ['vite/client'],
        skipLibCheck: true,
        moduleResolution: 'bundler',
        paths: { '@shared/*': ['../shared/src/*'] },
        allowImportingTsExtensions: true,
        verbatimModuleSyntax: true,
        moduleDetection: 'force',
        noEmit: true,
        jsx: 'react-jsx',
        strict: true,
        noUnusedLocals: true,
        noUnusedParameters: true,
        erasableSyntaxOnly: true,
        noFallthroughCasesInSwitch: true,
      },
      include: ['src'],
    },
    null,
    2,
  ) + '\n',
)
w(
  'src/main.tsx',
  `import 'katex/dist/katex.min.css'\nimport { StrictMode } from 'react'\nimport { createRoot } from 'react-dom/client'\nimport * as THREE from 'three'\nimport { CourseApp } from '@shared/CourseApp'\nimport '@shared/styles.css'\nimport { cfg } from './lessons'\n\nTHREE.Object3D.DEFAULT_UP.set(0, 0, 1) // Z up for any 3D lab\ncreateRoot(document.getElementById('root')!).render(\n  <StrictMode>\n    <CourseApp cfg={cfg} />\n  </StrictMode>,\n)\n`,
)
w(
  'src/lessons.ts',
  `import { lazy, type Group } from '@shared/CourseApp'\n\nexport const groups: Group[] = [{ name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] }]\nexport const cfg = {\n  slug: '${slug}',\n  groups,\n  labs: {\n    // '01': lazy(() => import('./labs/L01')),\n  } as Record<string, React.ComponentType>,\n  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<\n    string,\n    string\n  >,\n}\nvoid lazy\n`,
)
w(
  'src/content/home.0.html',
  `<span class="tag">Course</span>\n<h1 class="title">{{title}}</h1>\n<p class="lede">TODO</p>\n<h2>Roadmap</h2>\n{{roadmap}}\n`,
)
fs.mkdirSync(path.join(dir, 'src/labs'), { recursive: true })

if (known) catalogue.courses[slug].status = 'live'
else {
  catalogue.courses[slug] = { title, subtitle, home, needs: [], book: '', status: 'live' }
  catalogue.orders[home].push(slug)
}
writeCatalogue(catalogue)
const packageFile = path.join(root, 'package.json')
const pkg = JSON.parse(fs.readFileSync(packageFile, 'utf8'))
const missing = liveSlugs(catalogue).filter((s) => !pkg.workspaces.includes(s))
pkg.workspaces.push(...missing)
fs.writeFileSync(packageFile, JSON.stringify(pkg, null, 2) + '\n')
updateTables()
console.log('created', slug, '- now run: npm install (at the root)')
if (!known)
  console.log('fill in "needs" and "book" in catalogue.json, and move the course in the study order')
