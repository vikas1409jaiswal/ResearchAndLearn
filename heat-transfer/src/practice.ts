// The questions of Heat Transfer: numeric problems with drawn values, several-choice and step-order questions,
// and the concept quiz. All values are in the units named in the statement.
import type { ChoiceQuestion, NumericProblem, OrderQuestion, Question, Values } from '@shared/practice/types'
import { heatLoss } from './lib/radial'
import { QUIZ } from './quiz'

/** Four significant figures, as shown in a solution. */
const f = (x: number) => String(Number(x.toPrecision(4)))
const SIGMA = 5.67e-8

// Lesson 01: composite wall

const wallResistance = (v: Values) => 1 / v.hi + v.L1 / 100 / v.k1 + v.L2 / 100 / v.k2 + 1 / v.ho
const wallText = (v: Values) =>
  `A wall has ${v.L1} cm of brick ($k=${v.k1}$ W/m·K) and ${v.L2} cm of insulation ($k=${v.k2}$ W/m·K). The inside air is at ${v.Ti} °C with $h_i=${v.hi}$ W/m²·K, the outside air at ${v.To} °C with $h_o=${v.ho}$ W/m²·K.`
const WALL: NumericProblem['ranges'] = {
  L1: [10, 30, 1],
  k1: [0.5, 1.2, 0.1],
  L2: [2, 10, 1],
  k2: [0.03, 0.06, 0.005],
  hi: [5, 15, 1],
  ho: [15, 40, 5],
  Ti: [20, 30, 1],
  To: [-10, 5, 1],
}

// Lesson 03: transient cooling of a small aluminium sphere

const ALUMINIUM = { rho: 2700, c: 900, k: 205 }
const timeConstant = (v: Values) => (ALUMINIUM.rho * ALUMINIUM.c * (v.r / 1000)) / (3 * v.h)

// Lesson 09: air over a flat plate

const AIR = { k: 0.026, nu: 1.6e-5, alpha: 2.25e-5, Pr: 0.71 }
const plateRe = (v: Values) => (v.U * v.L) / AIR.nu

