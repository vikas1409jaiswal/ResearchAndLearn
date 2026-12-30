import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Analog modulation',
    pages: [
      { id: '01', title: 'Amplitude modulation', sub: 'envelope, sidebands' },
      { id: '07', title: 'Coherent detection', sub: 'phase and frequency error' },
      { id: '02', title: 'Frequency modulation', sub: 'Bessel spectrum, Carson' },
      { id: '08', title: 'Noise performance', sub: 'DSB, AM, FM threshold' },
    ],
  },
  {
    name: 'B · Pulse and baseband transmission',
    pages: [
      { id: '05', title: 'Sampling', sub: 'Nyquist, aliasing' },
      { id: '06', title: 'PCM', sub: 'quantisation noise' },
      { id: '09', title: 'Raised cosine', sub: 'zero ISI' },
    ],
  },
  {
    name: 'C · Digital passband transmission',
    pages: [
      { id: '03', title: 'Digital modulation', sub: 'constellations, BER' },
      { id: '13', title: 'Spread spectrum', sub: 'processing gain' },
    ],
  },
  {
    name: 'D · Information and coding',
    pages: [
      { id: '11', title: 'Entropy & BSC', sub: 'information' },
      { id: '10', title: 'Shannon capacity', sub: 'power–bandwidth' },
      { id: '12', title: 'Hamming codes', sub: 'coding gain' },
    ],
  },
  { name: 'Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '27 questions · progress' }] },
]
export const cfg = {
  slug: 'communication-systems',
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
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
