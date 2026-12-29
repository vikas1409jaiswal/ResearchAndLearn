import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  {
    topic: 'fourier',
    q: 'A square wave contains…',
    o: ['odd harmonics only', 'even harmonics only', 'all harmonics', 'a DC term only'],
    a: 0,
    why: 'Half-wave symmetry kills the even harmonics: $b_n=4/(\\pi n)$ for odd $n$.',
  },
  {
    topic: 'fourier',
    q: 'The Gibbs phenomenon is…',
    o: ['a ~9 % overshoot at a jump that persists as terms are added', 'aliasing', 'noise', 'leakage'],
    a: 0,
    why: 'The overshoot narrows but does not shrink.',
  },
  {
    topic: 'fourier',
    q: 'Smooth signals have Fourier coefficients that…',
    o: ['decay quickly', 'decay slowly', 'are constant', 'grow'],
    a: 0,
    why: 'E.g. $1/n^2$ for the triangle wave versus $1/n$ for the square.',
  },
  {
    topic: 'conv',
    q: 'The output of an LTI system is…',
    o: ['$x(t)\\ast h(t)$', '$x(t)h(t)$', '$x(t)+h(t)$', '$h(t)/x(t)$'],
    a: 0,
    why: 'Convolution of the input with the impulse response.',
  },
  {
    topic: 'conv',
    q: 'Convolution in time corresponds to…',
    o: [
      'multiplication in frequency',
      'convolution in frequency',
      'addition in frequency',
      'differentiation',
    ],
    a: 0,
    why: '$Y(\\omega)=X(\\omega)H(\\omega)$.',
  },
  {
    topic: 'conv',
    q: 'Convolving two equal rectangles gives…',
    o: ['a triangle', 'a rectangle', 'an exponential', 'an impulse'],
    a: 0,
    why: 'The overlap area rises then falls linearly.',
  },
  {
    topic: 'conv',
    q: 'A causal LTI system has an impulse response that is…',
    o: ['zero for $t<0$', 'even', 'periodic', 'nonzero for all $t$'],
    a: 0,
    why: 'The output cannot precede the input.',
  },
  {
    topic: 'sampling',
    q: 'The Nyquist rate is…',
    o: ['$2f_{max}$', '$f_{max}/2$', '$f_{max}$', '$4f_{max}$'],
    a: 0,
    why: 'Sampling slower causes aliasing.',
  },
  {
    topic: 'sampling',
    q: 'A 7 Hz sine sampled at 10 Hz appears at…',
    o: ['3 Hz', '7 Hz', '17 Hz', '0 Hz'],
    a: 0,
    why: '$|7-10|=3$ Hz.',
  },
  {
    topic: 'sampling',
    q: 'An anti-aliasing filter is…',
    o: [
      'a low-pass filter before the sampler',
      'a high-pass filter after the DAC',
      'a notch filter',
      'an amplifier',
    ],
    a: 0,
    why: 'It removes frequencies above $f_s/2$ beforehand.',
  },
  {
    topic: 'basic',
    q: 'The signal $x(2t-4)$ is $x(t)$…',
    o: [
      'compressed by 2 and delayed by 2',
      'stretched by 2 and delayed by 4',
      'compressed by 2 and advanced by 4',
      'delayed by 4 only',
    ],
    a: 0,
    why: '$x(2(t-2))$.',
  },
  {
    topic: 'basic',
    q: 'The odd part of $x(t)$ is…',
    o: ['$\\tfrac12[x(t)-x(-t)]$', '$\\tfrac12[x(t)+x(-t)]$', '$x(t)-x(-t)$', '$x(-t)$'],
    a: 0,
    why: 'It satisfies $x_o(-t)=-x_o(t)$.',
  },
  {
    topic: 'basic',
    q: 'A causal DT system $y[n]=0.5y[n-1]+x[n]$ is…',
    o: ['stable', 'unstable', 'non-causal', 'time-varying'],
    a: 0,
    why: 'Pole at $z=0.5$ is inside the unit circle.',
  },
  {
    topic: 'basic',
    q: 'The Fourier transform of a time-compressed signal $x(2t)$ is…',
    o: ['$\\tfrac12X(f/2)$ (wider)', '$2X(2f)$ (narrower)', '$X(f)$', '$X(f)e^{-j2\\pi f}$'],
    a: 0,
    why: 'Compression in time spreads the spectrum.',
  },
  {
    topic: 'basic',
    q: 'The transform of a rectangular pulse is…',
    o: ['a sinc function', 'a Gaussian', 'an impulse', 'a rectangle'],
    a: 0,
    why: '$T\\,\\mathrm{sinc}(fT)$.',
  },
  {
    topic: 'basic',
    q: 'A time shift of $t_0$ changes the Fourier transform by…',
    o: ['a phase factor $e^{-j2\\pi ft_0}$', 'its magnitude', 'nothing', 'its bandwidth'],
    a: 0,
    why: 'Magnitude is unchanged.',
  },
  {
    topic: 'basic',
    q: 'The group delay of an LTI system is…',
    o: ['$-d\\angle H/d\\omega$', '$\\angle H/\\omega$', '$|H|$', '$d|H|/d\\omega$'],
    a: 0,
    why: 'Derivative of the phase.',
  },
  {
    topic: 'basic',
    q: 'An FIR approximation to an ideal low-pass filter shows…',
    o: ['Gibbs ripple at the band edge', 'no ripple', 'a perfect brick wall', 'an infinite impulse response'],
    a: 0,
    why: 'Truncating the sinc leaves 9 % overshoot with a rectangular window.',
  },
  {
    topic: 'basic',
    q: 'AM with $\\mu>1$ causes…',
    o: [
      'over-modulation and envelope distortion',
      'a narrower bandwidth',
      'carrier suppression',
      'a larger SNR',
    ],
    a: 0,
    why: 'The envelope $1+\\mu m(t)$ becomes negative.',
  },
  {
    topic: 'basic',
    q: 'Bandwidth of an AM signal with a message of bandwidth $f_m$ is…',
    o: ['$2f_m$', '$f_m$', '$f_c$', '$4f_m$'],
    a: 0,
    why: 'Two sidebands, upper and lower.',
  },
  {
    topic: 'basic',
    q: 'A causal system is stable if all poles of $H(s)$ lie in…',
    o: ['the left half-plane', 'the right half-plane', 'the $j\\omega$ axis', 'the unit circle'],
    a: 0,
    why: '$e^{\\sigma t}$ decays only if $\\sigma<0$.',
  },
  {
    topic: 'basic',
    q: 'A causal DT system is stable if all poles of $H(z)$ lie…',
    o: ['inside the unit circle', 'outside the unit circle', 'on the real axis', 'in the left half-plane'],
    a: 0,
    why: '$r^n$ decays only if $r<1$.',
  },
  {
    topic: 'basic',
    q: 'The frequency response of a DT system is $H(z)$ evaluated on…',
    o: ['the unit circle', 'the real axis', 'the imaginary axis', 'the origin'],
    a: 0,
    why: '$z=e^{j\\omega}$.',
  },
]
const TOPICS = [
  ['basic', 'Transforms & system analysis', '06'],
  ['conv', 'Convolution & LTI', '02'],
  ['fourier', 'Fourier series', '01'],
  ['sampling', 'Sampling', '03'],
].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() {
  return (
    <>
      <Quiz course="signals-and-systems" bank={BANK} n={8} />
      <h3>Your mastery</h3>
      <ProgressPanel course="signals-and-systems" topics={TOPICS} />
    </>
  )
}
