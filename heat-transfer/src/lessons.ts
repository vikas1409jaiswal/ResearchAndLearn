import { lazy, type Group } from '@shared/CourseApp'
import { PRACTICE } from './practice'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Conduction',
    pages: [
      { id: '01', title: 'Composite wall', sub: 'thermal resistances' },
      { id: '07', title: 'Radial conduction', sub: 'critical radius', standard: 1 },
      { id: '08', title: 'Internal generation', sub: 'wall and rod' },
      { id: '02', title: 'Fins', sub: 'extended surfaces, efficiency' },
      { id: '03', title: 'Transient cooling', sub: 'Biot number, lumped model' },
      { id: '13', title: 'Semi-infinite solid', sub: 'erf, diffusion' },
    ],
  },
  {
    name: 'B · Convection',
    pages: [
      { id: '09', title: 'Boundary layer', sub: 'flat plate, h(x)' },
      { id: '10', title: 'Internal flow', sub: 'mean temperature' },
      { id: '11', title: 'Natural convection', sub: 'Rayleigh number' },
      { id: '14', title: 'Boiling curve', sub: 'critical heat flux' },
    ],
  },
  {
    name: 'C · Radiation',
    pages: [
      { id: '12', title: 'View factors', sub: 'radiation exchange' },
      { id: '06', title: 'Radiation & shields', sub: 'Stefan–Boltzmann, shields' },
    ],
  },
  {
    name: 'D · Exchangers and mass transfer',
    pages: [{ id: '04', title: 'Heat exchangers', sub: 'counter vs parallel, ε–NTU' }],
  },
  {
    name: 'Test yourself',
    pages: [
      { id: 'test', title: 'Course test', sub: 'timed, GATE marking', standard: 'exempt' },
      { id: 'revision', title: 'Revision', sub: 'questions that are due', standard: 'exempt' },
      { id: 'progress', title: 'Progress', sub: 'per lesson', standard: 'exempt' },
      { id: 'formulas', title: 'Formula sheet', sub: 'key results, to print', standard: 'exempt' },
      { id: '05', title: 'Concept quiz', sub: '26 questions · progress' },
    ],
  },
]
export const cfg = {
  slug: 'heat-transfer',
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
    test: lazy(() => import('./labs/PTest')),
    revision: lazy(() => import('./labs/PRevision')),
    progress: lazy(() => import('./labs/PProgress')),
    formulas: lazy(() => import('./labs/PFormulas')),
  } as Record<string, React.ComponentType>,
  practice: PRACTICE,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
