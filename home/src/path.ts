// The prerequisite graph of a branch: which courses come before which.

export interface Node {
  slug: string
  needs: string[]
}

/**
 * The level of each course: 0 when it needs none of the others, else one more than the highest level among
 * those it needs. Courses outside the given ones are ignored.
 */
export function levels(courses: Node[]): Map<string, number> {
  const known = new Map(courses.map((c) => [c.slug, c]))
  const level = new Map<string, number>()
  const of = (slug: string, seen: Set<string>): number => {
    const done = level.get(slug)
    if (done !== undefined) return done
    if (seen.has(slug)) return 0 // a circle: a test of the catalogue forbids it
    seen.add(slug)
    const before = known.get(slug)!.needs.filter((n) => known.has(n))
    const value = before.length ? 1 + Math.max(...before.map((n) => of(n, seen))) : 0
    level.set(slug, value)
    return value
  }
  for (const { slug } of courses) of(slug, new Set())
  return level
}

/** Everything that must come before a course: what it needs, what those need, and so on. */
export function before(slug: string, courses: Node[]): Set<string> {
  const known = new Map(courses.map((c) => [c.slug, c]))
  const found = new Set<string>()
  const add = (from: string) => {
    for (const n of known.get(from)?.needs ?? [])
      if (known.has(n) && !found.has(n)) {
        found.add(n)
        add(n)
      }
  }
  add(slug)
  return found
}

/** What a course needs that no other of its needs already brings with it: the lines worth drawing. */
export function direct(slug: string, courses: Node[]): string[] {
  const needs = courses.find((c) => c.slug === slug)?.needs ?? []
  const known = needs.filter((n) => courses.some((c) => c.slug === n))
  return known.filter((n) => !known.some((m) => m !== n && before(m, courses).has(n)))
}