const numeric: NumericProblem[] = [
  {
    kind: 'numeric',
    id: 'n-wall-flux',
    lesson: '01',
    marks: 2,
    ranges: WALL,
    text: (v) => `${wallText(v)} Find the heat flux through the wall.`,
    answer: (v) => (v.Ti - v.To) / wallResistance(v),
    unit: 'W/m²',
    solution: (v) => [
      `The resistances are in series: $\\sum R = \\dfrac1{h_i}+\\dfrac{L_1}{k_1}+\\dfrac{L_2}{k_2}+\\dfrac1{h_o} = ${f(wallResistance(v))}$ m²·K/W.`,
      `$q'' = \\Delta T/\\sum R = ${v.Ti - v.To}/${f(wallResistance(v))} = ${f((v.Ti - v.To) / wallResistance(v))}$ W/m².`,
    ],
    mistakes: [
      {
        answer: (v) => (v.Ti - v.To) / (v.L1 / 100 / v.k1 + v.L2 / 100 / v.k2),
        hint: 'You left out the two air films: each adds a resistance 1/h.',
      },
    ],
  },
  {
    kind: 'numeric',
    id: 'n-wall-surface',
    lesson: '01',
    marks: 2,
    ranges: WALL,
    text: (v) => `${wallText(v)} Find the temperature of the inside surface of the wall.`,
    answer: (v) => v.Ti - (v.Ti - v.To) / wallResistance(v) / v.hi,
    unit: '°C',
    solution: (v) => {
      const q = (v.Ti - v.To) / wallResistance(v)
      return [
        `$\\sum R = ${f(wallResistance(v))}$ m²·K/W, so $q'' = ${f(q)}$ W/m².`,
        `The drop across the inside film is $q''/h_i = ${f(q / v.hi)}$ K, so $T_s = ${v.Ti} - ${f(q / v.hi)} = ${f(v.Ti - q / v.hi)}$ °C.`,
      ]
    },
    mistakes: [
      {
        answer: (v) => v.To + (v.Ti - v.To) / wallResistance(v) / v.ho,
        hint: 'That is the outside surface.',
      },
    ],
  },

  // Lesson 07: radial conduction
  {
    kind: 'numeric',
    id: 'n-critical-radius',
    lesson: '07',
    marks: 1,
    ranges: { k: [0.05, 0.5, 0.01], h: [5, 25, 1] },
    text: (v) =>
      `A small sphere is covered with insulation of $k=${v.k}$ W/m·K in air with $h=${v.h}$ W/m²·K. Find the critical radius of insulation.`,
    answer: (v) => (2000 * v.k) / v.h,
    unit: 'mm',
    solution: (v) => [
      `For a sphere $r_c = 2k/h = 2\\times${v.k}/${v.h} = ${f((2 * v.k) / v.h)}$ m $= ${f((2000 * v.k) / v.h)}$ mm.`,
    ],
    mistakes: [
      { answer: (v) => (1000 * v.k) / v.h, hint: 'k/h is for a cylinder. A sphere has twice that radius.' },
    ],
  },
  {
    kind: 'numeric',
    id: 'n-pipe-loss',
    lesson: '07',
    marks: 2,
    ranges: { r1: [20, 50, 5], t: [10, 60, 5], k: [0.05, 0.1, 0.01], h: [5, 10, 1], dT: [50, 200, 10] },
    text: (v) =>
      `A pipe of outer radius ${v.r1} mm is covered with ${v.t} mm of insulation, $k=${v.k}$ W/m·K. The pipe surface is ${v.dT} K hotter than the air, and $h=${v.h}$ W/m²·K. Find the heat lost per metre of pipe.`,
    answer: (v) =>
      heatLoss({ shape: 'cylinder', r1: v.r1 / 1000, r2: (v.r1 + v.t) / 1000, k: v.k, h: v.h, dT: v.dT }),
    unit: 'W/m',
    solution: (v) => {
      const r2 = (v.r1 + v.t) / 1000
      const cond = Math.log((v.r1 + v.t) / v.r1) / (2 * Math.PI * v.k)
      const conv = 1 / (v.h * 2 * Math.PI * r2)
      return [
        `$R' = \\dfrac{\\ln(r_2/r_1)}{2\\pi k} + \\dfrac1{2\\pi r_2 h} = ${f(cond)} + ${f(conv)} = ${f(cond + conv)}$ m·K/W.`,
        `$q' = \\Delta T/R' = ${v.dT}/${f(cond + conv)} = ${f(v.dT / (cond + conv))}$ W/m.`,
      ]
    },
    mistakes: [
      {
        answer: (v) => v.dT / (Math.log((v.r1 + v.t) / v.r1) / (2 * Math.PI * v.k)),
        hint: 'You left out the convection resistance of the outer surface.',
      },
    ],
  },

  // Lesson 08: internal generation
  {
    kind: 'numeric',
    id: 'n-wall-generation',
    lesson: '08',
    marks: 2,
    ranges: { q: [0.2, 2, 0.1], L: [10, 40, 5], h: [200, 1000, 100], Tf: [20, 40, 5] },
    text: (v) =>
      `A plane wall of thickness ${2 * v.L} mm generates ${v.q} MW/m³ and is cooled on both faces by fluid at ${v.Tf} °C with $h=${v.h}$ W/m²·K. Find the temperature of its surfaces.`,
    answer: (v) => v.Tf + (v.q * 1e6 * (v.L / 1000)) / v.h,
    unit: '°C',
    solution: (v) => [
      `Each face carries away the heat made in half the wall, so $\\dot qL = h(T_s-T_\\infty)$ with $L=${v.L}$ mm, the half thickness.`,
      `$T_s = ${v.Tf} + ${v.q}\\times10^6\\times${v.L / 1000}/${v.h} = ${f(v.Tf + (v.q * 1e3 * v.L) / v.h)}$ °C.`,
    ],
    mistakes: [
      {
        answer: (v) => v.Tf + (v.q * 1e6 * ((2 * v.L) / 1000)) / v.h,
        hint: 'L is the half thickness: each face removes the heat of only half the wall.',
      },
    ],
  },
  {
    kind: 'numeric',
    id: 'n-rod-rise',
    lesson: '08',
    marks: 1,
    ranges: { q: [1, 50, 1], r: [4, 15, 1], k: [2, 40, 2] },
    text: (v) =>
      `A solid rod of radius ${v.r} mm, $k=${v.k}$ W/m·K, generates ${v.q} MW/m³ uniformly. How much hotter is its axis than its surface?`,
    answer: (v) => (v.q * 1e6 * (v.r / 1000) ** 2) / (4 * v.k),
    unit: 'K',
    difference: true,
    solution: (v) => [
      `$T(0)-T_s = \\dfrac{\\dot q r_o^2}{4k} = \\dfrac{${v.q}\\times10^6\\times(${v.r / 1000})^2}{4\\times${v.k}} = ${f((v.q * v.r * v.r) / (4 * v.k))}$ K.`,
    ],
    mistakes: [
      {
        answer: (v) => (v.q * 1e6 * (v.r / 1000) ** 2) / (2 * v.k),
        hint: '2k is for a plane wall; a cylinder has 4k.',
      },
    ],
  },

  // Lesson 02: fins
  {
    kind: 'numeric',
    id: 'n-fin-efficiency',
    lesson: '02',
    marks: 2,
    ranges: { h: [10, 100, 5], k: [15, 200, 5], D: [3, 10, 1], L: [30, 100, 10] },
    text: (v) =>
      `A pin fin of diameter ${v.D} mm and length ${v.L} mm has $k=${v.k}$ W/m·K and $h=${v.h}$ W/m²·K. Its tip is insulated. Find the fin efficiency.`,
    answer: (v) => {
      const mL = Math.sqrt((4 * v.h) / (v.k * (v.D / 1000))) * (v.L / 1000)
      return Math.tanh(mL) / mL
    },
    unit: '',
    solution: (v) => {
      const m = Math.sqrt((4 * v.h) / (v.k * (v.D / 1000)))
      const mL = (m * v.L) / 1000
      return [
        `For a pin $P/A_c = 4/D$, so $m=\\sqrt{4h/(kD)} = ${f(m)}$ m⁻¹ and $mL = ${f(mL)}$.`,
        `$\\eta_f = \\tanh(mL)/(mL) = ${f(Math.tanh(mL) / mL)}$.`,
      ]
    },
  },
  {
    kind: 'numeric',
    id: 'n-fin-heat',
    lesson: '02',
    marks: 2,
    ranges: { h: [20, 60, 5], k: [50, 100, 10], D: [4, 8, 1], L: [50, 100, 10], dT: [40, 150, 10] },
    text: (v) =>
      `A pin fin of diameter ${v.D} mm and length ${v.L} mm, $k=${v.k}$ W/m·K, stands on a surface ${v.dT} K hotter than the air; $h=${v.h}$ W/m²·K and the tip is insulated. Find the heat it gives off.`,
    answer: (v) => {
      const D = v.D / 1000
      const P = Math.PI * D
      const A = (Math.PI * D * D) / 4
      const mL = Math.sqrt((v.h * P) / (v.k * A)) * (v.L / 1000)
      return Math.sqrt(v.h * P * v.k * A) * v.dT * Math.tanh(mL)
    },
    unit: 'W',
    solution: (v) => {
      const D = v.D / 1000
      const P = Math.PI * D
      const A = (Math.PI * D * D) / 4
      const M = Math.sqrt(v.h * P * v.k * A) * v.dT
      const mL = Math.sqrt((v.h * P) / (v.k * A)) * (v.L / 1000)
      return [
        `$\\sqrt{hPkA_c}\\,\\theta_b = ${f(M)}$ W and $mL = ${f(mL)}$.`,
        `$q_f = ${f(M)}\\times\\tanh(${f(mL)}) = ${f(M * Math.tanh(mL))}$ W.`,
      ]
    },
    mistakes: [
      {
        answer: (v) => v.h * Math.PI * (v.D / 1000) * (v.L / 1000) * v.dT,
        hint: 'That takes the whole fin at the base temperature. It cools towards the tip.',
      },
    ],
  },

  // Lesson 03: transient cooling
  {
    kind: 'numeric',
    id: 'n-time-constant',
    lesson: '03',
    marks: 1,
    ranges: { r: [3, 15, 1], h: [20, 200, 10] },
    text: (v) =>
      `An aluminium sphere of radius ${v.r} mm ($\\rho=2700$ kg/m³, $c=900$ J/kg·K) cools in a fluid with $h=${v.h}$ W/m²·K. Find its thermal time constant.`,
    answer: timeConstant,
    unit: 's',
    solution: (v) => [
      `The Biot number $h(r/3)/k$ is far below 0.1, so the lumped model holds.`,
      `$\\tau = \\rho cV/(hA) = \\rho c\\,r/(3h) = 2700\\times900\\times${v.r / 1000}/(3\\times${v.h}) = ${f(timeConstant(v))}$ s.`,
    ],
    mistakes: [{ answer: (v) => 3 * timeConstant(v), hint: 'For a sphere V/A is r/3, not r.' }],
  },
  {
    kind: 'numeric',
    id: 'n-cooling-time',
    lesson: '03',
    marks: 2,
    ranges: { r: [3, 15, 1], h: [20, 200, 10], Ti: [150, 300, 10], Tf: [15, 35, 5], T: [50, 100, 5] },
    text: (v) =>
      `An aluminium sphere of radius ${v.r} mm ($\\rho=2700$ kg/m³, $c=900$ J/kg·K) at ${v.Ti} °C is put in a fluid at ${v.Tf} °C with $h=${v.h}$ W/m²·K. How long does it take to cool to ${v.T} °C?`,
    answer: (v) => timeConstant(v) * Math.log((v.Ti - v.Tf) / (v.T - v.Tf)),
    unit: 's',
    solution: (v) => [
      `Lumped model: $\\tau = \\rho c\\,r/(3h) = ${f(timeConstant(v))}$ s.`,
      `$t = \\tau\\ln\\dfrac{T_i-T_\\infty}{T-T_\\infty} = ${f(timeConstant(v))}\\ln\\dfrac{${v.Ti - v.Tf}}{${v.T - v.Tf}} = ${f(timeConstant(v) * Math.log((v.Ti - v.Tf) / (v.T - v.Tf)))}$ s.`,
    ],
  },

  // Lesson 13: semi-infinite solid
  {
    kind: 'numeric',
    id: 'n-surface-flux',
    lesson: '13',
    marks: 2,
    ranges: { k: [1, 50, 1], alpha: [0.5, 15, 0.5], dT: [20, 200, 10], t: [30, 600, 30] },
    text: (v) =>
      `A thick slab ($k=${v.k}$ W/m·K, $\\alpha=${v.alpha}\\times10^{-6}$ m²/s) is at a uniform temperature when its surface is suddenly made ${v.dT} K hotter. Find the heat flux into the surface after ${v.t} s.`,
    answer: (v) => (v.k * v.dT) / Math.sqrt(Math.PI * v.alpha * 1e-6 * v.t) / 1000,
    unit: 'kW/m²',
    solution: (v) => {
      const d = Math.sqrt(Math.PI * v.alpha * 1e-6 * v.t)
      return [
        `$\\sqrt{\\pi\\alpha t} = ${f(d)}$ m.`,
        `$q_s'' = k\\Delta T/\\sqrt{\\pi\\alpha t} = ${v.k}\\times${v.dT}/${f(d)} = ${f((v.k * v.dT) / d / 1000)}$ kW/m².`,
      ]
    },
    mistakes: [
      {
        answer: (v) => (v.k * v.dT) / Math.sqrt(v.alpha * 1e-6 * v.t) / 1000,
        hint: 'The square root holds π as well.',
      },
    ],
  },

  // Lesson 09: flat plate
  {
    kind: 'numeric',
    id: 'n-plate-h',
    lesson: '09',
    marks: 2,
    ranges: { U: [1, 6, 0.5], L: [0.2, 1, 0.1] },
    text: (v) =>
      `Air at ${v.U} m/s flows over a flat plate ${v.L} m long ($k=0.026$ W/m·K, $\\nu=1.6\\times10^{-5}$ m²/s, $Pr=0.71$). Find the average heat transfer coefficient.`,
    answer: (v) => (0.664 * Math.sqrt(plateRe(v)) * Math.cbrt(AIR.Pr) * AIR.k) / v.L,
    unit: 'W/m²·K',
    solution: (v) => {
      const Nu = 0.664 * Math.sqrt(plateRe(v)) * Math.cbrt(AIR.Pr)
      return [
        `$Re_L = UL/\\nu = ${f(plateRe(v))}$, below $5\\times10^5$, so the layer is laminar.`,
        `$\\overline{Nu}_L = 0.664Re_L^{1/2}Pr^{1/3} = ${f(Nu)}$ and $\\bar h = \\overline{Nu}_L k/L = ${f((Nu * AIR.k) / v.L)}$ W/m²·K.`,
      ]
    },
    mistakes: [
      {
        answer: (v) => (0.332 * Math.sqrt(plateRe(v)) * Math.cbrt(AIR.Pr) * AIR.k) / v.L,
        hint: '0.332 gives the local value at the end; the average is twice that.',
      },
    ],
  },

  // Lesson 10: internal flow
  {
    kind: 'numeric',
    id: 'n-outlet',
    lesson: '10',
    marks: 2,
    ranges: {
      D: [15, 40, 5],
      L: [2, 10, 1],
      h: [200, 2000, 100],
      m: [0.05, 0.5, 0.05],
      Ts: [80, 100, 5],
      Ti: [10, 30, 5],
    },
    text: (v) =>
      `Water ($c_p=4180$ J/kg·K) flows at ${v.m} kg/s through a tube of diameter ${v.D} mm and length ${v.L} m whose wall is at ${v.Ts} °C. It enters at ${v.Ti} °C and $\\bar h=${v.h}$ W/m²·K. Find the outlet temperature.`,
    answer: (v) => v.Ts - (v.Ts - v.Ti) * Math.exp((-Math.PI * (v.D / 1000) * v.L * v.h) / (v.m * 4180)),
    unit: '°C',
    solution: (v) => {
      const n = (Math.PI * (v.D / 1000) * v.L * v.h) / (v.m * 4180)
      return [
        `$PL\\bar h/(\\dot mc_p) = ${f(n)}$.`,
        `$T_{m,o} = T_s-(T_s-T_{m,i})e^{-${f(n)}} = ${f(v.Ts - (v.Ts - v.Ti) * Math.exp(-n))}$ °C.`,
      ]
    },
  },

  // Lesson 11: natural convection
  {
    kind: 'numeric',
    id: 'n-rayleigh',
    lesson: '11',
    marks: 1,
    ranges: { L: [0.1, 1, 0.1], Ts: [40, 100, 5], Tf: [10, 30, 5] },
    text: (v) =>
      `A vertical plate ${v.L} m high at ${v.Ts} °C stands in still air at ${v.Tf} °C ($\\nu=1.6\\times10^{-5}$ m²/s, $\\alpha=2.25\\times10^{-5}$ m²/s, $g=9.81$ m/s²). Find the Rayleigh number, with $\\beta$ at the film temperature.`,
    answer: (v) => (9.81 * (v.Ts - v.Tf) * v.L ** 3) / (((v.Ts + v.Tf) / 2 + 273.15) * AIR.nu * AIR.alpha),
    unit: '',
    solution: (v) => {
      const film = (v.Ts + v.Tf) / 2 + 273.15
      return [
        `$\\beta = 1/T_f = 1/${f(film)}$ K⁻¹.`,
        `$Ra_L = g\\beta\\Delta TL^3/(\\nu\\alpha) = ${f((9.81 * (v.Ts - v.Tf) * v.L ** 3) / (film * AIR.nu * AIR.alpha))}$.`,
      ]
    },
    mistakes: [
      {
        answer: (v) => (9.81 * (v.Ts - v.Tf) * v.L ** 3) / (((v.Ts + v.Tf) / 2) * AIR.nu * AIR.alpha),
        hint: 'β = 1/T needs the absolute temperature, in kelvin.',
      },
    ],
  },

  // Lesson 14: boiling
  {
    kind: 'numeric',
    id: 'n-nucleate',
    lesson: '14',
    marks: 1,
    ranges: { q: [100, 200, 10], a: [10, 12, 1], b: [13, 16, 1] },
    text: (v) =>
      `In nucleate boiling a heater gives ${v.q} kW/m² at an excess temperature of ${v.a} K. With the same surface and fluid, what heat flux does it give at ${v.b} K? Use the Rohsenow law.`,
    answer: (v) => v.q * (v.b / v.a) ** 3,
    unit: 'kW/m²',
    solution: (v) => [
      `In the Rohsenow law $q''\\propto\\Delta T_e^3$.`,
      `$q'' = ${v.q}\\times(${v.b}/${v.a})^3 = ${f(v.q * (v.b / v.a) ** 3)}$ kW/m².`,
    ],
    mistakes: [
      { answer: (v) => v.q * (v.b / v.a), hint: 'The flux is not proportional to the excess temperature.' },
    ],
  },

  // Lesson 12: view factors
  {
    kind: 'numeric',
    id: 'n-reciprocity',
    lesson: '12',
    marks: 1,
    ranges: { A1: [0.5, 2, 0.1], A2: [2.5, 8, 0.5], F: [0.2, 0.8, 0.05] },
    text: (v) =>
      `Surface 1 (${v.A1} m²) sees surface 2 (${v.A2} m²) with view factor $F_{12}=${v.F}$. Find $F_{21}$.`,
    answer: (v) => (v.A1 * v.F) / v.A2,
    unit: '',
    solution: (v) => [
      `Reciprocity: $A_1F_{12}=A_2F_{21}$, so $F_{21} = ${v.A1}\\times${v.F}/${v.A2} = ${f((v.A1 * v.F) / v.A2)}$.`,
    ],
    mistakes: [
      { answer: (v) => (v.A2 * v.F) / v.A1, hint: 'The areas are the other way round: A1 F12 = A2 F21.' },
    ],
  },

  // Lesson 06: radiation and shields
  {
    kind: 'numeric',
    id: 'n-plates',
    lesson: '06',
    marks: 2,
    ranges: { T1: [600, 1000, 50], T2: [300, 500, 20], e1: [0.3, 0.9, 0.1], e2: [0.3, 0.9, 0.1] },
    text: (v) =>
      `Two large parallel plates are at ${v.T1} K and ${v.T2} K, with emissivities ${v.e1} and ${v.e2}. Find the net radiant heat flux between them ($\\sigma=5.67\\times10^{-8}$ W/m²·K⁴).`,
    answer: (v) => (SIGMA * (v.T1 ** 4 - v.T2 ** 4)) / (1 / v.e1 + 1 / v.e2 - 1),
    unit: 'W/m²',
    solution: (v) => [
      `$q'' = \\dfrac{\\sigma(T_1^4-T_2^4)}{1/\\varepsilon_1+1/\\varepsilon_2-1} = ${f((SIGMA * (v.T1 ** 4 - v.T2 ** 4)) / (1 / v.e1 + 1 / v.e2 - 1))}$ W/m².`,
    ],
    mistakes: [
      {
        answer: (v) => (SIGMA * (v.T1 ** 4 - v.T2 ** 4)) / (1 / v.e1 + 1 / v.e2),
        hint: 'The denominator is 1/ε1 + 1/ε2 − 1.',
      },
    ],
  },
  {
    kind: 'numeric',
    id: 'n-shield',
    lesson: '06',
    marks: 2,
    ranges: { e: [0.5, 0.9, 0.1], es: [0.05, 0.2, 0.01] },
    text: (v) =>
      `Two large parallel plates both have emissivity ${v.e}. A thin shield of emissivity ${v.es} on both sides is put between them. By what factor does the radiant heat flux fall (flux without shield divided by flux with it)?`,
    answer: (v) => (2 / v.e - 1 + 2 / v.es - 1) / (2 / v.e - 1),
    unit: '',
    solution: (v) => [
      `Without the shield the denominator is $2/\\varepsilon-1 = ${f(2 / v.e - 1)}$.`,
      `The shield adds $2/\\varepsilon_s-1 = ${f(2 / v.es - 1)}$, so the flux falls by $${f(2 / v.e - 1 + 2 / v.es - 1)}/${f(2 / v.e - 1)} = ${f((2 / v.e - 1 + 2 / v.es - 1) / (2 / v.e - 1))}$.`,
    ],
  },

  // Lesson 04: heat exchangers
  {
    kind: 'numeric',
    id: 'n-effectiveness',
    lesson: '04',
    marks: 2,
    ranges: { N: [1, 4, 0.1], C: [0.4, 0.9, 0.05] },
    text: (v) => `A counter-flow exchanger has $NTU=${v.N}$ and $C_r=${v.C}$. Find its effectiveness.`,
    answer: (v) => (1 - Math.exp(-v.N * (1 - v.C))) / (1 - v.C * Math.exp(-v.N * (1 - v.C))),
    unit: '',
    solution: (v) => [
      `$\\varepsilon=\\dfrac{1-e^{-NTU(1-C_r)}}{1-C_re^{-NTU(1-C_r)}} = ${f((1 - Math.exp(-v.N * (1 - v.C))) / (1 - v.C * Math.exp(-v.N * (1 - v.C))))}$.`,
    ],
    mistakes: [
      {
        answer: (v) => (1 - Math.exp(-v.N * (1 + v.C))) / (1 + v.C),
        hint: 'That is the formula for parallel flow.',
      },
    ],
  },
  {
    kind: 'numeric',
    id: 'n-lmtd',
    lesson: '04',
    marks: 2,
    ranges: { U: [200, 1500, 100], A: [2, 20, 1], d1: [60, 90, 5], d2: [10, 30, 5] },
    text: (v) =>
      `An exchanger has $U=${v.U}$ W/m²·K and $A=${v.A}$ m². The temperature difference between the streams is ${v.d1} K at one end and ${v.d2} K at the other. Find the heat transferred.`,
    answer: (v) => (v.U * v.A * ((v.d1 - v.d2) / Math.log(v.d1 / v.d2))) / 1000,
    unit: 'kW',
    solution: (v) => {
      const lm = (v.d1 - v.d2) / Math.log(v.d1 / v.d2)
      return [
        `$\\Delta T_{lm} = (${v.d1}-${v.d2})/\\ln(${v.d1}/${v.d2}) = ${f(lm)}$ K.`,
        `$q = UA\\,\\Delta T_{lm} = ${f((v.U * v.A * lm) / 1000)}$ kW.`,
      ]
    },
    mistakes: [
      {
        answer: (v) => (v.U * v.A * ((v.d1 + v.d2) / 2)) / 1000,
        hint: 'The arithmetic mean is not the mean that applies; use the logarithmic mean.',
      },
    ],
  },
]

