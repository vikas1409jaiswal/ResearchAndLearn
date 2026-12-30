import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Kinematics',
    pages: [
      { id: '02', title: 'Four-bar linkage', sub: 'Grashof, coupler curve' },
      { id: '01', title: 'Slider-crank', sub: 'piston kinematics' },
      { id: '08', title: 'Four-bar velocity', sub: 'ω ratio, transmission angle' },
    ],
  },
  {
    name: 'B · Cams and gears',
    pages: [
      { id: '06', title: 'Cam and follower', sub: 'SHM profile, acceleration' },
      { id: '09', title: 'Cam motion programs', sub: 'SHM, cycloidal, parabolic' },
      { id: '07', title: 'Involute gears', sub: 'contact ratio, undercut' },
      { id: '03', title: 'Epicyclic gear trains', sub: 'planetary speed ratios' },
    ],
  },
  {
    name: 'C · Dynamics of machines',
    pages: [
      { id: '10', title: 'Flywheel', sub: 'speed fluctuation' },
      { id: '11', title: 'Balancing', sub: 'rotating masses' },
      { id: '12', title: 'Governors', sub: 'Watt, Porter' },
      { id: '13', title: 'Gyroscopic couple', sub: 'C = Iωωp' },
    ],
  },
  {
    name: 'D · Vibration',
    pages: [
      { id: '04', title: 'Single-DOF vibration', sub: 'damping, resonance' },
      { id: '14', title: 'Vibration isolation', sub: 'transmissibility' },
    ],
  },
  { name: 'Test yourself', pages: [{ id: '05', title: 'Concept quiz', sub: '25 questions · progress' }] },
]
export const cfg = {
  slug: 'theory-of-machines',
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
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
