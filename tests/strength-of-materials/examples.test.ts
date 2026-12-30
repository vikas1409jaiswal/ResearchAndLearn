// Spec 14, definition of done: the numbers in the lessons recomputed independently. Each expected value is worked
// by hand in the comment; the test checks that the lesson states it and that src/lib (where it has the equation)
// gives it too. Tolerances are about half of the last digit the lesson prints.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  bracketFrame,
  eulerLoad,
  holeKt,
  impactFactor,
  kirsch,
  lame,
  plasticRect,
  roundBar,
  secantStress,
} from '../../strength-of-materials/src/lib/failure.ts'
import { solveBeam } from '../../strength-of-materials/src/lib/beam.ts'
import {
  bredt,
  channel,
  curvedSection,
  hookStress,
  shaft,
  skewBending,
} from '../../strength-of-materials/src/lib/members.ts'
import {
  barsBetweenWalls,
  bulkModulus,
  hooke,
  necking,
  principalStresses,
  sharedLoad,
  shearModulus,
  traction,
  transformPlane,
} from '../../strength-of-materials/src/lib/stress.ts'
import { read } from '../support/courses.ts'
import { near } from '../support/near.ts'

function states(id: string, ...texts: string[]) {
  const lesson = read(`strength-of-materials/src/content/${id}.1.html`)
  for (const text of texts) assert.ok(lesson.includes(text), `${id} does not state ${text}`)
}

test('06: necking of the power law', () => {
  // 600·0.2^0.2 = 600·0.72478 = 434.9; ·e^-0.2 = 356.1; ·π·6² = 40.27 kN
  const n = necking({ E: 200000, K: 600, n: 0.2 })
  near([n.trueStress, n.engStress], [435, 356], 0.5)
  near((n.engStress * Math.PI * 36) / 1000, 40.3, 0.05)
  states('06', '=435$', '=356$', '40.3$ kN')
  // 800·0.25^0.25·e^-0.25 = 800·0.70711·0.77880 = 440.6
  near(necking({ E: 200000, K: 800, n: 0.25 }).engStress, 441, 0.5)
  states('06', '441 MPa')
})

test('14 and 01: principal stresses, a plane in space, a turned element', () => {
  // λ² − 20λ − 2400 = 0 → 60, −40
  near(principalStresses({ sx: 50, sy: -30, sz: 0, txy: 30, tyz: 0, tzx: 0 }), [60, 0, -40], 1e-9)
  states('14', '60, 0, −40 MPa')
  // t = (90, 30, −30)/√3: σn = 90/3 = 30, |t|² = 9900/3 = 3300, τ = √2400 = 48.99
  const d = 1 / Math.sqrt(3)
  const t = traction({ sx: 90, sy: 30, sz: -30, txy: 0, tyz: 0, tzx: 0 }, [d, d, d])
  near([t.normal, t.shear], [30, 49.0], 0.05)
  states('14', '49.0$ MPa')
  // centre 30, R = √(50² + 40²) = 64.03, θp = atan(0.8)/2 = 19.33°; at 25°: 30 + 50 cos50 + 40 sin50 = 92.78
  const m = transformPlane(80, -20, 40, (25 * Math.PI) / 180)
  near([m.s1, m.s2, (m.thetaP * 180) / Math.PI, m.sn, m.tn], [94.0, -34.0, 19.3, 92.8, -12.6], 0.05)
  states('01', '94.0', '-34.0', '19.3', '92.8', '-12.6')
})

test('15: strains and moduli', () => {
  // (120 − 0.3·60)/200000 = 510e-6, (60 − 36)/200000 = 120e-6, −0.3·180/200000 = −270e-6
  const h = hooke(120, 60, 0, 200000, 0.3)
  near([h.ex, h.ey, h.ez, h.volume], [510e-6, 120e-6, -270e-6, 360e-6], 1e-9)
  states('15', '=510$', '=120$', '=-270$', 'e=360$')
  // σx = σy = −100·0.3/0.7 = −42.86; εz = (−100 + 0.6·42.86)/200000 = −371e-6
  near(hooke(-42.857, -42.857, -100, 200000, 0.3).ez, -371e-6, 0.5e-6)
  states('15', '-42.9', '-371')
  // 70/2.66 = 26.32, 70/1.02 = 68.63; 200/160 − 1 = 0.25
  near([shearModulus(70, 0.33), bulkModulus(70, 0.33)], [26.3, 68.6], 0.05)
  near(shearModulus(200, 0.25), 80, 1e-9)
  states('15', '26.3 and 68.6 GPa', '0.25.')
})

