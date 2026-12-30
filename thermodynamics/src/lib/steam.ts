/**
 * Water and steam by IAPWS-IF97: the saturation line, region 1 (liquid) and region 2 (vapour). Above 350 °C the
 * saturated properties, which belong to region 3, are interpolated from the steam tables.
 * Valid for superheated steam below 16.5 MPa, and above that only beyond the boundary of region 2.
 */
const N = [
  0.11670521452767e4, -0.72421316703206e6, -0.17073846940092e2, 0.1202082470247e5, -0.32325550322333e7,
  0.1491510861353e2, -0.48232657361591e4, 0.40511340542057e6, -0.23855557567849, 0.65017534844798e3,
]
/** Saturation temperature (°C) at pressure p (MPa). */
export function Tsat(p: number): number {
  const b = Math.pow(p, 0.25),
    E = b * b + N[2] * b + N[5],
    F = N[0] * b * b + N[3] * b + N[6],
    G = N[1] * b * b + N[4] * b + N[7]
  const D = (2 * G) / (-F - Math.sqrt(F * F - 4 * E * G))
  return (N[9] + D - Math.sqrt((N[9] + D) ** 2 - 4 * (N[8] + N[9] * D))) / 2 - 273.15
}
/** Saturation pressure (MPa) at T (°C). */
export function Psat(Tc: number): number {
  const T = Tc + 273.15,
    th = T + N[8] / (T - N[9]),
    A = th * th + N[0] * th + N[1],
    B = N[2] * th * th + N[3] * th + N[4],
    C = N[5] * th * th + N[6] * th + N[7]
  return Math.pow((2 * C) / (-B + Math.sqrt(B * B - 4 * A * C)), 4)
}
// Gas constant of water, kJ/(kg K)
const R = 0.461526
// [I, J, n] of region 1 and region 2, [J, n] of the ideal-gas part of region 2
const R1 = [
  [0, -2, 0.14632971213167],
  [0, -1, -0.84548187169114],
  [0, 0, -0.3756360367204e1],
  [0, 1, 0.33855169168385e1],
  [0, 2, -0.95791963387872],
  [0, 3, 0.15772038513228],
  [0, 4, -0.16616417199501e-1],
  [0, 5, 0.81214629983568e-3],
  [1, -9, 0.28319080123804e-3],
  [1, -7, -0.60706301565874e-3],
  [1, -1, -0.18990068218419e-1],
  [1, 0, -0.32529748770505e-1],
  [1, 1, -0.21841717175414e-1],
  [1, 3, -0.5283835796993e-4],
  [2, -3, -0.47184321073267e-3],
  [2, 0, -0.30001780793026e-3],
  [2, 1, 0.47661393906987e-4],
  [2, 3, -0.44141845330846e-5],
  [2, 17, -0.72694996297594e-15],
  [3, -4, -0.31679644845054e-4],
  [3, 0, -0.28270797985312e-5],
  [3, 6, -0.85205128120103e-9],
  [4, -5, -0.22425281908e-5],
  [4, -2, -0.65171222895601e-6],
  [4, 10, -0.14341729937924e-12],
  [5, -8, -0.40516996860117e-6],
  [8, -11, -0.12734301741641e-8],
  [8, -6, -0.17424871230634e-9],
  [21, -29, -0.68762131295531e-18],
  [23, -31, 0.14478307828521e-19],
  [29, -38, 0.26335781662795e-22],
  [30, -39, -0.11947622640071e-22],
  [31, -40, 0.18228094581404e-23],
  [32, -41, -0.93537087292458e-25],
]
const IDEAL = [
  [0, -0.96927686500217e1],
  [1, 0.10086655968018e2],
  [-5, -0.5608791128302e-2],
  [-4, 0.71452738081455e-1],
  [-3, -0.40710498223928],
  [-2, 0.14240819171444e1],
  [-1, -0.4383951131945e1],
  [2, -0.28408632460772],
  [3, 0.21268463753307e-1],
]
const R2 = [
  [1, 0, -0.17731742473213e-2],
  [1, 1, -0.17834862292358e-1],
  [1, 2, -0.45996013696365e-1],
  [1, 3, -0.57581259083432e-1],
  [1, 6, -0.5032527872793e-1],
  [2, 1, -0.33032641670203e-4],
  [2, 2, -0.18948987516315e-3],
  [2, 4, -0.39392777243355e-2],
  [2, 7, -0.43797295650573e-1],
  [2, 36, -0.26674547914087e-4],
  [3, 0, 0.20481737692309e-7],
  [3, 1, 0.43870667284435e-6],
  [3, 3, -0.3227767723857e-4],
  [3, 6, -0.15033924542148e-2],
  [3, 35, -0.40668253562649e-1],
  [4, 1, -0.78847309559367e-9],
  [4, 2, 0.12790717852285e-7],
  [4, 3, 0.48225372718507e-6],
  [5, 7, 0.22922076337661e-5],
  [6, 3, -0.16714766451061e-10],
  [6, 16, -0.21171472321355e-2],
  [6, 35, -0.23895741934104e2],
  [7, 0, -0.5905956432427e-17],
  [7, 11, -0.12621808899101e-5],
  [7, 25, -0.38946842435739e-1],
  [8, 8, 0.11256211360459e-10],
  [8, 36, -0.82311340897998e1],
  [9, 13, 0.19809712802088e-7],
  [10, 4, 0.10406965210174e-18],
  [10, 10, -0.10234747095929e-12],
  [10, 14, -0.10018179379511e-8],
  [16, 29, -0.80882908646985e-10],
  [16, 50, 0.10693031879409],
  [18, 57, -0.33662250574171],
  [20, 20, 0.89185845355421e-24],
  [20, 35, 0.30629316876232e-12],
  [20, 48, -0.42002467698208e-5],
  [21, 21, -0.59056029685639e-25],
  [22, 53, 0.37826947613457e-5],
  [23, 39, -0.12768608934681e-14],
  [24, 26, 0.73087610595061e-28],
  [24, 40, 0.55414715350778e-16],
  [24, 58, -0.9436970724121e-6],
]

