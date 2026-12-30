import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Magnetics and transformers',
    pages: [
      { id: '06', title: 'Magnetic circuits', sub: 'mmf, reluctance, saturation' },
      { id: '01', title: 'Transformer', sub: 'regulation, efficiency, phasors' },
      { id: '07', title: 'Autotransformer', sub: 'a/(a−1) advantage' },
    ],
  },
  {
    name: 'B · DC machines',
    pages: [
      { id: '11', title: 'DC generator build-up', sub: 'critical field resistance' },
      { id: '02', title: 'DC motor', sub: 'speed–torque, control' },
    ],
  },
  {
    name: 'C · AC machines',
    pages: [
      { id: '08', title: 'Rotating magnetic field', sub: 'three-phase stator, n_s' },
      { id: '03', title: 'Induction motor', sub: 'torque–slip, stalling' },
      { id: '10', title: 'Induction power flow', sub: 'P_AG, losses, efficiency' },
      { id: '12', title: 'Single-phase induction', sub: 'double revolving field' },
      { id: '09', title: 'Synchronous generator', sub: 'phasors, regulation' },
      { id: '05', title: 'Synchronous motor', sub: 'V-curve, power factor' },
      { id: '13', title: 'Stepper motor', sub: 'step angle, ringing' },
    ],
  },
  { name: 'Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '24 questions · progress' }] },
]
export const cfg = {
  slug: 'electrical-machines',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Transformer')),
    '02': lazy(() => import('./labs/L02DcMotor')),
    '03': lazy(() => import('./labs/L03Induction')),
    '04': lazy(() => import('./labs/L04Quiz')),
    '06': lazy(() => import('./labs/L06MagCircuit')),
    '07': lazy(() => import('./labs/L07Autotransformer')),
    '08': lazy(() => import('./labs/L08RotatingField')),
    '09': lazy(() => import('./labs/L09SyncGen')),
    '10': lazy(() => import('./labs/L10InductionPower')),
    '11': lazy(() => import('./labs/L11DcGenBuildup')),
    '12': lazy(() => import('./labs/L12SinglePhase')),
    '13': lazy(() => import('./labs/L13Stepper')),
    '05': lazy(() => import('./labs/L05Synchronous')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
