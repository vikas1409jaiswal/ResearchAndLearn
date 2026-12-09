import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  { name: 'A · Conduction', pages: [{ id: '01', title: '01 · Composite wall', sub: 'thermal resistances' }, { id: '02', title: '02 · Fins', sub: 'extended surfaces, efficiency' }, { id: '03', title: '03 · Transient cooling', sub: 'Biot number, lumped model' }, { id: '06', title: '06 · Radiation & shields', sub: 'Stefan–Boltzmann, shields' } ] },
  { name: 'B · Exchangers', pages: [{ id: '04', title: '04 · Heat exchangers', sub: 'counter vs parallel, ε–NTU' }] },
  { name: 'C · Test yourself', pages: [{ id: '05', title: 'Concept quiz', sub: '12 questions · progress' }] },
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
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
}
