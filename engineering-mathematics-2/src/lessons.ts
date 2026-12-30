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
  {
    name: 'B · Probability and statistics',
    pages: [
      { id: '04', title: 'Probability', sub: 'Bayes’ theorem', standard: 1 },
      { id: '05', title: 'Random variables', sub: 'expectation, joint laws', standard: 1 },
      { id: '06', title: 'Limit theorems', sub: 'law of large numbers, CLT', standard: 1 },
      { id: '07', title: 'Estimation and testing', sub: 'likelihood, t and χ²', standard: 1 },
      { id: '08', title: 'Regression and processes', sub: 'least squares, Markov, Poisson', standard: 1 },
    ],
  },
  {
    name: 'C · Numerical methods',
    pages: [
      { id: '09', title: 'Roots of equations', sub: 'bisection, secant, Newton', standard: 1 },
      { id: '10', title: 'Interpolation and quadrature', sub: 'Runge, Simpson, Gauss', standard: 1 },
      { id: '11', title: 'Numerical linear algebra', sub: 'conditioning, iteration', standard: 1 },
      { id: '12', title: 'Numerical ODEs', sub: 'Runge–Kutta, stiffness', standard: 1 },
      { id: '13', title: 'Finite differences', sub: 'von Neumann, CFL', standard: 1 },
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
    '04': lazy(() => import('./labs/L04Bayes')),
    '05': lazy(() => import('./labs/L05Joint')),
    '06': lazy(() => import('./labs/L06Galton')),
    '07': lazy(() => import('./labs/L07Intervals')),
    '08': lazy(() => import('./labs/L08Chain')),
    '09': lazy(() => import('./labs/L09Basins')),
    '10': lazy(() => import('./labs/L10Runge')),
    '11': lazy(() => import('./labs/L11Iterates')),
    '12': lazy(() => import('./labs/L12Stability')),
    '13': lazy(() => import('./labs/L13Grid')),
    '14': lazy(() => import('./labs/L14Quiz')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