/** h (kJ/kg), s (kJ/(kg K)) and v (m³/kg) of liquid water at p (MPa) and T (°C): region 1. */
export function liquid(p: number, T: number) {
  const K = T + 273.15,
    a = 7.1 - p / 16.53,
    tau = 1386 / K,
    b = tau - 1.222
  let g = 0,
    gt = 0,
    gp = 0
  for (const [I, J, n] of R1) {
    g += n * a ** I * b ** J
    gt += n * a ** I * J * b ** (J - 1)
    gp -= n * I * a ** (I - 1) * b ** J
  }
  // R in kJ and p in MPa: the 1000 makes m³/kg
  return { h: R * K * tau * gt, s: R * (tau * gt - g), v: (R * K * gp) / 16530 }
}
/** h and s of steam at p (MPa) and T (°C) by the region 2 equation. */
export function vapour(p: number, T: number) {
  const K = T + 273.15,
    tau = 540 / K,
    b = tau - 0.5
  let g = Math.log(p),
    gt = 0,
    pgp = 1
  for (const [J, n] of IDEAL) {
    g += n * tau ** J
    gt += n * J * tau ** (J - 1)
  }
  for (const [I, J, n] of R2) {
    g += n * p ** I * b ** J
    gt += n * p ** I * J * b ** (J - 1)
    pgp += n * I * p ** I * b ** J
  }
  return { h: R * K * tau * gt, s: R * (tau * gt - g), v: (R * K * pgp) / (1000 * p) }
}

/** Critical temperature of water, °C. */
export const TCRIT = 373.946
// Saturation above 350 °C from the steam tables: [T, hf, hg, sf, sg]
const NEAR_CRITICAL = [
  [350, 1670.9, 2563.6, 3.7788, 5.2114],
  [355, 1712.7, 2525.7, 3.8423, 5.1365],
  [360, 1761.7, 2481.5, 3.9167, 5.0536],
  [365, 1817.8, 2422.9, 4.001, 4.9493],
  [370, 1892.6, 2333.5, 4.1142, 4.8012],
  [373, 1981.0, 2224.0, 4.2475, 4.6343],
  [TCRIT, 2087.5, 2087.5, 4.412, 4.412],
]
type Phase = 'f' | 'g'
function saturated(T: number, phase: Phase) {
  if (T <= 350) return phase === 'f' ? liquid(Psat(T), T) : vapour(Psat(T), T)
  const t = Math.min(T, TCRIT)
  const i = Math.max(
    1,
    NEAR_CRITICAL.findIndex((row) => row[0] >= t),
  )
  const [a, b] = [NEAR_CRITICAL[i - 1], NEAR_CRITICAL[i]]
  // The properties approach the critical point as a square root of the distance from it
  const u = (x: number) => Math.sqrt(Math.max(TCRIT - x, 0))
  const f = i === NEAR_CRITICAL.length - 1 ? (u(a[0]) - u(t)) / u(a[0]) : (t - a[0]) / (b[0] - a[0])
  const mix = (k: number) => a[k] + (b[k] - a[k]) * f
  return phase === 'f' ? { h: mix(1), s: mix(3) } : { h: mix(2), s: mix(4) }
}
/** Saturated liquid and vapour at T (°C); the liquid at 0 °C is the zero point. */
export const hf = (T: number) => Math.max(0, saturated(T, 'f').h)
export const sf = (T: number) => Math.max(0, saturated(T, 'f').s)
export const hg = (T: number) => saturated(T, 'g').h
export const sg = (T: number) => saturated(T, 'g').s
export const hfg = (T: number) => (T >= TCRIT ? 0 : hg(T) - hf(T))
export const sfg = (T: number) => (T >= TCRIT ? 0 : sg(T) - sf(T))

/** Superheated steam at (p MPa, T °C) → h, s. Below saturation it is the saturated vapour. */
export function superheat(p: number, T: number) {
  const Ts = Tsat(p)
  if (T <= Ts + 1e-9) return { h: hg(Ts), s: sg(Ts) }
  return vapour(p, T)
}
/** Mean cp of superheated steam at p (MPa) over the first 180 K above saturation, kJ/(kg K). */
export function cpSteam(p: number) {
  const Ts = Tsat(p)
  return (superheat(p, Ts + 180).h - hg(Ts)) / 180
}

/** Temperature (°C) of superheated steam at p (MPa) with a given h or s, up to 900 °C. */
export function steamT(p: number, key: 'h' | 's', value: number) {
  let lo = Tsat(p),
    hi = 900
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2
    if (superheat(p, mid)[key] < value) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}
