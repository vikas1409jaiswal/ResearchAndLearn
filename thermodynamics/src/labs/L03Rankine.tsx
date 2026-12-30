import { Btn, Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { Box, Label, Path, Pt } from '@shared/three/parts/basic'
import { add, scale, sub, type Vec3 } from '@shared/three/math/vec'
import { useClock } from '@shared/three/useClock'
import { fmt, lin, useVals } from '@shared/vals'
import { desuperheating, heating, rankine } from '../lib/plant.ts'
import { sf, sg } from '../lib/steam.ts'
import { tempColor } from './tempColor.ts'

// The loop: condensate pump, boiler, turbine, condenser
const PIPES: Vec3[][] = [
  // 1 → 2: through the turbine, from boiler outlet to condenser inlet
  [
    [-1.6, 0, 2],
    [1.6, 0, 2],
    [1.6, 0, 0],
  ],
  // 2 → 3: the condenser
  [
    [1.6, 0, 0],
    [0.4, 0, 0],
  ],
  // 3 → 4: the pump
  [
    [0.4, 0, 0],
    [-1.6, 0, 0],
  ],
  // 4 → 1: the boiler
  [
    [-1.6, 0, 0],
    [-1.6, 0, 2],
  ],
]
const COLORS = ['#ff5560', '#5b8cff', '#38a877', '#ffb347']

/** The point a share `f` of the way along a line of straight pieces. */
function along(line: Vec3[], f: number): Vec3 {
  const lengths = line.slice(1).map((p, i) => Math.hypot(...sub(p, line[i])))
  let left = f * lengths.reduce((a, b) => a + b, 0)
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i]) return add(line[i], scale(sub(line[i + 1], line[i]), left / lengths[i]))
    left -= lengths[i]
  }
  return line[line.length - 1]
}

