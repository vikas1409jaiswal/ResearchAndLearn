import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · AC → DC',
    pages: [{ id: '01', title: '01 · Controlled rectifier', sub: 'firing angle, R–L load' }],
  },
  {
    name: 'B · DC → DC / DC → AC',
    pages: [
      { id: '02', title: '02 · DC–DC converters', sub: 'buck, boost, buck-boost' },
      { id: '03', title: '03 · PWM inverter', sub: 'modulation, harmonics' },
    ],
  },
  {
    name: 'C · Textbook extras (Mohan et al.)',
    pages: [
      { id: '05', title: '05 · Diode bridge filter', sub: 'ripple, current pulses' },
      { id: '06', title: '06 · 3-phase rectifier', sub: 'overlap, inversion' },
      { id: '07', title: '07 · DCM buck', sub: 'CCM vs DCM' },
      { id: '08', title: '08 · Flyback & forward', sub: 'isolated converters' },
      { id: '09', title: '09 · Switch losses', sub: 'thermal design' },
      { id: '10', title: '10 · Resonant converter', sub: 'frequency control' },
      { id: '11', title: '11 · 3-phase inverter', sub: 'ma, 3rd harmonic' },
      { id: '12', title: '12 · Boost PFC', sub: 'unity power factor' },
      { id: '13', title: '13 · DC motor drive', sub: 'chopper' },
    ],
  },
  { name: 'D · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '26 questions · progress' }] },
]
export const cfg = {
  title: 'Power Electronics',
  subtitle: 'NPTEL · Power Electronics (IIT Madras / IIT Kharagpur)',
  branch: 'Electrical',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Rectifier')),
    '02': lazy(() => import('./labs/L02Converter')),
    '03': lazy(() => import('./labs/L03Inverter')),
    '04': lazy(() => import('./labs/L04Quiz')),
    '05': lazy(() => import('./labs/L05DiodeFilter')),
    '06': lazy(() => import('./labs/L06ThreePhase')),
    '07': lazy(() => import('./labs/L07Dcm')),
    '08': lazy(() => import('./labs/L08Isolated')),
    '09': lazy(() => import('./labs/L09Thermal')),
    '10': lazy(() => import('./labs/L10Resonant')),
    '11': lazy(() => import('./labs/L11Inverter3')),
    '12': lazy(() => import('./labs/L12PFC')),
    '13': lazy(() => import('./labs/L13DcDrive')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<
    string,
    string
  >,
}
