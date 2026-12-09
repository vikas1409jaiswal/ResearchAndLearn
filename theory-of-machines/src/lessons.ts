import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  { name: 'A · Mechanisms', pages: [{ id: '01', title: '01 · Slider-crank', sub: 'piston kinematics' }, { id: '02', title: '02 · Four-bar linkage', sub: 'Grashof, coupler curve' }, { id: '03', title: '03 · Epicyclic gear trains', sub: 'planetary speed ratios' }, { id: '06', title: '06 · Cam and follower', sub: 'SHM profile, acceleration' } ] },
  { name: 'B · Vibration', pages: [{ id: '04', title: '04 · Single-DOF vibration', sub: 'damping, resonance' }] },
  { name: 'C · Test yourself', pages: [{ id: '05', title: 'Concept quiz', sub: '12 questions · progress' }] },
]
export const cfg = {
  title: 'Theory of Machines',
  subtitle: 'NPTEL · Kinematics of Machines and Mechanical Vibrations',
  branch: 'Mechanical',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01SliderCrank')),
    '02': lazy(() => import('./labs/L02FourBar')),
    '03': lazy(() => import('./labs/L03Epicyclic')),
    '04': lazy(() => import('./labs/L04Vibration')),
    '05': lazy(() => import('./labs/L05Quiz')),
    '06': lazy(() => import('./labs/L06Cam')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
}
