import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  { topic: 'field', q: 'Coulomb’s law force between charges varies as…', o: ['$1/r^2$', '$1/r$', '$r^2$', '$1/r^3$'], a: 0, why: '$F=kq_1q_2/r^2$.' },
  { topic: 'field', q: 'The electric field is related to the potential by…', o: ['$\\vec E=-\\nabla V$', '$\\vec E=\\nabla V$', '$\\vec E=V/r$', '$\\vec E=\\int V\\,dl$'], a: 0, why: 'E points down the potential gradient.' },
  { topic: 'field', q: 'Field lines of a positive charge…', o: ['leave it', 'enter it', 'circle it', 'never exist'], a: 0, why: 'By convention they point away from + and toward −.' },
  { topic: 'field', q: 'At the midpoint between two equal positive charges, $E$ is…', o: ['zero', 'maximum', 'infinite', 'doubled'], a: 0, why: 'The two contributions cancel.' },
  { topic: 'tline', q: 'Reflection coefficient of a load is…', o: ['$(Z_L-Z_0)/(Z_L+Z_0)$', '$(Z_L+Z_0)/(Z_L-Z_0)$', '$Z_L/Z_0$', '$Z_0/Z_L$'], a: 0, why: 'Zero when matched.' },
  { topic: 'tline', q: 'VSWR for a perfectly matched line is…', o: ['1', '0', '∞', '2'], a: 0, why: '$\\Gamma=0\\Rightarrow(1+0)/(1-0)=1$.' },
  { topic: 'tline', q: 'A short-circuited lossless line has $|\\Gamma|=$…', o: ['1', '0', '0.5', '∞'], a: 0, why: 'All the power is reflected; VSWR is infinite.' },
  { topic: 'tline', q: 'Adjacent voltage maxima of a standing wave are spaced…', o: ['$\\lambda/2$', '$\\lambda$', '$\\lambda/4$', '$2\\lambda$'], a: 0, why: 'The pattern repeats every half-wavelength.' },
  { topic: 'skin', q: 'Skin depth is the depth at which the field falls to…', o: ['$1/e$ (37 %)', '50 %', '10 %', '1 %'], a: 0, why: '$e^{-z/\\delta}$ at $z=\\delta$.' },
  { topic: 'skin', q: 'Skin depth decreases as…', o: ['frequency or conductivity increases', 'frequency decreases', 'conductivity decreases', 'temperature falls'], a: 0, why: '$\\delta=1/\\sqrt{\\pi f\\mu\\sigma}$.' },
  { topic: 'skin', q: 'At high frequency the AC resistance of a wire is…', o: ['larger than its DC resistance', 'smaller', 'equal', 'zero'], a: 0, why: 'Current is confined to a thin surface layer.' },
  { topic: 'skin', q: 'A good conductor is one where…', o: ['$\\sigma\\gg\\omega\\varepsilon$', '$\\sigma\\ll\\omega\\varepsilon$', '$\\sigma=0$', '$\\mu=0$'], a: 0, why: 'Conduction current dominates displacement current.' },
]
const TOPICS = [['field', 'Static fields', '01'], ['tline', 'Transmission lines', '02'], ['skin', 'Skin effect', '03']].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() { return <><Quiz course="electromagnetics" bank={BANK} n={8} /><h3>Your mastery</h3><ProgressPanel course="electromagnetics" topics={TOPICS} /></> }