test('07: bars between walls and core in a tube', () => {
  // f1 = 300/(600·200000) = 2.5e-6, f2 = 400/(900·70000) = 6.349e-6; N1 = 60·6.349/8.849 = 43.05 kN
  const bars = [
    { L: 300, A: 600, E: 200000, alpha: 12e-6 },
    { L: 400, A: 900, E: 70000, alpha: 23e-6 },
  ] as const
  const cold = barsBetweenWalls([...bars], { P: 60000, dT: 0, gap: 0 })
  near([cold.N1, cold.N2], [43000, -17000], 60)
  near([cold.s1, cold.s2], [71.7, -18.8], 0.06)
  // free = (12e-6·300 + 23e-6·400)·40 = 0.512 mm; N = −0.512/8.849e-6 = −57.86 kN; with 0.2 mm gap −35.26 kN
  near(barsBetweenWalls([...bars], { P: 0, dT: 40, gap: 0 }).N1, -57900, 50)
  near(barsBetweenWalls([...bars], { P: 0, dT: 40, gap: 0.2 }).N1, -35300, 50)
  states('07', '43.0', '-17.0', '-57.9', '-96.4', '-64.3', '-35.3')
  // AE = 1.2e8 and 0.99e8 N: 100·1.2/2.19 = 54.8 kN
  const s = sharedLoad(
    { P: 100000, dT: 0, L: 1000 },
    { A: 600, E: 200000, alpha: 12e-6 },
    { A: 900, E: 110000, alpha: 17e-6 },
  )
  near([s.core, s.tube], [54800, 45200], 50)
  states('07', '54.8 and 45.2 kN')
})

test('08: drive shaft, closed tube', () => {
  // 16·2e6/(π·60³) = 47.16; J = π·60⁴/32 = 1.2723e6; φ = 2e6·1500/(80000 J) = 0.02947 rad
  const s = shaft({ T: 2e6, D: 60, d: 0, L: 1500, G: 80000 })
  near(s.tauMax, 47.2, 0.05)
  near(s.twist, 0.0295, 0.00005)
  near((2000 * 2 * Math.PI * 1500) / 60 / 1000, 314, 0.5) // kW
  states('08', '47.2', '0.0295', '314 kW')
  // q = 1e6/(2·π·50²) = 63.66, τ = 31.8
  near(bredt({ T: 1e6, area: Math.PI * 2500, t: 2, dsOverT: (Math.PI * 100) / 2, G: 80000 }).tau, 31.8, 0.05)
  states('08', '31.8', '1875')
  // square tube: q = 1e6/(2·60²) = 138.9, τ = q/3 = 46.3
  near(bredt({ T: 1e6, area: 3600, t: 3, dsOverT: 80, G: 80000 }).tau, 46.3, 0.05)
  states('08', '46.3 MPa')
})

test('09: tilted moment on 80 x 160', () => {
  // Iz = 80·160³/12 = 27.31e6, Iy = 160·80³/12 = 6.827e6; 50.7 + 58.6 = 109.3; tanβ = 4 tan30 → 66.6°
  const s = skewBending(20e6, Math.PI / 6, (80 * 160 ** 3) / 12, (160 * 80 ** 3) / 12)
  near(Math.abs(s.stress(80, -40)), 109, 0.5)
  near((s.neutral * 180) / Math.PI, 66.6, 0.05)
  states('09', '58.6', '109$ MPa', String.raw`66.6^\circ`)
})

test('10: the lab channel', () => {
  // e = 3·86²·12/(148·8 + 6·86·12) = 266256/7376 = 36.10; I = 13.46e6; flange 113.4, web 146.0 N/mm
  const c = channel(86, 148, 12, 8)
  near(c.e, 36.1, 0.05)
  near(c.I / 1e6, 13.46, 0.005)
  near([c.flangeFlow(20000, 86), c.webFlow(20000, 0)], [113, 146], 0.5)
  states('10', '36.1', '722', '13.46', '113 N/mm', '146 N/mm', '18.2')
  // b = h, tf = tw: e = 3b/7 = 42.86
  near(channel(100, 100, 5, 5).e, 42.9, 0.05)
  states('10', '42.9 mm')
})

test('02: two loads, and an off-centre load', () => {
  // 20·216/(48·20000) = 4.5 mm; 5·10·1296/(384·20000) = 8.44 mm
  const b = solveBeam({ support: 'ss', P: 20, a: 3, w: 10, L: 6, EI: 20000 })
  near(-b.deflection(3) * 1000, 12.9, 0.05)
  // EI y(2) = 13.33·8/6 − 44.44·2 = −71.11 → −3.56 mm
  near(solveBeam({ support: 'ss', P: 20, a: 2, w: 0, L: 6, EI: 20000 }).deflection(2) * 1000, -3.56, 0.005)
  states('02', '12.9', '-3.56')
})

