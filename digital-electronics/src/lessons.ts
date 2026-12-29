import { lazy, type Group } from '@shared/CourseApp'

export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Number systems & codes',
    pages: [
      { id: '01', title: '01 · Number systems & codes', sub: "binary · two's complement · Gray" },
      { id: '02', title: '02 · Error-detecting & correcting codes', sub: 'parity, Hamming (7,4)' },
    ],
  },
  {
    name: 'B · Combinational logic',
    pages: [
      { id: '03', title: '03 · Logic gates', sub: 'truth tables, universal gates' },
      { id: '04', title: '04 · Boolean algebra', sub: 'equivalence checker' },
      { id: '05', title: '05 · Logic families (CMOS)', sub: 'noise margin, power, delay' },
      { id: '06', title: '06 · K-map minimisation', sub: 'click-to-simplify solver' },
      { id: '07', title: '07 · Hazards & glitches', sub: 'static-1 hazard, consensus term' },
      { id: '18', title: '18 · Quine–McCluskey method', sub: 'Mano Ch.3 · tabular minimisation' },
    ],
  },
  {
    name: 'C · Combinational building blocks',
    pages: [
      { id: '08', title: '08 · Multiplexers & decoders', sub: 'universal logic, Shannon' },
      { id: '09', title: '09 · Adders', sub: 'ripple-carry add / subtract' },
      { id: '10', title: '10 · Carry look-ahead', sub: 'g, p and add time vs word length' },
      { id: '19', title: '19 · BCD adder & 7-segment', sub: 'Mano Ch.4' },
      { id: '20', title: '20 · Comparator & priority encoder', sub: 'Mano Ch.4' },
    ],
  },
  {
    name: 'D · Sequential logic',
    pages: [
      { id: '11', title: '11 · Flip-flops & counters', sub: 'timing diagrams' },
      { id: '12', title: '12 · Setup, hold & f_max', sub: 'skew and timing slack' },
      { id: '13', title: '13 · Shift registers & LFSR', sub: 'ring, Johnson, pseudo-random' },
      { id: '14', title: '14 · State machines', sub: '101 sequence detector' },
      { id: '21', title: '21 · Latches vs flip-flops', sub: 'Mano Ch.5 · level vs edge' },
      { id: '22', title: '22 · Counter design (excitation tables)', sub: 'Mano Ch.5' },
      { id: '23', title: '23 · Ripple vs synchronous counters', sub: 'Mano Ch.6' },
      { id: '24', title: '24 · Universal shift register', sub: 'Mano Ch.6' },
      { id: '26', title: '26 · Shift-and-add multiplier (RTL)', sub: 'Mano Ch.8 · datapath + control' },
      { id: '27', title: '27 · SR latch race & metastability', sub: 'Mano Ch.10 · asynchronous' },
    ],
  },
  {
    name: 'E · Memory & data conversion',
    pages: [
      { id: '15', title: '15 · ROM, RAM & memory expansion', sub: 'decoder + OR array, memory map' },
      { id: '16', title: '16 · DAC & ADC', sub: 'R-2R ladder, successive approximation' },
      { id: '25', title: '25 · PLA / PAL', sub: 'Mano Ch.7 · AND–OR planes' },
    ],
  },
  { name: 'F · Test yourself', pages: [{ id: '17', title: 'Concept quiz', sub: '46 questions · progress' }] },
]
export const cfg = {
  title: 'Digital Circuits & Systems',
  subtitle: 'NPTEL · Digital Circuits and Systems (IIT Madras)',
  branch: 'Electronics',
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
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<
    string,
    string
  >,
}
