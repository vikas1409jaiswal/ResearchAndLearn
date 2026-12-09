import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  { topic: 'am', q: 'The bandwidth of an AM wave is…', o: ['$2f_m$', '$f_m$', '$f_c$', '$2f_c$'], a: 0, why: 'Upper and lower sidebands each extend $f_m$ from the carrier.' },
  { topic: 'am', q: 'At $\\mu=1$ the fraction of power in the sidebands is…', o: ['1/3', '1/2', '2/3', '1'], a: 0, why: '$\\mu^2/(2+\\mu^2)=1/3$.' },
  { topic: 'am', q: 'Over-modulation ($\\mu>1$) causes…', o: ['envelope distortion in an envelope detector', 'higher efficiency', 'narrower bandwidth', 'no change'], a: 0, why: 'The envelope $1+\\mu\\cos$ goes negative.' },
  { topic: 'am', q: 'Which part of an AM signal carries the information?', o: ['the sidebands', 'the carrier', 'both equally', 'neither'], a: 0, why: 'The carrier is a constant tone.' },
  { topic: 'fm', q: 'Carson’s rule for FM bandwidth is…', o: ['$2(\\beta+1)f_m$', '$2f_m$', '$\\beta f_m$', '$2\\beta f_c$'], a: 0, why: 'About 98 % of the power lies within it.' },
  { topic: 'fm', q: 'FM modulation index $\\beta$ equals…', o: ['$\\Delta f/f_m$', '$f_m/\\Delta f$', '$\\Delta f\\,f_m$', '$f_c/f_m$'], a: 0, why: 'Peak deviation over message frequency.' },
  { topic: 'fm', q: 'The amplitude of an FM signal is…', o: ['constant', 'proportional to the message', 'proportional to $\\beta$', 'zero on average'], a: 0, why: 'The message changes the frequency, not the amplitude.' },
  { topic: 'fm', q: 'Sideband amplitudes in single-tone FM are given by…', o: ['Bessel functions $J_n(\\beta)$', 'sinc functions', 'Gaussians', 'exponentials'], a: 0, why: '$s(t)=\\sum J_n(\\beta)\\cos[(\\omega_c+n\\omega_m)t]$.' },
  { topic: 'dig', q: 'BER of BPSK in AWGN is…', o: ['$Q(\\sqrt{2E_b/N_0})$', '$Q(E_b/N_0)$', '$e^{-E_b/N_0}$', '$\\tfrac12\\mathrm{erf}(E_b/N_0)$'], a: 0, why: 'Distance between antipodal points is $2\\sqrt{E_b}$.' },
  { topic: 'dig', q: 'QPSK compared with BPSK has…', o: ['the same BER vs $E_b/N_0$ but twice the bit rate per bandwidth', 'half the bit rate', 'a lower BER', 'a larger bandwidth'], a: 0, why: 'Two orthogonal BPSK streams on I and Q.' },
  { topic: 'dig', q: 'Increasing the constellation size at fixed energy…', o: ['increases bits/symbol but also errors', 'reduces errors', 'reduces bandwidth need only', 'does nothing'], a: 0, why: 'Points get closer together.' },
  { topic: 'dig', q: 'The Q-function gives…', o: ['the tail probability of a standard Gaussian', 'the quality factor', 'the signal power', 'the noise bandwidth'], a: 0, why: '$Q(x)=P(Z>x)$.' },
]
const TOPICS = [['am', 'AM', '01'], ['fm', 'FM', '02'], ['dig', 'Digital modulation', '03']].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() { return <><Quiz course="communication-systems" bank={BANK} n={8} /><h3>Your mastery</h3><ProgressPanel course="communication-systems" topics={TOPICS} /></> }
