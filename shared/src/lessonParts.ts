/** The parts of a lesson at the standard, in order (.claude/spec/LESSON-STANDARD.md). */
export const PARTS = [
  'goals',
  'idea',
  'definitions',
  'assumptions',
  'derivation',
  'examples',
  'limits',
  'mistakes',
  'practice',
  'further',
] as const
export type Part = (typeof PARTS)[number]

/** How many of the parts stand before the lab. The rest follow it. */
export const BEFORE_LAB = 5

export interface Heading {
  /** Name in `data-part`, and in the address of the part */
  part: string
  /** Text of its heading, as HTML without tags */
  title: string
}

const SECTION = /<section\s+data-part="([\w-]+)"[^>]*>\s*<h2[^>]*>([\s\S]*?)<\/h2>/g

const withoutComments = (html: string): string => html.replace(/<!--[\s\S]*?-->/g, '')

/** The parts in lesson text that start with a heading, in the order they appear. */
export const headingsIn = (html: string): Heading[] =>
  [...withoutComments(html).matchAll(SECTION)].map(([, part, title]) => ({
    part,
    title: title.replace(/<[^>]*>/g, '').trim(),
  }))

/** Splits lesson text where the first part starts: the title and summary, then the parts. */
export function splitAtParts(html: string): [head: string, parts: string] {
  const text = withoutComments(html)
  const at = text.search(/<section\s+data-part=/)
  return at < 0 ? [text, ''] : [text.slice(0, at), text.slice(at)]
}
