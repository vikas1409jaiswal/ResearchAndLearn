import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export const at = (path: string): string => fileURLToPath(new URL(`../../${path}`, import.meta.url))
export const read = (path: string): string => readFileSync(at(path), 'utf8')
export const list = (path: string): string[] => (existsSync(at(path)) ? readdirSync(at(path)) : [])
export const courses: string[] = JSON.parse(read('package.json')).workspaces.filter(
  (w: string) => w !== 'shared',
)
export const pageIds = (course: string): string[] =>
  [...read(`${course}/src/lessons.ts`).matchAll(/\{\s*id: '([^']+)'/g)].map((m) => m[1])
