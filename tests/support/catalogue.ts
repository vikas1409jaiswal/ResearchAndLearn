import { existsSync } from 'node:fs'
import { at, list, read } from './courses.ts'

export interface Course {
  title: string
  subtitle: string
  home: string
  needs: string[]
  book: string
  status: string
}
export interface Catalogue {
  orders: Record<string, string[]>
  courses: Record<string, Course>
}

export const parseCatalogue = (text: string): Catalogue => JSON.parse(text)
export const catalogue = parseCatalogue(read('catalogue.json'))
export const liveSlugs = ({ courses }: Catalogue): string[] =>
  Object.keys(courses).filter((slug) => courses[slug].status === 'live')

/** Folders at the root that hold a course: npm packages other than shared/. */
export const courseFolders = (): string[] =>
  list('').filter((folder) => folder !== 'shared' && existsSync(at(`${folder}/package.json`)))

/** Workspaces in package.json, without shared/. */
export const courseWorkspaces = (): string[] =>
  JSON.parse(read('package.json')).workspaces.filter((name: string) => name !== 'shared')

/** What is inconsistent in a catalogue, given the course folders and workspaces that exist. */
export function problems({ orders, courses }: Catalogue, folders: string[], workspaces: string[]): string[] {
  const found: string[] = []
  const slugs = Object.keys(courses)
  const known = (slug: string) => Object.hasOwn(courses, slug)

  const needsItself = (slug: string): boolean => {
    const seen = new Set<string>()
    const next = [...courses[slug].needs]
    for (let need = next.pop(); need; need = next.pop()) {
      if (seen.has(need) || !known(need)) continue
      seen.add(need)
      next.push(...courses[need].needs)
    }
    return seen.has(slug)
  }

  for (const slug of slugs) {
    const { title, subtitle, home, needs, book, status } = courses[slug]
    for (const [name, text] of Object.entries({ title, subtitle, book }))
      if (!text?.trim()) found.push(`${slug}: empty ${name}`)

    if (status !== 'live' && status !== 'planned') found.push(`${slug}: unknown status ${status}`)
    if (status === 'live' && !folders.includes(slug)) found.push(`${slug}: live without a folder`)
    if (status === 'planned' && folders.includes(slug)) found.push(`${slug}: planned but has a folder`)

    const branches = Object.keys(orders).filter((branch) => orders[branch].includes(slug))
    if (!branches.length) found.push(`${slug}: in no study order`)
    if (home === 'Common') {
      if (branches.length < Object.keys(orders).length) found.push(`${slug}: Common but not in every branch`)
    } else if (!Object.hasOwn(orders, home)) found.push(`${slug}: unknown home ${home}`)
    else if (!branches.includes(home)) found.push(`${slug}: not in the order of its home ${home}`)

    for (const need of needs) if (!known(need)) found.push(`${slug}: unknown prerequisite ${need}`)
    if (needsItself(slug)) found.push(`${slug}: circular prerequisite`)
  }

  for (const folder of folders) if (!known(folder)) found.push(`${folder}: folder without an entry`)

  for (const [branch, order] of Object.entries(orders))
    order.forEach((slug, i) => {
      if (order.indexOf(slug) !== i) found.push(`${branch}: ${slug} twice`)
      if (!known(slug)) return found.push(`${branch}: ${slug} has no entry`)
      for (const need of courses[slug].needs.filter(known)) {
        const place = order.indexOf(need)
        if (place < 0) found.push(`${branch}: ${slug} misses its prerequisite ${need}`)
        else if (place >= i) found.push(`${branch}: ${slug} comes before its prerequisite ${need}`)
      }
    })

  const live = slugs.filter((slug) => courses[slug].status === 'live')
  if (JSON.stringify(live.sort()) !== JSON.stringify([...workspaces].sort()))
    found.push('workspaces differ from the live courses')
  return found
}
