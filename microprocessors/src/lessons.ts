import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · The processor',
    pages: [
      { id: '01', title: 'A tiny CPU', sub: 'fetch, decode, execute' },
      { id: '05', title: 'ALU flags', sub: 'ADD, SUB, S Z AC P CY' },
      { id: '13', title: 'BCD & DAA', sub: 'decimal adjust' },
      { id: '07', title: 'The stack', sub: 'CALL, PUSH, SP' },
      { id: '06', title: 'T-states & delays', sub: 'nested loops' },
    ],
  },
  {
    name: 'B · Memory and I/O',
    pages: [
      { id: '02', title: 'Address decoding', sub: 'memory map, mirrors' },
      { id: '08', title: 'Interrupts', sub: 'vectors, priorities' },
      { id: '09', title: '8255 PPI', sub: 'control word' },
      { id: '12', title: 'DMA', sub: 'block transfer' },
    ],
  },
  {
    name: 'C · Peripherals',
    pages: [
      { id: '03', title: 'Timers', sub: 'reload value, square wave' },
      { id: '10', title: 'A/D conversion', sub: 'SAR, quantisation' },
      { id: '11', title: 'Serial I/O', sub: 'async frame' },
    ],
  },
  { name: 'Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '27 questions · progress' }] },
]
export const cfg = {
  slug: 'microprocessors',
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
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
