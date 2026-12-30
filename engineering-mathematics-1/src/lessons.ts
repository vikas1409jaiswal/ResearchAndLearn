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
    name: 'C · Differential equations',
    pages: [
      { id: '08', title: 'Differential equations', sub: 'first and second order', standard: 1 },
      { id: '09', title: 'Phase plane', sub: 'systems, stability', standard: 1 },
      { id: '10', title: 'Laplace transform', sub: 'poles, convolution', standard: 1 },
      { id: '11', title: 'Fourier analysis', sub: 'series and transform', standard: 1 },
      { id: '12', title: 'PDEs', sub: 'wave, heat, Laplace', standard: 1 },
      { id: '13', title: 'Special functions', sub: 'Bessel, Legendre', standard: 1 },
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
    '08': lazy(() => import('./labs/L08Slopes')),
    '09': lazy(() => import('./labs/L09Phase')),
    '10': lazy(() => import('./labs/L10Laplace')),
    '11': lazy(() => import('./labs/L11Epicycles')),
    '12': lazy(() => import('./labs/L12Membrane')),
    '13': lazy(() => import('./labs/L13Harmonics')),
    '14': lazy(() => import('./labs/L14Quiz')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