const multi = (
  id: string,
  lesson: string,
  q: string,
  o: string[],
  a: number[],
  why: string,
): ChoiceQuestion => ({ kind: 'multi', id, lesson, marks: 2, q, o, a, why })

const several: ChoiceQuestion[] = [
  multi(
    'm-wall',
    '01',
    'In steady one-dimensional conduction through a composite plane wall with no generation, which are the same in every layer?',
    [
      'the heat flux',
      'the heat flow through the whole area',
      'the temperature gradient',
      'the temperature drop',
    ],
    [0, 1],
    'Energy is conserved, so the flow is the same. Gradient and drop depend on $k$ and thickness.',
  ),
  multi(
    'm-fin',
    '02',
    'Which changes make the efficiency of a straight fin higher, all else unchanged?',
    ['a shorter fin', 'a larger conductivity', 'a larger convection coefficient', 'a thicker fin'],
    [0, 1, 3],
    '$\\eta_f=\\tanh(mL)/mL$ rises as $mL$ falls; $m$ grows with $h$ and falls with $k$ and thickness.',
  ),
  multi(
    'm-lumped',
    '03',
    'Which make the lumped-capacitance model more accurate for a cooling body?',
    ['a smaller body', 'a higher conductivity', 'a higher convection coefficient', 'a longer time step'],
    [0, 1],
    'The Biot number $hL_c/k$ must be small.',
  ),
  multi(
    'm-critical',
    '07',
    'A thin wire in still air is covered with insulation up to its critical radius. Compared with the bare wire, which are true?',
    [
      'it loses more heat at the same surface temperature',
      'the outer surface is larger',
      'the conduction resistance has risen',
      'the total thermal resistance is larger',
    ],
    [0, 1, 2],
    'Conduction resistance rises, but convection resistance falls more, so the total falls up to $r_c$.',
  ),
  multi(
    'm-shield',
    '06',
    'A radiation shield is placed between two large plates. Which are true in the steady state?',
    [
      'the net flux between the plates falls',
      'the shield passes on as much heat as it receives',
      'a low-emissivity shield works better than a black one',
      'the shield must be cooled to work',
    ],
    [0, 1, 2],
    'The shield only adds resistance; with no heat removed from it, the same flux crosses both gaps.',
  ),
  multi(
    'm-counter',
    '04',
    'Which are true of a counter-flow exchanger compared with a parallel-flow one with the same $NTU$ and $C_r>0$?',
    [
      'its effectiveness is higher',
      'the cold outlet can be hotter than the hot outlet',
      'its overall coefficient $U$ must be larger',
      'the temperature difference is more uniform along it',
    ],
    [0, 1, 3],
    'The arrangement changes the temperature profiles, not $U$.',
  ),
]

