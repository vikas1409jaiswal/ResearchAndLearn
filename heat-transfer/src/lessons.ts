import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Conduction',
    pages: [
      { id: '01', title: '01 · Composite wall', sub: 'thermal resistances' },
      { id: '02', title: '02 · Fins', sub: 'extended surfaces, efficiency' },
      { id: '03', title: '03 · Transient cooling', sub: 'Biot number, lumped model' },
      { id: '06', title: '06 · Radiation & shields', sub: 'Stefan–Boltzmann, shields' },
    ],
  },
  {
    name: 'B · Exchangers',
    pages: [{ id: '04', title: '04 · Heat exchangers', sub: 'counter vs parallel, ε–NTU' }],
  },
  {
    name: 'C · Textbook extras (Incropera)',
    pages: [
      { id: '07', title: '07 · Radial conduction', sub: 'critical radius' },
      { id: '08', title: '08 · Internal generation', sub: 'wall and rod' },
      { id: '09', title: '09 · Boundary layer', sub: 'flat plate, h(x)' },
      { id: '10', title: '10 · Internal flow', sub: 'mean temperature' },
      { id: '11', title: '11 · Natural convection', sub: 'Rayleigh number' },
      { id: '12', title: '12 · View factors', sub: 'radiation exchange' },
      { id: '13', title: '13 · Semi-infinite solid', sub: 'erf, diffusion' },
      { id: '14', title: '14 · Boiling curve', sub: 'critical heat flux' },
    ],
  },
  { name: 'D · Test yourself', pages: [{ id: '05', title: 'Concept quiz', sub: '26 questions · progress' }] },
]
export const cfg = {
  title: 'Heat Transfer',
  subtitle: 'NPTEL · Heat and Mass Transfer (IIT Kharagpur)',
  branch: 'Mechanical',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Wall')),
    '02': lazy(() => import('./labs/L02Fin')),
    '03': lazy(() => import('./labs/L03Transient')),
    '04': lazy(() => import('./labs/L04Exchanger')),
    '05': lazy(() => import('./labs/L05Quiz')),
    '06': lazy(() => import('./labs/L06Radiation')),
    '07': lazy(() => import('./labs/L07Radial')),
    '08': lazy(() => import('./labs/L08Generation')),
    '09': lazy(() => import('./labs/L09BoundaryLayer')),
    '10': lazy(() => import('./labs/L10Pipe')),
    '11': lazy(() => import('./labs/L11Natural')),
    '12': lazy(() => import('./labs/L12ViewFactor')),
    '13': lazy(() => import('./labs/L13SemiInfinite')),
    '14': lazy(() => import('./labs/L14Boiling')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<
    string,
    string
  >,
}
