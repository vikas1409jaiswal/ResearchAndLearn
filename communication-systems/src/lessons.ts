import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Analog',
    pages: [
      { id: '01', title: '01 · Amplitude modulation', sub: 'envelope, sidebands' },
      { id: '02', title: '02 · Frequency modulation', sub: 'Bessel spectrum, Carson' },
    ],
  },
  {
    name: 'B · Digital',
    pages: [{ id: '03', title: '03 · Digital modulation', sub: 'constellations, BER' }],
  },
  {
    name: 'C · Textbook extras (Haykin)',
    pages: [
      { id: '05', title: '05 · Sampling', sub: 'Nyquist, aliasing' },
      { id: '06', title: '06 · PCM', sub: 'quantisation noise' },
      { id: '07', title: '07 · Coherent detection', sub: 'phase and frequency error' },
      { id: '08', title: '08 · Noise performance', sub: 'DSB, AM, FM threshold' },
      { id: '09', title: '09 · Raised cosine', sub: 'zero ISI' },
      { id: '10', title: '10 · Shannon capacity', sub: 'power–bandwidth' },
      { id: '11', title: '11 · Entropy & BSC', sub: 'information' },
      { id: '12', title: '12 · Hamming codes', sub: 'coding gain' },
      { id: '13', title: '13 · Spread spectrum', sub: 'processing gain' },
    ],
  },
  { name: 'D · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '27 questions · progress' }] },
]
export const cfg = {
  title: 'Communication Systems',
  subtitle: 'NPTEL · Analog and Digital Communication (IIT Kanpur / IIT Kharagpur)',
  branch: 'Electronics',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01AM')),
    '02': lazy(() => import('./labs/L02FM')),
    '03': lazy(() => import('./labs/L03Digital')),
    '04': lazy(() => import('./labs/L04Quiz')),
    '05': lazy(() => import('./labs/L05Sampling')),
    '06': lazy(() => import('./labs/L06PCM')),
    '07': lazy(() => import('./labs/L07Coherent')),
    '08': lazy(() => import('./labs/L08NoisePerf')),
    '09': lazy(() => import('./labs/L09RaisedCosine')),
    '10': lazy(() => import('./labs/L10Capacity')),
    '11': lazy(() => import('./labs/L11Entropy')),
    '12': lazy(() => import('./labs/L12Hamming')),
    '13': lazy(() => import('./labs/L13DSSS')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<
    string,
    string
  >,
}
