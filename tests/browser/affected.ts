// Which courses the browser test must open for a change.
// usage: git diff --name-only <base>... | node --experimental-strip-types tests/browser/affected.ts [--all]
// Prints the parallel jobs for GitHub Actions: [{ "name": "1", "courses": "heat-transfer thermodynamics" }]
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { courses, pageIds } from '../support/courses.ts'

const JOBS = 4
/** A change here can break any course. */
const EVERYWHERE = [
  /^shared\//,
  /^tests\/(browser|support)\//,
  /^(package(-lock)?\.json|vite\.config\.mjs|sw\.js|catalogue\.json|tools\/(catalogue\.cjs|site-index\.mts))$/,
  /^(home\/|index\.html$)/, // the home page is opened with any course
  /^\.github\/workflows\//,
]

/** Courses, out of `all`, that a change to these files can break. */
export const affected = (files: string[], all: string[]): string[] =>
  files.some((file) => EVERYWHERE.some((place) => place.test(file)))
    ? all
    : all.filter((course) => files.some((file) => file.startsWith(`${course}/`)))

/** Shares courses out over at most `jobs` jobs with about the same number of pages. */
export function share(chosen: string[], pages: (course: string) => number, jobs = JOBS): string[][] {
  const parts = Array.from({ length: Math.min(jobs, chosen.length) }, () => ({
    courses: [] as string[],
    pages: 0,
  }))
  for (const course of [...chosen].sort((a, b) => pages(b) - pages(a))) {
    const smallest = parts.reduce((a, b) => (b.pages < a.pages ? b : a))
    smallest.courses.push(course)
    smallest.pages += pages(course)
  }
  return parts.map((part) => part.courses)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = process.argv.includes('--all') ? ['shared/'] : readFileSync(0, 'utf8').split('\n')
  const parts = share(affected(files.filter(Boolean), courses), (course) => pageIds(course).length)
  console.log(JSON.stringify(parts.map((part, i) => ({ name: `${i + 1}`, courses: part.join(' ') }))))
}
