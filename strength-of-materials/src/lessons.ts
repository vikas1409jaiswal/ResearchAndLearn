import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Stress',
    pages: [{ id: '01', title: "01 · Mohr's circle", sub: 'plane stress transformation' }],
  },
  {
    name: 'B · Members',
    pages: [
      { id: '02', title: '02 · Beam bending', sub: 'SFD, BMD, deflection' },
      { id: '03', title: '03 · Column buckling', sub: 'Euler, end conditions' },
      { id: '05', title: '05 · Pressure vessels', sub: 'thin-wall, Lamé' },
    ],
  },
  {
    name: 'C · Textbook extras (Beer & Johnston)',
    pages: [
      { id: '06', title: '06 · Tensile test', sub: 'σ–ε curve, yield, toughness' },
      { id: '07', title: '07 · Indeterminate bars', sub: 'compatibility, thermal stress' },
      { id: '08', title: '08 · Torsion of shafts', sub: 'τ = Tc/J, twist, power' },
      { id: '09', title: '09 · Bending stress & sections', sub: 'σ = My/I, plastic moment' },
      { id: '10', title: '10 · Shear in beams', sub: 'τ = VQ/Ib' },
      { id: '11', title: '11 · Combined loading', sub: 'Mohr, Tresca, von Mises' },
      { id: '12', title: '12 · Energy methods & impact', sub: 'Castigliano, falling weight' },
      { id: '13', title: '13 · Stress concentration', sub: 'hole in a plate, K_t' },
    ],
  },
  { name: 'D · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '24 questions · progress' }] },
]
export const cfg = {
  title: 'Strength of Materials',
  subtitle: 'NPTEL · Strength of Materials (e.g. IIT Kharagpur / IIT Madras)',
  branch: 'Mechanical',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Mohr')),
    '02': lazy(() => import('./labs/L02Beam')),
    '03': lazy(() => import('./labs/L03Column')),
    '04': lazy(() => import('./labs/L04Quiz')),
    '06': lazy(() => import('./labs/L06Tensile')),
    '07': lazy(() => import('./labs/L07Indeterminate')),
    '08': lazy(() => import('./labs/L08Torsion')),
    '09': lazy(() => import('./labs/L09Bending')),
    '10': lazy(() => import('./labs/L10BeamShear')),
    '11': lazy(() => import('./labs/L11Combined')),
    '12': lazy(() => import('./labs/L12Energy')),
    '13': lazy(() => import('./labs/L13StressConc')),
    '05': lazy(() => import('./labs/L05Pressure')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<
    string,
    string
  >,
}
