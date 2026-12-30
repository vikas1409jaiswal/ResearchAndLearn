import { useState } from 'react'
import { Btn, Choice, Note, Slider } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { Box, Label } from '@shared/three/parts/basic'
import { useClock } from '@shared/three/useClock'
import { fmt } from '@shared/vals'
import { airCycle, airPath, type Cycle } from '../lib/cycles.ts'
import { tempColor } from './tempColor.ts'

const STAGES: Record<Cycle, string[]> = {
  otto: ['compression', 'heat added at constant volume', 'expansion (power)', 'heat rejected'],
  diesel: ['compression', 'fuel burns at constant pressure', 'expansion (power)', 'heat rejected'],
  brayton: ['compressor', 'combustor', 'turbine', 'cooling'],
}
const FORMULA: Record<Cycle, string> = {
  otto: '1-\\dfrac1{r^{\\gamma-1}}',
  diesel: '1-\\dfrac{r_c^{\\gamma}-1}{\\gamma(r_c-1)\\,r^{\\gamma-1}}',
  brayton: '1-\\dfrac{1}{r_p^{(\\gamma-1)/\\gamma}}',
}

export default function L02Cycles() {
  const [cyc, setCyc] = useState<Cycle>('otto')
  const [r, setR] = useState(9)
  const [T3, setT3] = useState(1800)
  const [cut, setCut] = useState(2)
  const clock = useClock(6)
  const top = cyc === 'diesel' ? cut : T3
  const cycle = airCycle(cyc, r, top)
  const path = airPath(cyc, r, top)
  const i = Math.min(Math.floor((clock.t / 6) * path.length), path.length - 1)
  const now = path[i],
    side = Math.floor(i / 30)
  const vmax = Math.max(...path.map((s) => s.v))
  const height = 0.1 + (2.6 * now.v) / vmax

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const pmax = Math.max(...path.map((s) => s.p)) / 1000
    const closed = [...path, path[0]]
    const box = plotBox(
      g,
      { x: 52, y: 24, w: W - 70, h: H - 74 },
      [{ x: closed.map((s) => s.v), y: closed.map((s) => s.p / 1000), color: C.blue }],
      { xr: [0, vmax * 1.08], yr: [0, pmax * 1.12], xlabel: 'v / v₁', ylabel: 'p [MPa]' },
    )
    cycle.corners.forEach((s, k) => text(g, `${k + 1}`, box.X(s.v) + 6, box.Y(s.p / 1000) - 6, C.text, 13))
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(box.X(now.v), box.Y(now.p / 1000), 6, 0, 7)
    g.fill()
    text(g, STAGES[cyc][side], box.X(vmax * 0.3), box.Y(pmax * 1.02), C.orange, 12)
  }

  return (
    <LabSplit
      title="Air-standard engine cycles"
      sub="the cylinder follows the point on the p–v diagram; the area of the loop is the work"
      cam={{ dist: 7, az: -70, el: 14, target: [0, 0, 1.3] }}
      grid={false}
      draw={draw}
      readout={`\\eta=${FORMULA[cyc]}=${fmt(cycle.eta * 100, 1)}\\%\\quad q_{in}=${fmt(cycle.qin, 0)},\\ w=${fmt(cycle.w, 0)}\\ \\text{kJ/kg}`}
      controls={
        <>
          <Choice
            label="Cycle"
            value={cyc}
            options={[
              ['otto', 'Otto (petrol)'],
              ['diesel', 'Diesel'],
              ['brayton', 'Brayton (gas turbine)'],
            ]}
            onChange={(c) => {
              setCyc(c)
              setR(c === 'diesel' ? 18 : c === 'otto' ? 9 : 10)
            }}
          />
          <Slider
            label={cyc === 'brayton' ? 'r_p' : 'r'}
            name={cyc === 'brayton' ? 'pressure ratio' : 'compression ratio'}
            def="Volume before over after compression; for the gas turbine, the pressure ratio."
            value={r}
            min={4}
            max={24}
            step={0.5}
            unit=""
            onChange={setR}
          />
          {cyc === 'diesel' ? (
            <Slider
              label="r_c"
              name="cut-off ratio"
              def="Volume after burning over volume before."
              value={cut}
              min={1.2}
              max={4}
              step={0.1}
              unit=""
              onChange={setCut}
            />
          ) : (
            <Slider
              label="T_3"
              name="peak temperature"
              def="Temperature after heat addition. It changes the work, not the efficiency of these ideal cycles."
              value={T3}
              min={1200}
              max={2500}
              step={50}
              unit=" K"
              onChange={setT3}
            />
          )}
          <Btn on={clock.playing} onClick={clock.toggle}>
            {clock.playing ? 'Pause' : 'Play'}
          </Btn>
          <Btn onClick={clock.step}>Step</Btn>
          <Note>
            State 1 is 100 kPa and 300 K. A gas turbine has no piston: there the box is the volume of one
            parcel of air followed round the plant. Real engines reach well below these ideal efficiencies.
          </Note>
        </>
      }
    >
      <Box size={[1.4, 1.4, 3.3]} position={[0, 0, 1.65]} color="#8fa3c7" opacity={0.12} />
      <Box size={[1.3, 1.3, height]} position={[0, 0, height / 2]} color={tempColor(now.T, 250, 2300)} />
      <Box size={[1.36, 1.36, 0.16]} position={[0, 0, height + 0.08]} color="#c7d2ea" />
      <Box size={[0.2, 0.2, 0.8]} position={[0, 0, height + 0.55]} color="#c7d2ea" />
      <Label position={[0, 0, -0.3]}>{`${fmt(now.T, 0)} K`}</Label>
    </LabSplit>
  )
}
