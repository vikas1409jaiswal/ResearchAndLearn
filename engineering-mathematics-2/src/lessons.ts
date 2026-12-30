import { lazy, type Group } from '@shared/CourseApp'

export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Complex analysis',
    pages: [
      { id: '01', title: 'Analytic functions', sub: 'Cauchy–Riemann', standard: 1 },
      { id: '02', title: 'Contour integration', sub: 'Cauchy, residues', standard: 1 },
      { id: '03', title: 'Conformal mapping', sub: 'angles, bilinear maps', standard: 1 },
    ],
  },
  { name: 'Test yourself', pages: [{ id: '14', title: 'Concept quiz', sub: 'progress' }] },
]
export const cfg = {
  slug: 'engineering-mathematics-2',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Analytic')),
    '02': lazy(() => import('./labs/L02Contour')),
    '03': lazy(() => import('./labs/L03Sphere')),
    '14': lazy(() => import('./labs/L14Quiz')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
