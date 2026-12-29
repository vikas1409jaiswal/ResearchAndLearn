import type { ComponentType } from 'react'

export interface Page {
  id: string
  title: string
  sub?: string
}
export interface Group {
  name: string
  pages: Page[]
}
export interface CourseConfig {
  /** Folder of the course and its key in `catalogue.json` */
  slug: string
  groups: Group[]
  /** id -> lab component (pages without one show only their text) */
  labs: Record<string, ComponentType>
  /** import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) */
  content: Record<string, string>
  /** Show two-character page ids as lesson numbers in the menu */
  numbered?: boolean
}
export const pagePath = (id: string): string => (id === 'home' ? '/' : `/${id}`)
