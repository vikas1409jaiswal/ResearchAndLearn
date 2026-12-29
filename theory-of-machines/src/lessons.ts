import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Mechanisms',
    pages: [
      { id: '01', title: '01 · Slider-crank', sub: 'piston kinematics' },
      { id: '02', title: '02 · Four-bar linkage', sub: 'Grashof, coupler curve' },
      { id: '03', title: '03 · Epicyclic gear trains', sub: 'planetary speed ratios' },
      { id: '06', title: '06 · Cam and follower', sub: 'SHM profile, acceleration' },
    ],
  },
  {
    name: 'B · Vibration',
    pages: [{ id: '04', title: '04 · Single-DOF vibration', sub: 'damping, resonance' }],
  },
  {
    name: 'C · Textbook extras (Shigley & Uicker)',
    pages: [
      { id: '07', title: '07 · Involute gears', sub: 'contact ratio, undercut' },
      { id: '08', title: '08 · Four-bar velocity', sub: 'ω ratio, transmission angle' },
      { id: '09', title: '09 · Cam motion programs', sub: 'SHM, cycloidal, parabolic' },
      { id: '10', title: '10 · Flywheel', sub: 'speed fluctuation' },
      { id: '11', title: '11 · Balancing', sub: 'rotating masses' },
      { id: '12', title: '12 · Governors', sub: 'Watt, Porter' },
      { id: '13', title: '13 · Gyroscopic couple', sub: 'C = Iωωp' },
      { id: '14', title: '14 · Vibration isolation', sub: 'transmissibility' },
    ],
  },
  { name: 'D · Test yourself', pages: [{ id: '05', title: 'Concept quiz', sub: '25 questions · progress' }] },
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
    '07': lazy(() => import('./labs/L07Involute')),
    '08': lazy(() => import('./labs/L08FourBarVel')),
    '09': lazy(() => import('./labs/L09CamMotion')),
    '10': lazy(() => import('./labs/L10Flywheel')),
    '11': lazy(() => import('./labs/L11Balance')),
    '12': lazy(() => import('./labs/L12Governor')),
    '13': lazy(() => import('./labs/L13Gyro')),
    '14': lazy(() => import('./labs/L14Isolation')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<
    string,
    string
  >,
}
