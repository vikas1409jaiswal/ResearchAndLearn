import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export const at = (path: string): string => fileURLToPath(new URL(`../../${path}`, import.meta.url))
export const read = (path: string): string => readFileSync(at(path), 'utf8')
export const list = (path: string): string[] => (existsSync(at(path)) ? readdirSync(at(path)) : [])
export const courses: string[] = JSON.parse(read('package.json')).workspaces.filter(
  (w: string) => w !== 'shared',
)
/** Path and text, with LF line endings, of the files under `<folder>/src/` whose name matches. */
export const filesIn = (folder: string, name: RegExp): { path: string; code: string }[] =>
  readdirSync(at(`${folder}/src`), { recursive: true, encoding: 'utf8' })
    .filter((file) => name.test(file))
    .map((file) => {
      const path = `${folder}/src/${file.replaceAll('\\', '/')}`
      return { path, code: read(path).replaceAll('\r\n', '\n') }
    })
export const pageIds = (course: string): string[] =>
  [...read(`${course}/src/lessons.ts`).matchAll(/\{\s*id: '([^']+)'/g)].map((m) => m[1])
