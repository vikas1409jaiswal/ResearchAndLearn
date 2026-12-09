import { lazy, type Group } from '@shared/CourseApp'

export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
]
export const cfg = {
  title: "Theory of Machines",
  subtitle: "NPTEL · Kinematics of Machines / Vibrations (IIT Madras)",
  branch: "Mechanical",
  groups,
  labs: { /* '01': lazy(() => import('./labs/L01')), */ } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
}
void lazy
