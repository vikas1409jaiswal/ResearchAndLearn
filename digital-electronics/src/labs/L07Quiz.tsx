import { ProgressPanel, Quiz, type Q } from '@shared/quiz'

const BANK: Q[] = [
  { topic: 'numbers', q: '$(1011)_2$ in decimal is…', o: ['11', '13', '9', '10'], a: 0, why: '$8+2+1=11$.' },
  { topic: 'numbers', q: 'Two\'s complement of an 8-bit number is obtained by…', o: ['inverting all bits and adding 1', 'inverting all bits', 'adding 1 only', 'shifting left'], a: 0, why: '$-x=\\bar x+1$. The MSB has weight $-128$.' },
  { topic: 'numbers', q: 'Range of an 8-bit two\'s-complement number:', o: ['−128 to +127', '−127 to +127', '0 to 255', '−256 to +255'], a: 0, why: '$-2^{n-1}\\ldots2^{n-1}-1$.' },
  { topic: 'numbers', q: 'Gray code is useful because…', o: ['only one bit changes between successive values', 'it is shorter', 'it has parity', 'it is signed'], a: 0, why: 'A misread at a boundary is off by one step only.' },
  { topic: 'gates', q: 'The universal gates are…', o: ['NAND and NOR', 'AND and OR', 'XOR and XNOR', 'NOT only'], a: 0, why: 'Any function can be built from NAND (or NOR) alone.' },
  { topic: 'gates', q: "De Morgan's law: $\\overline{A\\cdot B}=$", o: ['$\\bar A+\\bar B$', '$\\bar A\\cdot\\bar B$', '$A+B$', '$\\overline{A}+B$'], a: 0, why: 'Break the bar, change the operation.' },
  { topic: 'gates', q: 'XOR output is 1 when…', o: ['the inputs differ', 'both inputs are 1', 'both are 0', 'at least one is 1'], a: 0, why: '$A\\oplus B=A\\bar B+\\bar AB$.' },
  { topic: 'gates', q: 'How many rows does the truth table of a 5-input function have?', o: ['32', '25', '10', '16'], a: 0, why: '$2^5$.' },
  { topic: 'kmap', q: 'In a K-map, a group of 4 adjacent 1s (4 variables) eliminates…', o: ['2 variables', '1 variable', '4 variables', '3 variables'], a: 0, why: 'A group of $2^k$ cells removes $k$ variables.' },
  { topic: 'kmap', q: 'Why are K-map axes in Gray code order?', o: ['so that physically adjacent cells differ in exactly one variable', 'to save space', 'to match decimal order', 'for parity'], a: 0, why: 'Adjacent minterms can then be combined with $A+\\bar A=1$.' },
  { topic: 'kmap', q: 'A "don\'t care" condition can be…', o: ['treated as 1 or 0, whichever gives a bigger group', 'always treated as 0', 'always treated as 1', 'ignored in the table'], a: 0, why: 'They only help the minimisation.' },
  { topic: 'comb', q: 'Sum bit of a full adder:', o: ['$A\\oplus B\\oplus C_{in}$', '$AB+C_{in}$', '$A+B+C_{in}$', '$AB\\,C_{in}$'], a: 0, why: 'Carry: $AB+C_{in}(A\\oplus B)$.' },
  { topic: 'comb', q: 'The delay of a ripple-carry adder grows…', o: ['linearly with the number of bits', 'logarithmically', 'not at all', 'quadratically'], a: 0, why: 'The carry must pass through every stage; look-ahead adders fix this.' },
  { topic: 'comb', q: 'An $n$-to-1 multiplexer needs how many select lines?', o: ['$\\log_2 n$', '$n$', '$2n$', '$n^2$'], a: 0, why: '8:1 mux → 3 select lines.' },
  { topic: 'seq', q: 'A T flip-flop with $T=1$ …', o: ['toggles on each clock edge', 'holds its output', 'sets Q=1', 'resets Q=0'], a: 0, why: 'It divides the clock frequency by 2.' },
  { topic: 'seq', q: 'The forbidden input of an SR flip-flop is…', o: ['S = R = 1', 'S = R = 0', 'S = 1, R = 0', 'S = 0, R = 1'], a: 0, why: 'Both outputs would be forced to the same level.' },
  { topic: 'seq', q: 'The minimum number of flip-flops for a mod-10 counter:', o: ['4', '3', '5', '10'], a: 0, why: '$2^3=8<10\\le16=2^4$.' },
  { topic: 'seq', q: 'In a Mealy machine the output depends on…', o: ['the present state and the input', 'the present state only', 'the input only', 'the next state'], a: 0, why: 'In a Moore machine it depends on the state only.' },
]
const TOPICS = [['numbers', 'Number systems', '01'], ['gates', 'Gates & Boolean algebra', '02'], ['kmap', 'K-map minimisation', '03'], ['comb', 'Combinational blocks', '04'], ['seq', 'Sequential circuits', '05']].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L07Quiz() {
  return <><Quiz course="digital-electronics" bank={BANK} n={8} /><h3>Your mastery</h3><ProgressPanel course="digital-electronics" topics={TOPICS} /></>
}
