import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  { name: 'A · Processor', pages: [{ id: '01', title: '01 · A tiny CPU', sub: 'fetch, decode, execute' }] },
  {
    name: 'B · System',
    pages: [
      { id: '02', title: '02 · Address decoding', sub: 'memory map, mirrors' },
      { id: '03', title: '03 · Timers', sub: 'reload value, square wave' },
    ],
  },
  {
    name: 'C · Textbook extras (Gaonkar)',
    pages: [
      { id: '05', title: '05 · ALU flags', sub: 'ADD, SUB, S Z AC P CY' },
      { id: '06', title: '06 · T-states & delays', sub: 'nested loops' },
      { id: '07', title: '07 · The stack', sub: 'CALL, PUSH, SP' },
      { id: '08', title: '08 · Interrupts', sub: 'vectors, priorities' },
      { id: '09', title: '09 · 8255 PPI', sub: 'control word' },
      { id: '10', title: '10 · A/D conversion', sub: 'SAR, quantisation' },
      { id: '11', title: '11 · Serial I/O', sub: 'async frame' },
      { id: '12', title: '12 · DMA', sub: 'block transfer' },
      { id: '13', title: '13 · BCD & DAA', sub: 'decimal adjust' },
    ],
  },
  { name: 'D · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '27 questions · progress' }] },
]
export const cfg = {
  title: 'Microprocessors',
  subtitle: 'NPTEL · Microprocessors and Microcontrollers (IIT Kharagpur)',
  branch: 'Electronics',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Cpu')),
    '02': lazy(() => import('./labs/L02Decode')),
    '03': lazy(() => import('./labs/L03Timer')),
    '04': lazy(() => import('./labs/L04Quiz')),
    '05': lazy(() => import('./labs/L05Flags')),
    '06': lazy(() => import('./labs/L06Delay')),
    '07': lazy(() => import('./labs/L07Stack')),
    '08': lazy(() => import('./labs/L08Interrupt')),
    '09': lazy(() => import('./labs/L09PPI')),
    '10': lazy(() => import('./labs/L10ADC')),
    '11': lazy(() => import('./labs/L11Serial')),
    '12': lazy(() => import('./labs/L12DMA')),
    '13': lazy(() => import('./labs/L13BCD')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<
    string,
    string
  >,
}
