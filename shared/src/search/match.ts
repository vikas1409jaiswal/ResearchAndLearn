// Ranks the entries of the site against what the student typed. One typing error is allowed in a word of four
// letters or more: a letter wrong, missing, extra, or two neighbours swapped.
import type { Entry } from './entry.ts'

/** The words of a text, without capitals, accents or punctuation. */
export const words = (text: string): string[] =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9\u03b1-\u03c9]+/)
    .filter(Boolean)

/** Whether `b` is `a` with at most one typing error. */
export function withinOne(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  const rest = (x: number, y: number) => a.slice(x) === b.slice(y)
  return (
    rest(i + 1, i + 1) || // one letter wrong
    rest(i + 1, i) || // one extra in a
    rest(i, i + 1) || // one missing from a
    (a[i] === b[i + 1] && a[i + 1] === b[i] && rest(i + 2, i + 2))
  )
}

/** How well a typed word matches a word of a text: 1 the same, 0.9 its beginning, 0.6 one error, 0 not. */
function fit(typed: string, word: string, forgive: boolean): number {
  if (word === typed) return 1
  if (word.startsWith(typed)) return 0.9
  if (!forgive || typed.length < 4) return 0
  // also against the beginning of a longer word, for a word not yet typed to its end
  return withinOne(typed, word) ||
    (word.length > typed.length && withinOne(typed, word.slice(0, typed.length)))
    ? 0.6
    : 0
}

const best = (typed: string, text: string[], forgive: boolean): number =>
  text.reduce((m, w) => Math.max(m, fit(typed, w, forgive)), 0)

/** A title outranks everything else, even when it matches with an error and the rest exactly. */
const WEIGHT = { title: 100, sub: 40, quantity: 20, heading: 20, course: 5 }

export interface Indexed {
  entry: Entry
  title: string[]
  sub: string[]
  heading: string[]
  quantity: string[]
  course: string[]
}

export const index = (entries: Entry[]): Indexed[] =>
  entries.map((entry) => ({
    entry,
    title: words(entry.title),
    sub: words(entry.sub ?? ''),
    heading: words(entry.headings.join(' ')),
    quantity: words(entry.quantities.join(' ')),
    course: entry.id === undefined ? [] : words(entry.courseTitle),
  }))

/** The entries in which every typed word is found, the best first. */
export function search(indexed: Indexed[], query: string, limit = 20): Entry[] {
  const typed = words(query)
  if (!typed.length) return []
  const found: { entry: Entry; score: number; share: number }[] = []
  // A word that the site has as typed is not taken for another: "flux" does not find "fluid"
  const forgive = typed.map(
    (word) =>
      !indexed.some((i) =>
        [i.title, i.sub, i.heading, i.quantity, i.course].some((text) => best(word, text, false)),
      ),
  )
  for (const item of indexed) {
    let score = 0,
      inTitle = 0
    const all = typed.every((word, n) => {
      const title = best(word, item.title, forgive[n])
      if (title) inTitle++
      const value = Math.max(
        title * WEIGHT.title,
        best(word, item.sub, forgive[n]) * WEIGHT.sub,
        best(word, item.quantity, forgive[n]) * WEIGHT.quantity,
        best(word, item.heading, forgive[n]) * WEIGHT.heading,
        best(word, item.course, forgive[n]) * WEIGHT.course,
      )
      score += value
      return value > 0
    })
    // Between equal matches, the one whose title is more fully typed comes first
    if (all) found.push({ entry: item.entry, score, share: inTitle / Math.max(item.title.length, 1) })
  }
  return found
    .sort((a, b) => b.score - a.score || b.share - a.share)
    .slice(0, limit)
    .map((f) => f.entry)
}