test('16: crane hook and curved rectangle', () => {
  // A = 1800, rc = 40 + 60·80/180 = 66.67; ∫dA/r = (160/3) ln2.5 − 20 = 28.87 → R = 62.35, e = 4.32
  // σ = P R (rc − r)/(A e r): inside 107.0, outside −53.5. Straight: 11.1 + 1.333e6·26.67/520000 = 79.5
  const s = curvedSection(40, 60, 40, 20)
  near([s.A, s.rc, s.R, s.e], [1800, 66.67, 62.35, 4.32], 0.005)
  near(hookStress(s, 20000, 40).curved, 107, 0.5)
  near(hookStress(s, 20000, 100).curved, -53.5, 0.05)
  near(hookStress(s, 20000, 40).straight, 79.5, 0.05)
  states('16', '62.35', '4.32', '107', '-53.5', '79.5')
  // R = 50/ln2 = 72.13, e = 2.87; σi = 1e6·22.13/(2000·2.865·50) = 77.3; σo = −48.6
  const r = curvedSection(50, 50, 40, 40)
  const at = (radius: number) => (1e6 * (r.R - radius)) / (r.A * r.e * radius)
  near([at(50), at(100)], [77.3, -48.6], 0.05)
  states('16', '77.3', '-48.6')
})

test('16, limits: the stated difference from the straight beam at r_c = 5 h', () => {
  // h = 1, b = 1, rc = 5: R = 1/ln(5.5/4.5) = 4.98329, e = 0.016711.
  // Inner stress per unit M = (R − 4.5)/(e·4.5) = 6.427 against 6 for a straight beam: 7.1 % more.
  const s = curvedSection(4.5, 1, 1, 1)
  const excess = (s.R - 4.5) / (s.A * s.e * 4.5) / 6 - 1
  near(excess, 0.071, 0.0005)
  const lesson = read('strength-of-materials/src/content/16.1.html')
  const stated = lesson.match(/about (\d+(?:\.\d+)?) % when \$r_c\$ is five times the depth/)
  assert.ok(stated, 'the sentence has changed: check the new number by hand')
  near(Number(stated[1]) / 100, 0.071, 0.005, `the lesson says ${stated[1]} %, the difference is 7.1 %`)
})

test('11: bracket, eccentric column, shaft', () => {
  // N = 30 kN, M = F L = 1.2 kN·m, T = F a = 0.9 kN·m, D = 50: σ = 15.3 + 97.8, τ = 36.7
  const s = roundBar(30000, 1.2e6, 0.9e6, 50)
  near([s.sx, s.s1, s.tresca, s.mises], [113, 124, 135, 130], 0.5)
  near(s.txy, 36.7, 0.05)
  near([300 / s.tresca, 300 / s.mises], [2.23, 2.31], 0.005)
  states('11', '36.7', '124', '135 MPa', '2.23', '130 MPa', '2.31')
  // 500 kN/60000 mm² = 8.33; 6·60/300 = 1.2: −18.33 and +1.67
  states('11', '-18.3', '+1.67')
  const shaftStress = roundBar(0, 1e6, 1e6, 50)
  near([shaftStress.mises, shaftStress.tresca], [108, 115], 0.5)
  states('11', '108 MPa', '115 MPa')
})

test('11: the smaller principal stress of the bracket', () => {
  // σ = 15.279 + 97.785 = 113.064, τ = 36.669; R = √(56.532² + 36.669²) = 67.383; σ2 = 56.532 − 67.383 = −10.85
  near(roundBar(30000, 1.2e6, 0.9e6, 50).s2, -10.851, 0.001)
  const lesson = read('strength-of-materials/src/content/11.1.html')
  const stated = lesson.match(/\\sigma_\{1,2\}=124,\\ (-\d+\.\d+)\$/)
  assert.ok(stated)
  near(Number(stated[1]), -10.851, 0.05, 'σ2 as printed')
})

test('05: thin tank and thick cylinder', () => {
  near([(2 * 500) / 8, (2 * 500) / 16], [125, 62.5], 1e-9)
  // A = 20·100²/(160² − 100²) = 12.82; B = 20·1e4·25600/15600 = 3.282e5
  const c = lame(20, 0, 100, 160)
  near(c.A, 12.82, 0.005)
  near(c.B, 3.28e5, 500)
  near([c.hoop(100), c.hoop(160)], [45.6, 25.6], 0.05)
  near(lame(30, 0, 100, 200).hoop(100), 50, 1e-9)
  states('05', '12.82', '45.6', '25.6', '33.3', '50 MPa')
})

