import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  {
    topic: 'cpu',
    q: 'The program counter holds…',
    o: [
      'the address of the next instruction',
      'the result of the last operation',
      'the stack pointer',
      'the instruction opcode',
    ],
    a: 0,
    why: 'It is incremented after each fetch (or loaded by a jump).',
  },
  {
    topic: 'cpu',
    q: 'The instruction cycle is…',
    o: ['fetch → decode → execute', 'execute → fetch → decode', 'decode → fetch → store', 'load → store'],
    a: 0,
    why: 'The classic three stages.',
  },
  {
    topic: 'cpu',
    q: 'The zero flag is set when…',
    o: ['the result of an operation is zero', 'an overflow occurs', 'the carry is zero', 'PC is zero'],
    a: 0,
    why: 'JNZ uses it to loop until a counter reaches zero.',
  },
  {
    topic: 'cpu',
    q: 'Adding 200 + 100 in an 8-bit register gives…',
    o: ['44 with carry set', '300', '44 with carry clear', '255'],
    a: 0,
    why: '300 − 256 = 44, and the carry flag records the overflow.',
  },
  {
    topic: 'mem',
    q: 'How many address lines does an 8 KB memory need?',
    o: ['13', '8', '10', '16'],
    a: 0,
    why: '$8\\text{K}=2^{13}$.',
  },
  {
    topic: 'mem',
    q: 'A 16-bit address bus can address…',
    o: ['64 KB', '16 KB', '1 MB', '256 B'],
    a: 0,
    why: '$2^{16}=65536$.',
  },
  {
    topic: 'mem',
    q: 'Partial decoding causes…',
    o: ['the same chip to appear at several addresses', 'faster access', 'bus contention only', 'no memory'],
    a: 0,
    why: 'Ignored address lines are "don\'t cares".',
  },
  {
    topic: 'mem',
    q: 'A decoder is used in memory interfacing to…',
    o: [
      'generate chip-select signals from high address lines',
      'store data',
      'amplify the bus',
      'count clock pulses',
    ],
    a: 0,
    why: 'One output goes active for each address block.',
  },
  {
    topic: 'timer',
    q: 'In an 8051 with a 12 MHz crystal one machine cycle takes…',
    o: ['1 µs', '12 µs', '83 ns', '12 ns'],
    a: 0,
    why: '12 clocks ÷ 12 MHz.',
  },
  {
    topic: 'timer',
    q: 'To make a 16-bit timer overflow after N counts, load it with…',
    o: ['$65536-N$', '$N$', '$N-1$', '$2N$'],
    a: 0,
    why: 'It counts up from the reload value to the overflow at 65536.',
  },
  {
    topic: 'timer',
    q: 'Toggling a pin on each overflow gives an output frequency of…',
    o: ['$1/(2T_{overflow})$', '$1/T_{overflow}$', '$2/T_{overflow}$', '$T_{overflow}$'],
    a: 0,
    why: 'A full square-wave period spans two toggles.',
  },
  {
    topic: 'timer',
    q: 'The advantage of auto-reload mode is…',
    o: ['no software is needed to restart the count', 'a longer count range', 'lower power', 'faster clock'],
    a: 0,
    why: 'The hardware reloads TL from TH at overflow.',
  },
  {
    topic: 'alu',
    q: 'The carry flag after $5-10$ on the 8085 is…',
    o: ['1 (borrow)', '0', 'undefined', 'unchanged'],
    a: 0,
    why: 'CY = 1 when $A\\lt B$ in a subtraction.',
  },
  {
    topic: 'alu',
    q: 'Which flag is used by DAA to adjust the low nibble?',
    o: ['AC', 'CY', 'S', 'P'],
    a: 0,
    why: 'AC = carry out of bit 3.',
  },
  {
    topic: 'alu',
    q: 'MVI C,N; L: DCR C; JNZ L takes how many T-states?',
    o: ['$14N+4$', '$14N$', '$11N$', '$7N$'],
    a: 0,
    why: '7 + 14(N−1) + 11.',
  },
  {
    topic: 'alu',
    q: 'T-states per second for a 3 MHz clock equals…',
    o: ['$3\\times10^6$', '$6\\times10^6$', '$1.5\\times10^6$', '$3\\times10^3$'],
    a: 0,
    why: 'One T-state per clock period.',
  },
  { topic: 'sys', q: 'PUSH decrements SP by…', o: ['2', '1', '4', '0'], a: 0, why: 'Two bytes are stored.' },
  {
    topic: 'sys',
    q: 'RST 3 jumps to…',
    o: ['0018H', '0003H', '0030H', '0008H'],
    a: 0,
    why: 'Vector = 8 × 3.',
  },
  {
    topic: 'sys',
    q: 'Which interrupt cannot be masked?',
    o: ['TRAP', 'RST 7.5', 'INTR', 'RST 5.5'],
    a: 0,
    why: 'DI does not affect TRAP.',
  },
  {
    topic: 'sys',
    q: 'Highest-priority 8085 interrupt is…',
    o: ['TRAP', 'INTR', 'RST 5.5', 'RST 6.5'],
    a: 0,
    why: 'Then 7.5, 6.5, 5.5, INTR.',
  },
  {
    topic: 'io',
    q: 'An 8255 control word with $D_7=1$ selects…',
    o: ['I/O mode', 'bit set/reset', 'a port address', 'a handshake'],
    a: 0,
    why: '$D_7=0$ is BSR.',
  },
  {
    topic: 'io',
    q: 'The 8255 control word for all ports as mode-0 outputs is…',
    o: ['80H', '9BH', '00H', 'FFH'],
    a: 0,
    why: 'D7 = 1, all other bits 0.',
  },
  {
    topic: 'io',
    q: 'An $n$-bit SAR ADC needs how many clock cycles?',
    o: ['$n$', '$2^n$', '$1$', '$n^2$'],
    a: 0,
    why: 'One bit per clock.',
  },
  {
    topic: 'io',
    q: 'LSB of a 10-bit converter with $V_{ref}=5$ V is about…',
    o: ['4.9 mV', '19.5 mV', '49 mV', '1 mV'],
    a: 0,
    why: '$5/1024$.',
  },
  {
    topic: 'xfer',
    q: 'In an asynchronous frame the line idles at…',
    o: ['1', '0', 'high impedance', 'the last bit'],
    a: 0,
    why: 'The start bit is 0.',
  },
  {
    topic: 'xfer',
    q: 'The first data bit transmitted is the…',
    o: ['LSB', 'MSB', 'parity bit', 'stop bit'],
    a: 0,
    why: 'LSB first.',
  },
  {
    topic: 'xfer',
    q: 'After adding 47H and 38H (BCD), DAA produces…',
    o: ['85H', '7FH', '8FH', '91H'],
    a: 0,
    why: '7FH + 06H.',
  },
]
const TOPICS = [
  ['cpu', 'CPU basics', '01'],
  ['alu', 'ALU & timing', '05'],
  ['sys', 'Stack & interrupts', '07'],
  ['mem', 'Memory interfacing', '02'],
  ['io', 'Peripherals', '09'],
  ['timer', 'Timers', '03'],
  ['xfer', 'Serial, DMA, BCD', '11'],
].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() {
  return (
    <>
      <Quiz course="microprocessors" bank={BANK} n={8} />
      <h3>Your mastery</h3>
      <ProgressPanel course="microprocessors" topics={TOPICS} />
    </>
  )
}
