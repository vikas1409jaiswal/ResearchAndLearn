import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  { name: 'A · Statics', pages: [{ id: '01', title: '01 · Equilibrium of a particle', sub: "Lami's theorem" }, { id: '02', title: '02 · Friction', sub: 'angle of repose, slip' }, { id: '04', title: '04 · Beams', sub: 'reactions, shear, moment' }, { id: '06', title: '06 · Truss analysis', sub: 'method of joints' } ] },
  { name: 'B · Dynamics', pages: [{ id: '03', title: '03 · Projectile motion', sub: 'range, height, gravity' }] },
  { name: 'C · Test yourself', pages: [{ id: '05', title: 'Concept quiz', sub: '12 questions · progress' }] },
]
export const cfg = {
  title: 'Engineering Mechanics',
  subtitle: 'NPTEL · Engineering Mechanics (IIT Madras)',
  branch: 'Mechanical',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Lami')),
    '02': lazy(() => import('./labs/L02Friction')),
    '03': lazy(() => import('./labs/L03Projectile')),
    '04': lazy(() => import('./labs/L04Beam')),
    '05': lazy(() => import('./labs/L05Quiz')),
    '06': lazy(() => import('./labs/L06Truss')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
}
