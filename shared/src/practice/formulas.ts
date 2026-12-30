/** A result that a lesson marks for the formula sheet. */
export interface KeyResult {
  label: string
  html: string
}

/** The `<div class="key" data-label="…">…</div>` blocks of a lesson text. A block holds no `div` of its own. */
export const keyResults = (html: string): KeyResult[] =>
  [...html.matchAll(/<div class="key" data-label="([^"]*)">([\s\S]*?)<\/div>/g)].map(([, label, body]) => ({
    label,
    html: body.trim(),
  }))
