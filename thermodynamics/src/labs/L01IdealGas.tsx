import { useState } from 'react'
import { Btn, Choice, Note, Slider } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { Axes, Box, Label } from '@shared/three/parts/basic'
import { useClock } from '@shared/three/useClock'
import { fmt, lin } from '@shared/vals'
import { AIR, pAt, process, type Gas, type Point } from '../lib/gas.ts'
import { tempColor } from './tempColor.ts'

type Proc = 'isothermal' | 'isobaric' | 'isochoric' | 'adiabatic' | 'polytropic'
const GASES = {
  air: ['Air', AIR],
  mono: ['Monatomic (He, Ar)', { R: 0.2077, g: 1.667 }],
  co2: ['CO₂', { R: 0.1889, g: 1.3 }],
} as const satisfies Record<string, readonly [string, Gas]>
type G = keyof typeof GASES

export default function L01IdealGas() {
  const [proc, setProc] = useState<Proc>('adiabatic')
  const [gas, setGas] = useState<G>('air')
  const [ratio, setRatio] = useState(0.4)
  const [nPoly, setN] = useState(1.25)
  const clock = useClock(4)
  const the = GASES[gas][1]
  // 1 kg at 500 kPa and 400 K
  const one: Point = { p: 500, T: 400, V: (the.R * 400) / 500 }
  const n = { isothermal: 1, isobaric: 0, isochoric: Infinity, adiabatic: the.g, polytropic: nPoly }[proc]
  const endAt = (f: number) =>
    process(the, 1, one, n, (n === Infinity ? one.p : one.V) * (1 + (ratio - 1) * f))
  const last = endAt(1)
  // The piston goes from state 1 to state 2 and stays there a moment
  const now = endAt(Math.min(1, clock.t / 3))

  const vmax = one.V * Math.max(ratio, 1) * (n === Infinity ? 2 : 1.25)
  const scale = one.V * (n === Infinity ? 2 : Math.max(ratio, 1.2))
  const height = (2.6 * now.two.V) / scale
  // Round-off would show as 1e-14 where a term is zero
  const tidy = (x: number) => (Math.abs(x) < 1e-9 ? 0 : x)

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const ymax = Math.max(one.p, last.two.p) * 1.3
    const curve = (k: number, color: string) => {
      const xs = lin(one.V * 0.18, vmax, 80)
      return { x: xs, y: xs.map((V) => pAt(one, k, V) / 1000), color, dash: [3, 3] }
    }
    const path = lin(0, 1, 60).map((f) => endAt(f).two)
    const box = plotBox(
      g,
      { x: 58, y: 24, w: W - 76, h: H - 74 },
      [curve(1, '#4a5b7b'), curve(the.g, '#4a5b7b')],
      { xr: [0, vmax], yr: [0, ymax / 1000], xlabel: 'V [m³]', ylabel: 'p [MPa]' },
    )
    if (n !== Infinity) {
      g.fillStyle = 'rgba(255,179,71,.18)'
      g.beginPath()
      path.forEach((s, i) =>
        i ? g.lineTo(box.X(s.V), box.Y(s.p / 1000)) : g.moveTo(box.X(s.V), box.Y(s.p / 1000)),
      )
      g.lineTo(box.X(last.two.V), box.Y(0))
      g.lineTo(box.X(one.V), box.Y(0))
      g.fill()
    }
    g.strokeStyle = C.orange
    g.lineWidth = 3
    g.beginPath()
    path.forEach((s, i) =>
      i ? g.lineTo(box.X(s.V), box.Y(s.p / 1000)) : g.moveTo(box.X(s.V), box.Y(s.p / 1000)),
    )
    g.stroke()
    for (const [s, color, name] of [
      [one, '#ffffff', '1'],
      [last.two, C.red, '2'],
      [now.two, C.orange, ''],
    ] as const) {
      g.fillStyle = color
      g.beginPath()
      g.arc(box.X(s.V), box.Y(s.p / 1000), name ? 5 : 7, 0, 7)
      g.fill()
      text(g, name, box.X(s.V) + 7, box.Y(s.p / 1000) - 8, color, 13)
    }
    text(g, 'dashed: isotherm and adiabat through 1', 66, 40, C.axis, 11)
  }

  return (
    <LabSplit
      title="Ideal-gas processes in a piston and cylinder"
      sub="1 kg of gas from 500 kPa and 400 K; the area under the path is the work"
      cam={{ dist: 7, az: -70, el: 14, target: [0, 0, 1.3] }}
      grid={false}
      draw={draw}
      readout={`W=${fmt(last.W, 1)}\\ \\text{kJ}\\quad \\Delta U=${fmt(last.dU, 1)}\\ \\text{kJ}\\quad Q=\\Delta U+W=${fmt(tidy(last.Q), 1)}\\ \\text{kJ}\\quad T_2=${fmt(last.two.T, 0)}\\ \\text{K},\\ p_2=${fmt(last.two.p, 0)}\\ \\text{kPa}`}
      controls={
        <>
          <Choice
            label="Process"
            value={proc}
            options={[
              ['isothermal', 'Isothermal (T const)'],
              ['isobaric', 'Isobaric (p const)'],
              ['isochoric', 'Isochoric (V const)'],
              ['adiabatic', 'Adiabatic (Q = 0)'],
              ['polytropic', 'Polytropic pVⁿ = C'],
            ]}
            onChange={(p) => {
              setProc(p)
              setRatio(p === 'isochoric' ? 0.5 : 0.4)
            }}
          />
          <Choice
            label="Gas"
            value={gas}
            options={(Object.keys(GASES) as G[]).map(
              (k) => [k, `${GASES[k][0]} (γ = ${GASES[k][1].g})`] as [G, string],
            )}
            onChange={setGas}
          />
          <Slider
            label="r"
            name={proc === 'isochoric' ? 'pressure ratio' : 'volume ratio'}
            def="Final over initial volume; for the isochoric process, final over initial pressure."
            value={ratio}
            min={0.3}
            max={3}
            step={0.05}
            unit=""
            onChange={setRatio}
          />
          {proc === 'polytropic' && (
            <Slider
              label="n"
              name="polytropic index"
              def="n = 0 isobaric, 1 isothermal, γ adiabatic."
              value={nPoly}
              min={0}
              max={2}
              step={0.05}
              unit=""
              onChange={setN}
            />
          )}
          <Btn on={clock.playing} onClick={clock.toggle}>
            {clock.playing ? 'Pause' : 'Play'}
          </Btn>
          <Btn onClick={clock.step}>Step</Btn>
          <Note>
            The piston runs from state 1 to state 2; the gas is blue when cold and red when hot. In the
            isochoric process the piston does not move, so there is no work.
          </Note>
        </>
      }
    >
      {/* The wall of the cylinder, the gas and the piston */}
      <Box size={[1.4, 1.4, 3.6]} position={[0, 0, 1.8]} color="#8fa3c7" opacity={0.12} />
      <Box size={[1.3, 1.3, height]} position={[0, 0, height / 2]} color={tempColor(now.two.T, 150, 900)} />
      <Box size={[1.36, 1.36, 0.18]} position={[0, 0, height + 0.09]} color="#c7d2ea" />
      <Box size={[0.2, 0.2, 0.9]} position={[0, 0, height + 0.6]} color="#c7d2ea" />
      <Label position={[0, 0, -0.3]}>{`gas ${fmt(now.two.T, 0)} K`}</Label>
      <Label position={[0, 0, height + 1.3]}>piston</Label>
      <Axes len={0.001} labels={false} />
    </LabSplit>
  )
}
