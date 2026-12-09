import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  { topic: 'cpu', q: 'The program counter holds…', o: ['the address of the next instruction', 'the result of the last operation', 'the stack pointer', 'the instruction opcode'], a: 0, why: 'It is incremented after each fetch (or loaded by a jump).' },
  { topic: 'cpu', q: 'The instruction cycle is…', o: ['fetch → decode → execute', 'execute → fetch → decode', 'decode → fetch → store', 'load → store'], a: 0, why: 'The classic three stages.' },
  { topic: 'cpu', q: 'The zero flag is set when…', o: ['the result of an operation is zero', 'an overflow occurs', 'the carry is zero', 'PC is zero'], a: 0, why: 'JNZ uses it to loop until a counter reaches zero.' },
  { topic: 'cpu', q: 'Adding 200 + 100 in an 8-bit register gives…', o: ['44 with carry set', '300', '44 with carry clear', '255'], a: 0, why: '300 − 256 = 44, and the carry flag records the overflow.' },
  { topic: 'mem', q: 'How many address lines does an 8 KB memory need?', o: ['13', '8', '10', '16'], a: 0, why: '$8\\text{K}=2^{13}$.' },
  { topic: 'mem', q: 'A 16-bit address bus can address…', o: ['64 KB', '16 KB', '1 MB', '256 B'], a: 0, why: '$2^{16}=65536$.' },
  { topic: 'mem', q: 'Partial decoding causes…', o: ['the same chip to appear at several addresses', 'faster access', 'bus contention only', 'no memory'], a: 0, why: 'Ignored address lines are "don\'t cares".' },
  { topic: 'mem', q: 'A decoder is used in memory interfacing to…', o: ['generate chip-select signals from high address lines', 'store data', 'amplify the bus', 'count clock pulses'], a: 0, why: 'One output goes active for each address block.' },
  { topic: 'timer', q: 'In an 8051 with a 12 MHz crystal one machine cycle takes…', o: ['1 µs', '12 µs', '83 ns', '12 ns'], a: 0, why: '12 clocks ÷ 12 MHz.' },
  { topic: 'timer', q: 'To make a 16-bit timer overflow after N counts, load it with…', o: ['$65536-N$', '$N$', '$N-1$', '$2N$'], a: 0, why: 'It counts up from the reload value to the overflow at 65536.' },
  { topic: 'timer', q: 'Toggling a pin on each overflow gives an output frequency of…', o: ['$1/(2T_{overflow})$', '$1/T_{overflow}$', '$2/T_{overflow}$', '$T_{overflow}$'], a: 0, why: 'A full square-wave period spans two toggles.' },
  { topic: 'timer', q: 'The advantage of auto-reload mode is…', o: ['no software is needed to restart the count', 'a longer count range', 'lower power', 'faster clock'], a: 0, why: 'The hardware reloads TL from TH at overflow.' },
]
const TOPICS = [['cpu', 'CPU basics', '01'], ['mem', 'Memory interfacing', '02'], ['timer', 'Timers', '03']].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() { return <><Quiz course="microprocessors" bank={BANK} n={8} /><h3>Your mastery</h3><ProgressPanel course="microprocessors" topics={TOPICS} /></> }
