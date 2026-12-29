// usage: node tools/new-course.cjs <slug> "<Title>" "<subtitle>"
const fs = require('fs'),
  path = require('path')
const [slug, title, sub, branch = 'Mechanical'] = process.argv.slice(2)
if (!slug || !title) {
  console.error(
    'usage: node tools/new-course.cjs <slug> "<Title>" "<subtitle>" [Mechanical|Electrical|Electronics]',
  )
  process.exit(1)
}
// Longer ones make Prettier wrap the line in lessons.ts, and the home page cannot read a wrapped one
if (title.length > 95 || (sub || '').length > 95) {
  console.error('title and subtitle can have at most 95 characters each')
  process.exit(1)
}
const root = path.join(__dirname, '..'),
  dir = path.join(root, slug)
if (fs.existsSync(dir)) {
  console.error(slug + ' exists')
  process.exit(1)
}
const w = (f, s) => {
  fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true })
  fs.writeFileSync(path.join(dir, f), s)
}
// The home page reads up to the next single quote, so a straight apostrophe becomes ’
const quoted = (s) => `'${JSON.stringify(s.replaceAll("'", '’')).slice(1, -1).replaceAll('\\"', '"')}'`
w(
  'package.json',
  JSON.stringify(
    {
      name: slug,
      private: true,
      version: '0.0.0',
      type: 'module',
      scripts: { dev: 'vite', build: 'tsc --noEmit -p . && vite build', check: 'tsc --noEmit -p .' },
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
  `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" href="data:,">\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>${title}</title>\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="./src/main.tsx"></script>\n  </body>\n</html>\n`,
)
w(
  'vite.config.ts',
  `import react from '@vitejs/plugin-react'\nimport { fileURLToPath } from 'node:url'\nimport { defineConfig } from 'vite'\n\nexport default defineConfig({\n  base: './',\n  plugins: [react()],\n  resolve: { alias: { '@shared': fileURLToPath(new URL('../shared/src', import.meta.url)) } },\n  server: { fs: { allow: ['..'] } },\n})\n`,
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
  `import { lazy, type Group } from '@shared/CourseApp'\n\nexport const groups: Group[] = [{ name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] }]\nexport const cfg = {\n  title: ${quoted(title)},\n  subtitle: ${quoted(sub || '')},\n  branch: ${quoted(branch)},\n  groups,\n  labs: {\n    // '01': lazy(() => import('./labs/L01')),\n  } as Record<string, React.ComponentType>,\n  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<\n    string,\n    string\n  >,\n}\nvoid lazy\n`,
)
w(
  'src/content/home.0.html',
  `<span class="tag">${sub || 'Course'}</span>\n<h1 class="title">${title}</h1>\n<p class="lede">TODO</p>\n`,
)
fs.mkdirSync(path.join(dir, 'src/labs'), { recursive: true })
const pj = path.join(root, 'package.json'),
  p = JSON.parse(fs.readFileSync(pj, 'utf8'))
if (!p.workspaces.includes(slug)) {
  p.workspaces.push(slug)
  fs.writeFileSync(pj, JSON.stringify(p, null, 2) + '\n')
}
console.log('created', slug, '- now run: npm install (at repo root)')
