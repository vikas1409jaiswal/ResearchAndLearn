import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Signals and LTI systems',
    pages: [
      { id: '06', title: 'Time-variable transforms', sub: 'shift, scale, even/odd' },
      { id: '02', title: 'Convolution', sub: 'flip, slide, integrate' },
      { id: '12', title: 'Difference equations', sub: 'IIR, stability, response' },
    ],
  },
  {
    name: 'B · Fourier analysis',
    pages: [
      { id: '01', title: 'Fourier series', sub: 'harmonic synthesis, Gibbs' },
      { id: '07', title: 'Fourier transform pairs', sub: 'rect/sinc, duality' },
      { id: '08', title: 'Frequency response', sub: 'magnitude, phase, group delay' },
      { id: '13', title: 'Ideal filters & windows', sub: 'Gibbs ripple, FIR' },
      { id: '09', title: 'Amplitude modulation', sub: 'sidebands, envelope' },
      { id: '03', title: 'Sampling & aliasing', sub: 'Nyquist, reconstruction' },
      { id: '05', title: 'DFT & windowing', sub: 'leakage, Hann window' },
    ],
  },
  {
    name: 'C · Transform analysis',
    pages: [
      { id: '10', title: 'Laplace & the s-plane', sub: 'poles, zeros, ROC' },
      { id: '11', title: 'Z-transform & unit circle', sub: 'DT poles, stability' },
    ],
  },
  { name: 'Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '23 questions · progress' }] },
]
export const cfg = {
  slug: 'signals-and-systems',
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
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