test('13: finite width, across the hole, biaxial and shear', () => {
  // Kt(0.2) = 3 − 0.628 + 0.1467 − 0.0122 = 2.506; Kt(0.5) = 2.156
  near([holeKt(0.2), holeKt(0.5)], [2.51, 2.16], 0.005)
  // 1 + q/2 + 3q²/2 at θ = 90°: q = 1/4 → 1.219, q = 1/9 → 1.074
  near(kirsch(1, 1, 2, Math.PI / 2).sx, 1.22, 0.005)
  near(kirsch(1, 1, 3, Math.PI / 2).sx, 1.07, 0.005)
  // equal biaxial: 3σ − σ = 2σ. Pure shear: tension at 45° and compression at −45° give 4τ
  near(kirsch(100, 1, 1, Math.PI / 2).st + kirsch(100, 1, 1, 0).st, 200, 1e-9)
  near(kirsch(50, 1, 1, Math.PI / 2).st + kirsch(-50, 1, 1, 0).st, 200, 1e-9)
  states('13', '2.51', '251 MPa', '1.22', '216 MPa', '1.07')
})

test('12: bent frame and falling weight', () => {
  // δv = 2·(1.5³/3 + 1.5²·2)/2000 = 5.625 mm; δh = 2·1.5·2²/(2·2000) = 3 mm; n = 1 + √(1 + 100/5.625) = 5.33
  const f = bracketFrame(2, 0, 2, 1.5, 2000)
  near([f.down * 1000, f.across * 1000], [5.63, 3.0], 0.006)
  near(impactFactor(0.05, f.down), 5.33, 0.005)
  near(impactFactor(0.05, f.down) * f.down * 1000, 30, 0.05)
  states('12', '5.63', '3.00', '5.33', '30$ mm')
  // 981 N on 100 N/mm: δst = 9.81, n = 2.742, δmax = 26.9
  near(impactFactor(10, 9.81) * 9.81, 26.9, 0.05)
  near(impactFactor(100, 2), 11.0, 0.05)
  states('12', '26.9 mm', '11.0.')
})

test('03: slender rod', () => {
  // I = π·40⁴/64 = 125664; Pcr = π²·200000·I/2000² = 62.0 kN
  const I = (Math.PI * 40 ** 4) / 64
  near(eulerLoad(200000, I, 2000, 'pp') / 1000, 62.0, 0.05)
  near(eulerLoad(200000, I, 2000, 'fc') / 1000, 15.5, 0.05)
  near(eulerLoad(200000, I, 2000, 'ff') / 1000, 248, 0.5)
  near(eulerLoad(200000, (50 * 30 ** 3) / 12, 2000, 'pp') / 1000, 55.5, 0.05)
  // A = 1256.6, r = 10, c = 20, e = 2: 31.83·(1 + 0.4·3.286) = 73.7
  const rod = { A: Math.PI * 400, r: 10, c: 20, e: 2, Le: 2000, E: 200000 }
  near(secantStress(40000, rod), 73.7, 0.05)
  states('03', '62.0', '73.7', '15.5 kN', '248 kN', '55.5 kN')
})

test('03: the secant of the eccentric rod', () => {
  // kL/2 = 1000·√(40000/(200000·125664)) = 1.26157; cos = sin(π/2 − 1.26157) = sin 0.30923 = 0.30433;
  // sec = 3.286
  const lesson = read('strength-of-materials/src/content/03.1.html')
  const stated = lesson.match(/\\sec\(kL\/2\)=(\d+\.\d+)/)
  assert.ok(stated)
  near(Number(stated[1]), 3.286, 0.005, 'sec(kL/2) as printed')
})

test('17: plastic moments and the elastic core', () => {
  // 250·60·120²/6 = 36 kN·m, /4 = 54 kN·m; Pp = 4·54/2 = 108 kN
  const p = plasticRect(60, 120, 250)
  near([p.My / 1e6, p.Mp / 1e6, (4 * p.Mp) / 2000 / 1000], [36, 54, 108], 1e-9)
  states('17', 'M_y=36', 'M_p=54', '108$ kN')
  // c² = 3(h²/4 − 1.25 h²/6) = h²/8 → c = 0.354 h
  const q = plasticRect(10, 100, 200)
  near(q.core(1.25 * q.My) / 100, 0.354, 0.0005)
  // 300·40·80²/4 = 19.2 kN·m
  near(plasticRect(40, 80, 300).Mp / 1e6, 19.2, 1e-9)
  states('17', '0.354h', '19.2 kN')
})
