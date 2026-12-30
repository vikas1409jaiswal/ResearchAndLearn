// Light, dark or as the system says. vite.config.mjs applies a fixed choice before a page is first drawn.
import { browserStorage } from './visits'

export type Theme = 'system' | 'light' | 'dark'
export const THEME_KEY = 'rlab.theme'

export function readTheme(): Theme {
  try {
    const stored = browserStorage()?.getItem(THEME_KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // storage that refuses to be read is as if empty
  }
  return 'system'
}

export function applyTheme(theme: Theme): void {
  if (theme === 'system') delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = theme
}

export function setTheme(theme: Theme): void {
  applyTheme(theme)
  try {
    browserStorage()?.setItem(THEME_KEY, theme)
  } catch {
    // the choice then holds for this page only
  }
}