export default function L03Rankine() {
  const [v, set] = useVals({ pb: 8, pc: 0.01, Tt: 500, eta: 0.85 })
  const c = rankine(v.pb, v.pc, v.Tt, v.eta)
  const [one, two, three, four] = c.states
  const clock = useClock(8)

  // The cycle on T–s, one line for each of the four processes
  const boiling = heating(v.pb, three.T, one.T)
  const sides: [number, number][][] = [
    [
      [one.s, one.T],
      [two.s, two.T],
    ],
    [[two.s, two.T], ...desuperheating(v.pc, two.T), [three.s, three.T]],
    [
      [three.s, three.T],
      [four.s, four.T],
    ],
    [[four.s, four.T], ...boiling.slice(1)],
  ]
  const side = Math.min(Math.floor(clock.t / 2), 3),
    f = clock.t / 2 - side
  const onSide = sides[side]
  const at = Math.min(Math.floor(f * (onSide.length - 1)), onSide.length - 2),
    g2 = f * (onSide.length - 1) - at
  const dot = [0, 1].map((k) => onSide[at][k] + (onSide[at + 1][k] - onSide[at][k]) * g2)

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const L = 46,
      T = 32,
      w = W - 62,
      h = H - 78
    const X = (s: number) => L + (s / 9.5) * w,
      Y = (t: number) => T + h - (t / 700) * h
    g.strokeStyle = C.grid
    g.lineWidth = 1
    for (let t = 0; t <= 700; t += 100) {
      g.beginPath()
      g.moveTo(L, Y(t))
      g.lineTo(L + w, Y(t))
      g.stroke()
      text(g, String(t), L - 8, Y(t) + 4, C.axis, 11, 'right')
    }
    for (let s = 0; s <= 8; s += 2) text(g, String(s), X(s), T + h + 15, C.axis, 11, 'center')
    text(g, 's [kJ/(kg K)]', L + w / 2, T + h + 32, C.axis, 11, 'center')
    text(g, 'T [°C]', 6, 14, C.axis, 11)
    const line = (points: [number, number][], color: string, width: number) => {
      g.strokeStyle = color
      g.lineWidth = width
      g.beginPath()
      points.forEach(([s, t], i) => (i ? g.lineTo(X(s), Y(t)) : g.moveTo(X(s), Y(t))))
      g.stroke()
    }
    const temps = [...lin(1, 370, 50), 373.9]
    line(
      [
        ...temps.map((t): [number, number] => [sf(t), t]),
        ...[...temps].reverse().map((t): [number, number] => [sg(t), t]),
      ],
      C.axis,
      1.5,
    )
    sides.forEach((s, k) => line(s, COLORS[k], 3))
    ;[one, two, three, four].forEach((s, k) =>
      text(g, `${k + 1}`, X(s.s) + (k === 2 ? -12 : 7), Y(s.T) + (k === 3 ? -10 : 4), C.text, 13),
    )
    g.fillStyle = '#ffffff'
    g.beginPath()
    g.arc(X(dot[0]), Y(dot[1]), 6, 0, 7)
    g.fill()
  }

  return (
    <LabSplit
      title="Rankine steam plant and its T–s diagram"
      sub="the white dot is the same water in both pictures"
      cam={{ dist: 8, az: -90, el: 8, target: [0, 0, 1] }}
      grid={false}
      draw={draw}
      readout={`w_t=${fmt(c.wt, 0)},\\ w_p=${fmt(c.wp, 1)},\\ q_{in}=${fmt(c.qin, 0)}\\ \\text{kJ/kg}\\quad \\eta=${fmt(c.eta * 100, 1)}\\%\\quad x_2=${fmt(two.x, 2)}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="pb"
            label="p_b"
            name="boiler pressure"
            def="Pressure in the boiler."
            min={1}
            max={16}
            step={0.5}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="pc"
            label="p_c"
            name="condenser pressure"
            def="Pressure in the condenser."
            min={0.005}
            max={0.1}
            step={0.005}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="Tt"
            label="T_t"
            name="turbine inlet temperature"
            def="Temperature of the steam entering the turbine; below the boiling point it is saturated vapour."
            min={250}
            max={650}
            step={10}
            unit=" °C"
          />
          <Sl
            v={v}
            set={set}
            k="eta"
            label="\eta_t"
            name="turbine isentropic efficiency"
            def="Work of the real turbine over that of an ideal one."
            min={0.6}
            max={1}
            step={0.01}
            unit=""
          />
          <Btn on={clock.playing} onClick={clock.toggle}>
            {clock.playing ? 'Pause' : 'Play'}
          </Btn>
          <Note>
            Red turbine, blue condenser, green pump, orange boiler. Properties are IAPWS-IF97.{' '}
            {two.x < 0.88 ? 'The exhaust is wetter than x = 0.88: the last blades would erode.' : ''}
          </Note>
        </>
      }
    >
      {PIPES.map((pipe, k) => (
        <Path key={k} points={pipe} color={COLORS[k]} width={6} />
      ))}
      <Box size={[0.9, 0.9, 1.2]} position={[-1.6, 0, 1]} color="#ffb347" opacity={0.35} />
      <Box size={[0.9, 0.9, 0.8]} position={[0, 0, 2]} color="#ff5560" opacity={0.35} />
      <Box size={[1.1, 0.9, 0.6]} position={[1, 0, 0]} color="#5b8cff" opacity={0.35} />
      <Box size={[0.5, 0.5, 0.5]} position={[-0.8, 0, 0]} color="#38a877" opacity={0.5} />
      <Label position={[-2.5, 0, 1]}>boiler</Label>
      <Label position={[0, 0, 2.7]}>turbine</Label>
      <Label position={[1.2, 0, -0.6]}>condenser</Label>
      <Label position={[-0.8, 0, -0.6]}>pump</Label>
      <Pt p={along(PIPES[side], f)} r={0.16} color="#ffffff" />
      {[0.25, 0.5, 0.75].map((offset) => {
        const s = (clock.t / 2 + offset * 4) % 4,
          k = Math.floor(s),
          temps = [(one.T + two.T) / 2, two.T, three.T, (four.T + one.T) / 2]
        return <Pt key={offset} p={along(PIPES[k], s - k)} r={0.09} color={tempColor(temps[k], 0, 550)} />
      })}
    </LabSplit>
  )
}
