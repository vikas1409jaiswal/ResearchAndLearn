import { lazy, type Group } from '@shared/CourseApp'

export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Numbers and codes',
    pages: [
      { id: '01', title: 'Number systems & codes', sub: "binary · two's complement · Gray" },
      { id: '02', title: 'Error-detecting & correcting codes', sub: 'parity, Hamming (7,4)' },
    ],
  },
  {
    name: 'B · Boolean logic',
    pages: [
      { id: '03', title: 'Logic gates', sub: 'truth tables, universal gates' },
      { id: '04', title: 'Boolean algebra', sub: 'equivalence checker' },
      { id: '06', title: 'K-map minimisation', sub: 'click-to-simplify solver' },
      { id: '18', title: 'Quine–McCluskey method', sub: 'Mano Ch.3 · tabular minimisation' },
      { id: '05', title: 'Logic families (CMOS)', sub: 'noise margin, power, delay' },
      { id: '07', title: 'Hazards & glitches', sub: 'static-1 hazard, consensus term' },
    ],
  },
  {
    name: 'C · Combinational blocks',
    pages: [
      { id: '08', title: 'Multiplexers & decoders', sub: 'universal logic, Shannon' },
      { id: '09', title: 'Adders', sub: 'ripple-carry add / subtract' },
      { id: '10', title: 'Carry look-ahead', sub: 'g, p and add time vs word length' },
      { id: '19', title: 'BCD adder & 7-segment', sub: 'Mano Ch.4' },
      { id: '20', title: 'Comparator & priority encoder', sub: 'Mano Ch.4' },
    ],
  },
  {
    name: 'D · Sequential circuits',
    pages: [
      { id: '21', title: 'Latches vs flip-flops', sub: 'Mano Ch.5 · level vs edge' },
      { id: '27', title: 'SR latch race & metastability', sub: 'Mano Ch.10 · asynchronous' },
      { id: '11', title: 'Flip-flops & counters', sub: 'timing diagrams' },
      { id: '12', title: 'Setup, hold & f_max', sub: 'skew and timing slack' },
      { id: '22', title: 'Counter design (excitation tables)', sub: 'Mano Ch.5' },
      { id: '23', title: 'Ripple vs synchronous counters', sub: 'Mano Ch.6' },
      { id: '24', title: 'Universal shift register', sub: 'Mano Ch.6' },
      { id: '13', title: 'Shift registers & LFSR', sub: 'ring, Johnson, pseudo-random' },
      { id: '14', title: 'State machines', sub: '101 sequence detector' },
      { id: '26', title: 'Shift-and-add multiplier (RTL)', sub: 'Mano Ch.8 · datapath + control' },
    ],
  },
  {
    name: 'E · Memory and conversion',
    pages: [
      { id: '15', title: 'ROM, RAM & memory expansion', sub: 'decoder + OR array, memory map' },
      { id: '25', title: 'PLA / PAL', sub: 'Mano Ch.7 · AND–OR planes' },
      { id: '16', title: 'DAC & ADC', sub: 'R-2R ladder, successive approximation' },
    ],
  },
  { name: 'Test yourself', pages: [{ id: '17', title: 'Concept quiz', sub: '46 questions · progress' }] },
]
export const cfg = {
  slug: 'digital-electronics',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Numbers')),
    '02': lazy(() => import('./labs/L02Hamming')),
    '03': lazy(() => import('./labs/L03Gates')),
    '04': lazy(() => import('./labs/L04Boolean')),
    '05': lazy(() => import('./labs/L05Families')),
    '06': lazy(() => import('./labs/L06Kmap')),
    '07': lazy(() => import('./labs/L07Hazards')),
    '08': lazy(() => import('./labs/L08Mux')),
    '09': lazy(() => import('./labs/L09Adder')),
    '10': lazy(() => import('./labs/L10Lookahead')),
    '11': lazy(() => import('./labs/L11Sequential')),
    '12': lazy(() => import('./labs/L12Timing')),
    '13': lazy(() => import('./labs/L13Lfsr')),
    '14': lazy(() => import('./labs/L14Fsm')),
    '15': lazy(() => import('./labs/L15Memory')),
    '16': lazy(() => import('./labs/L16Converters')),
    '18': lazy(() => import('./labs/L18Quine')),
    '19': lazy(() => import('./labs/L19Bcd')),
    '20': lazy(() => import('./labs/L20Comparator')),
    '21': lazy(() => import('./labs/L21Latch')),
    '22': lazy(() => import('./labs/L22CounterDesign')),
    '23': lazy(() => import('./labs/L23Ripple')),
    '24': lazy(() => import('./labs/L24ShiftReg')),
    '25': lazy(() => import('./labs/L25Pla')),
    '26': lazy(() => import('./labs/L26Multiplier')),
    '27': lazy(() => import('./labs/L27SrRace')),
    '17': lazy(() => import('./labs/L17Quiz')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
