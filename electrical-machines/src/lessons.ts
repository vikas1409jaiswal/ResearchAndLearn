import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  { name: 'A · Static', pages: [{ id: '01', title: '01 · Transformer', sub: 'regulation, efficiency, phasors' }] },
  { name: 'B · Rotating', pages: [{ id: '02', title: '02 · DC motor', sub: 'speed–torque, control' }, { id: '03', title: '03 · Induction motor', sub: 'torque–slip, stalling' }, { id: '05', title: '05 · Synchronous motor', sub: 'V-curve, power factor' } ] },
  { name: 'C · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '11 questions · progress' }] },
]
export const cfg = {
  title: 'Electrical Machines',
  subtitle: 'NPTEL · Electrical Machines (transformers, DC and induction machines)',
  branch: 'Electrical',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Transformer')),
    '02': lazy(() => import('./labs/L02DcMotor')),
    '03': lazy(() => import('./labs/L03Induction')),
    '04': lazy(() => import('./labs/L04Quiz')),
    '05': lazy(() => import('./labs/L05Synchronous')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
}
