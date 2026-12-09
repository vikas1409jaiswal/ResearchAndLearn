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
  { topic: 'codes', q: 'Minimum Hamming distance needed to correct any single-bit error:', o: ['3', '2', '1', '4'], a: 0, why: '$t=\\lfloor(d_{min}-1)/2\\rfloor$, so $d_{min}=3$ gives $t=1$ (and detects 2 errors).' },
  { topic: 'codes', q: 'In Hamming(7,4) the parity bits sit at positions…', o: ['1, 2, 4', '5, 6, 7', '1, 3, 5', '4, 5, 6, 7'], a: 0, why: 'Powers of two; each covers the positions whose index has that bit set, so the syndrome equals the error position.' },
  { topic: 'gates', q: 'The consensus theorem: $AB+\\bar AC+BC=$', o: ['$AB+\\bar AC$', '$AB+BC$', '$A+B+C$', '$AC+BC$'], a: 0, why: 'BC is redundant (covered by the other two terms) but it removes a static-1 hazard.' },
  { topic: 'gates', q: 'Which pair is NOT functionally equal?', o: ['$A+B$ and $A\\oplus B$', '$A+AB$ and $A$', '$\\overline{AB}$ and $\\bar A+\\bar B$', '$A\\oplus B$ and $A\\bar B+\\bar AB$'], a: 0, why: 'They differ at A = B = 1.' },
  { topic: 'family', q: 'Noise margin $NM_H$ is…', o: ['$V_{OH}-V_{IH}$', '$V_{IH}-V_{IL}$', '$V_{OH}-V_{OL}$', '$V_{IL}-V_{OH}$'], a: 0, why: 'How much a logic-1 output can droop and still be read as 1 by the next gate.' },
  { topic: 'family', q: 'Dynamic power of a CMOS gate scales as…', o: ['$\\alpha CV_{DD}^2f$', '$CV_{DD}f$', '$V_{DD}^3$ only', 'independent of frequency'], a: 0, why: 'Each cycle charges and discharges C: energy $CV^2$ per event, times activity and frequency.' },
  { topic: 'hazard', q: 'A static-1 hazard in an SOP circuit is removed by…', o: ['adding the consensus (redundant) product term', 'using fewer gates', 'lowering the clock rate', 'using NOR gates'], a: 0, why: 'The extra group overlaps the two adjacent 1s that were covered by different terms.' },
  { topic: 'comb', q: 'To implement any 4-variable function with an 8:1 mux you…', o: ['use 3 variables as selects and feed 0, 1, D or D′ to the data inputs', 'need a 16:1 mux', 'need an extra decoder', 'cannot'], a: 0, why: 'Shannon expansion about one variable.' },
  { topic: 'comb', q: 'In a carry look-ahead adder the propagate signal is…', o: ['$a_i\\oplus b_i$', '$a_ib_i$', '$a_i+b_i+c_i$', '$\\bar a_i\\bar b_i$'], a: 0, why: 'Generate is $g_i=a_ib_i$ and $c_{i+1}=g_i+p_ic_i$.' },
  { topic: 'seq', q: 'Which timing violation cannot be fixed by lowering the clock frequency?', o: ['hold', 'setup', 'both', 'neither'], a: 0, why: 'The hold check involves the same clock edge; T does not appear in it.' },
  { topic: 'seq', q: 'Period of a maximal-length 5-bit LFSR:', o: ['31', '32', '5', '10'], a: 0, why: '$2^n-1$ — the all-zero state is excluded.' },
  { topic: 'seq', q: 'A 4-bit Johnson counter has how many states?', o: ['8', '16', '4', '15'], a: 0, why: '$2n$ states.' },
  { topic: 'memory', q: 'A ROM with 10 address lines and 8 data lines stores…', o: ['8192 bits', '1024 bits', '80 bits', '10240 bits'], a: 0, why: '$2^{10}\\times8=8192$.' },
  { topic: 'memory', q: 'How many 1K×4 chips make a 4K×8 memory?', o: ['8', '4', '2', '16'], a: 0, why: '4 rows (depth) × 2 columns (width), with a 2-to-4 decoder on A11–A10.' },
  { topic: 'conv', q: 'An n-bit successive-approximation ADC takes…', o: ['n clock cycles', '1 clock cycle', '$2^n$ cycles', '$n^2$ cycles'], a: 0, why: 'One binary-search decision per bit.' },
  { topic: 'conv', q: 'Ideal SQNR of an n-bit converter for a full-scale sine:', o: ['$6.02n+1.76$ dB', '$3n$ dB', '$20n$ dB', '$2^n$ dB'], a: 0, why: 'Each extra bit adds about 6 dB.' },
]
const TOPICS = [['numbers', 'Number systems', '01'], ['codes', 'Error-correcting codes', '02'], ['gates', 'Gates & Boolean algebra', '03'], ['family', 'Logic families', '05'], ['kmap', 'K-map minimisation', '06'], ['hazard', 'Hazards', '07'], ['comb', 'Combinational blocks', '08'], ['seq', 'Sequential circuits', '11'], ['memory', 'Memory', '15'], ['conv', 'Data converters', '16']].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L07Quiz() {
  return <><Quiz course="digital-electronics" bank={BANK} n={10} /><h3>Your mastery</h3><ProgressPanel course="digital-electronics" topics={TOPICS} /></>
}