const order = (id: string, lesson: string, q: string, steps: string[], why: string): OrderQuestion => ({
  kind: 'order',
  id,
  lesson,
  marks: 2,
  q,
  steps,
  why,
})

const proofs: OrderQuestion[] = [
  order(
    'o-cylinder',
    '07',
    'Put the derivation of the resistance of a cylindrical layer in order.',
    [
      "Write Fourier's law through the area at radius $r$: $q=-k(2\\pi rL)\\,dT/dr$.",
      'This $q$ is the same at every radius (steady, no generation), so separate: $q\\,dr/r=-2\\pi kL\\,dT$.',
      'Integrate from $r_1$ to $r_2$: $q\\ln(r_2/r_1)=2\\pi kL(T_1-T_2)$.',
      'Read off the resistance: $R=(T_1-T_2)/q=\\ln(r_2/r_1)/(2\\pi kL)$.',
    ],
    'Each step uses the one before it.',
  ),
  order(
    'o-fin',
    '02',
    'Put the solution of a fin with an insulated tip in order.',
    [
      'Balance a slice: conduction in minus conduction out equals convection from its side.',
      "Write it with $\\theta=T-T_\\infty$: $\\theta''=m^2\\theta$, $m^2=hP/(kA_c)$.",
      'Take the general solution $\\theta=C_1\\cosh m(L-x)+C_2\\sinh m(L-x)$.',
      "Use the tip, $\\theta'(L)=0$, so $C_2=0$; then the base, $\\theta(0)=\\theta_b$, gives $C_1$.",
      "Find the heat entering the base: $q_f=-kA_c\\theta'(0)$.",
    ],
    'The equation comes first, then its solution, the boundary conditions and the heat flow.',
  ),
  order(
    'o-lumped',
    '03',
    'Put the lumped-capacitance analysis in order.',
    [
      'Check that $Bi=hL_c/k<0.1$, so the body has one temperature.',
      'With that one temperature, balance the energy: $\\rho cV\\,dT/dt=-hA(T-T_\\infty)$.',
      'Set $\\theta=T-T_\\infty$ and separate: $d\\theta/\\theta=-(hA/\\rho cV)\\,dt$.',
      'Integrate from $\\theta_i$ at $t=0$.',
      'Obtain $\\theta/\\theta_i=e^{-t/\\tau}$ with $\\tau=\\rho cV/(hA)$.',
    ],
    'The model is checked before it is used.',
  ),
]

const single: ChoiceQuestion[] = QUIZ.map(({ id, lesson, q, o, a, why }) => ({
  kind: 'single',
  id,
  lesson,
  marks: 1,
  q,
  o,
  a: [a],
  why,
}))

export const PRACTICE: Question[] = [...numeric, ...several, ...proofs, ...single]
