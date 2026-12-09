import { lazy, type Group } from '@shared/CourseApp'

export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  { name: 'A · Fluid basics', pages: [
    { id: '01', title: '01 · Properties & viscosity', sub: 'Couette flow playground' },
    { id: '02', title: '02 · Fluid statics', sub: 'hydrostatic force on a gate' },
    { id: '03', title: '03 · Buoyancy & stability', sub: 'floating box · GZ curve' } ] },
  { name: 'B · Fluid in motion', pages: [
    { id: '04', title: '04 · Kinematics & potential flow', sub: 'cylinder with lift' },
    { id: '05', title: '05 · Bernoulli & energy', sub: 'Torricelli · Venturi' },
    { id: '06', title: '06 · Momentum equation', sub: 'jets, vanes, Pelton wheel' },
    { id: '07', title: '07 · Pipe flow & losses', sub: 'Reynolds · Moody' } ] },
  { name: 'C · Test yourself', pages: [{ id: '08', title: 'Concept quiz', sub: '19 questions · progress' }] },
]
export const cfg = {
  title: 'Fluid Mechanics',
  subtitle: 'NPTEL · Fluid Mechanics (IIT Kharagpur)',
  branch: 'Mechanical',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Viscosity')),
    '02': lazy(() => import('./labs/L02Hydrostatics')),
    '03': lazy(() => import('./labs/L03Buoyancy')),
    '04': lazy(() => import('./labs/L04Flow')),
    '05': lazy(() => import('./labs/L05Bernoulli')),
    '06': lazy(() => import('./labs/L06Momentum')),
    '07': lazy(() => import('./labs/L07Pipe')),
    '08': lazy(() => import('./labs/L08Quiz')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
}
