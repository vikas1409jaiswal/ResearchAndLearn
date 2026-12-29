import { lazy } from 'react'
import { Shell } from './components/Shell'
import type { CourseConfig } from './course'

export { lazy }
export type { CourseConfig, Group, Page } from './course'

/** The app of one course. */
export const CourseApp = ({ cfg }: { cfg: CourseConfig }) => <Shell cfg={cfg} />
