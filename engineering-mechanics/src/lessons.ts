import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Statics',
    pages: [
      { id: '01', title: '01 · Equilibrium of a particle', sub: "Lami's theorem" },
      { id: '02', title: '02 · Friction', sub: 'angle of repose, slip' },
      { id: '04', title: '04 · Beams', sub: 'reactions, shear, moment' },
      { id: '06', title: '06 · Truss analysis', sub: 'method of joints' },
    ],
  },
  {
    name: 'B · Dynamics',
    pages: [{ id: '03', title: '03 · Projectile motion', sub: 'range, height, gravity' }],
  },
  {
    name: 'C · Textbook extras (Meriam & Kraige)',
    pages: [
      { id: '07', title: '07 · Resultant of forces', sub: 'Varignon, couples' },
      { id: '08', title: '08 · Centroid & inertia', sub: 'composite areas, holes' },
      { id: '09', title: '09 · Belt friction', sub: 'T₁/T₂ = e^(μβ)' },
      { id: '10', title: '10 · Virtual work', sub: 'scissor lift' },
      { id: '11', title: '11 · Curvilinear motion', sub: 'normal–tangential' },
      { id: '12', title: '12 · Impact & restitution', sub: 'momentum, energy loss' },
      { id: '13', title: '13 · Slider–crank', sub: 'rigid-body kinematics' },
      { id: '14', title: '14 · Rolling vs sliding', sub: 'plane kinetics' },
      { id: '15', title: '15 · Vibration', sub: 'free, forced, resonance' },
    ],
  },
  { name: 'D · Test yourself', pages: [{ id: '05', title: 'Concept quiz', sub: '26 questions · progress' }] },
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
    '07': lazy(() => import('./labs/L07Resultant')),
    '08': lazy(() => import('./labs/L08Centroid')),
    '09': lazy(() => import('./labs/L09Belt')),
    '10': lazy(() => import('./labs/L10VirtualWork')),
    '11': lazy(() => import('./labs/L11Curvilinear')),
    '12': lazy(() => import('./labs/L12Impact')),
    '13': lazy(() => import('./labs/L13SliderCrank')),
    '14': lazy(() => import('./labs/L14Rolling')),
    '15': lazy(() => import('./labs/L15Vibration')),
    '06': lazy(() => import('./labs/L06Truss')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<
    string,
    string
  >,
}
