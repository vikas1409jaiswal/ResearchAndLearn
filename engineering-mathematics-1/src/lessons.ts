import { lazy, type Group } from '@shared/CourseApp'

export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Calculus',
    pages: [
      { id: '01', title: 'Limits and series', sub: 'Taylor, convergence', standard: 1 },
      { id: '02', title: 'Multivariable calculus', sub: 'gradient, Lagrange', standard: 1 },
      { id: '03', title: 'Multiple integrals', sub: 'Jacobian', standard: 1 },
      { id: '04', title: 'Vector calculus', sub: 'Green, Stokes, Gauss', standard: 1 },
    ],
  },
  {
    name: 'B · Linear algebra',
    pages: [
      { id: '05', title: 'Linear systems', sub: 'LU, rank', standard: 1 },
      { id: '06', title: 'Eigenvalues', sub: 'diagonalisation', standard: 1 },
      { id: '07', title: 'Singular values', sub: 'SVD, low rank', standard: 1 },
    ],
  },
  {
    name: 'Test yourself',
    pages: [{ id: '14', title: 'Concept quiz', sub: 'progress' }],
  },
]
export const cfg = {
  slug: 'engineering-mathematics-1',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Taylor')),
    '02': lazy(() => import('./labs/L02Surface')),
    '03': lazy(() => import('./labs/L03Cells')),
    '04': lazy(() => import('./labs/L04Flux')),
    '05': lazy(() => import('./labs/L05Planes')),
    '06': lazy(() => import('./labs/L06Eigen')),
    '07': lazy(() => import('./labs/L07Svd')),
    '14': lazy(() => import('./labs/L14Quiz')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
