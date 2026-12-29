import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Signals',
    pages: [
      { id: '01', title: '01 · Fourier series', sub: 'harmonic synthesis, Gibbs' },
      { id: '03', title: '02 · Sampling & aliasing', sub: 'Nyquist, reconstruction' },
      { id: '05', title: '05 · DFT & windowing', sub: 'leakage, Hann window' },
    ],
  },
  { name: 'B · Systems', pages: [{ id: '02', title: '03 · Convolution', sub: 'flip, slide, integrate' }] },
  {
    name: 'C · Textbook extras (Oppenheim & Willsky)',
    pages: [
      { id: '06', title: '06 · Time-variable transforms', sub: 'shift, scale, even/odd' },
      { id: '12', title: '07 · Difference equations', sub: 'IIR, stability, response' },
      { id: '07', title: '08 · Fourier transform pairs', sub: 'rect/sinc, duality' },
      { id: '08', title: '09 · Frequency response', sub: 'magnitude, phase, group delay' },
      { id: '13', title: '10 · Ideal filters & windows', sub: 'Gibbs ripple, FIR' },
      { id: '09', title: '11 · Amplitude modulation', sub: 'sidebands, envelope' },
      { id: '10', title: '12 · Laplace & the s-plane', sub: 'poles, zeros, ROC' },
      { id: '11', title: '13 · Z-transform & unit circle', sub: 'DT poles, stability' },
    ],
  },
  { name: 'D · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '23 questions · progress' }] },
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
    '06': lazy(() => import('./labs/L06Transform')),
    '07': lazy(() => import('./labs/L07FtPairs')),
    '08': lazy(() => import('./labs/L08FreqResp')),
    '09': lazy(() => import('./labs/L09Am')),
    '10': lazy(() => import('./labs/L10Laplace')),
    '11': lazy(() => import('./labs/L11ZPlane')),
    '12': lazy(() => import('./labs/L12DiffEq')),
    '13': lazy(() => import('./labs/L13IdealFilter')),
    '05': lazy(() => import('./labs/L05Dft')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<
    string,
    string
  >,
}
