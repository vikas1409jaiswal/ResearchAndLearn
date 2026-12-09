import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  { name: 'A · Machining', pages: [{ id: '01', title: '01 · Metal cutting', sub: "Merchant's force circle" }, { id: '02', title: '02 · Tool life & economics', sub: 'Taylor, optimum speed' }] },
  { name: 'B · Casting', pages: [{ id: '03', title: '03 · Solidification', sub: "Chvorinov's rule, risers" }] },
  { name: 'C · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '12 questions · progress' }] },
]
export const cfg = {
  title: 'Manufacturing Processes',
  subtitle: 'NPTEL · Manufacturing Processes (IIT Kharagpur / IIT Madras)',
  branch: 'Mechanical',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Cutting')),
    '02': lazy(() => import('./labs/L02ToolLife')),
    '03': lazy(() => import('./labs/L03Casting')),
    '04': lazy(() => import('./labs/L04Quiz')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
}
