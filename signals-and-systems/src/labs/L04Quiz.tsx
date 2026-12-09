import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  { topic: 'fourier', q: 'A square wave contains…', o: ['odd harmonics only', 'even harmonics only', 'all harmonics', 'a DC term only'], a: 0, why: 'Half-wave symmetry kills the even harmonics: $b_n=4/(\\pi n)$ for odd $n$.' },
  { topic: 'fourier', q: 'The Gibbs phenomenon is…', o: ['a ~9 % overshoot at a jump that persists as terms are added', 'aliasing', 'noise', 'leakage'], a: 0, why: 'The overshoot narrows but does not shrink.' },
  { topic: 'fourier', q: 'Smooth signals have Fourier coefficients that…', o: ['decay quickly', 'decay slowly', 'are constant', 'grow'], a: 0, why: 'E.g. $1/n^2$ for the triangle wave versus $1/n$ for the square.' },
  { topic: 'conv', q: 'The output of an LTI system is…', o: ['$x(t)\\ast h(t)$', '$x(t)h(t)$', '$x(t)+h(t)$', '$h(t)/x(t)$'], a: 0, why: 'Convolution of the input with the impulse response.' },
  { topic: 'conv', q: 'Convolution in time corresponds to…', o: ['multiplication in frequency', 'convolution in frequency', 'addition in frequency', 'differentiation'], a: 0, why: '$Y(\\omega)=X(\\omega)H(\\omega)$.' },
  { topic: 'conv', q: 'Convolving two equal rectangles gives…', o: ['a triangle', 'a rectangle', 'an exponential', 'an impulse'], a: 0, why: 'The overlap area rises then falls linearly.' },
  { topic: 'conv', q: 'A causal LTI system has an impulse response that is…', o: ['zero for $t<0$', 'even', 'periodic', 'nonzero for all $t$'], a: 0, why: 'The output cannot precede the input.' },
  { topic: 'sampling', q: 'The Nyquist rate is…', o: ['$2f_{max}$', '$f_{max}/2$', '$f_{max}$', '$4f_{max}$'], a: 0, why: 'Sampling slower causes aliasing.' },
  { topic: 'sampling', q: 'A 7 Hz sine sampled at 10 Hz appears at…', o: ['3 Hz', '7 Hz', '17 Hz', '0 Hz'], a: 0, why: '$|7-10|=3$ Hz.' },
  { topic: 'sampling', q: 'An anti-aliasing filter is…', o: ['a low-pass filter before the sampler', 'a high-pass filter after the DAC', 'a notch filter', 'an amplifier'], a: 0, why: 'It removes frequencies above $f_s/2$ beforehand.' },
]
const TOPICS = [['fourier', 'Fourier series', '01'], ['conv', 'Convolution & LTI', '02'], ['sampling', 'Sampling', '03']].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() { return <><Quiz course="signals-and-systems" bank={BANK} n={8} /><h3>Your mastery</h3><ProgressPanel course="signals-and-systems" topics={TOPICS} /></> }
