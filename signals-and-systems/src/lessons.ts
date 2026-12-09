import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  { name: 'A · Signals', pages: [{ id: '01', title: '01 · Fourier series', sub: 'harmonic synthesis, Gibbs' }, { id: '03', title: '02 · Sampling & aliasing', sub: 'Nyquist, reconstruction' }, { id: '05', title: '05 · DFT & windowing', sub: 'leakage, Hann window' } ] },
  { name: 'B · Systems', pages: [{ id: '02', title: '03 · Convolution', sub: 'flip, slide, integrate' }] },
  { name: 'C · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '10 questions · progress' }] },
]
export const cfg = {
  title: 'Signals & Systems',
  subtitle: 'NPTEL · Signals and Systems (e.g. IIT Bombay / IIT Kanpur)',
  branch: 'Electronics',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Fourier')),
    '02': lazy(() => import('./labs/L02Convolution')),
    '03': lazy(() => import('./labs/L03Sampling')),
    '04': lazy(() => import('./labs/L04Quiz')),
    '05': lazy(() => import('./labs/L05Dft')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
}
