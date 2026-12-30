import type { CourseConfig } from './course'

export type Texts = [before: string, after: string]

const loaded = new Map<string, Texts>()

/** The text of a page, if it has been fetched. */
export const textsNow = (cfg: CourseConfig, id: string): Texts | undefined => loaded.get(`${cfg.slug}/${id}`)

/** Fetches the two parts of a page's text; a page may have only one, or none. */
export async function loadTexts(cfg: CourseConfig, id: string): Promise<Texts> {
  const known = textsNow(cfg, id)
  if (known) return known
  const part = (n: 0 | 1) => cfg.content[`./content/${id}.${n}.html`]?.() ?? Promise.resolve('')
  const texts: Texts = await Promise.all([part(0), part(1)])
  loaded.set(`${cfg.slug}/${id}`, texts)
  return texts
}
