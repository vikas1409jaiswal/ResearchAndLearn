import { Btn, Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { Path, Pt } from '@shared/three/parts/basic'
import { Surface } from '@shared/three/parts/Surface'
import type { Vec3 } from '@shared/three/math/vec'
import { useClock } from '@shared/three/useClock'
import { fmt, useVals } from '@shared/vals'
import { carnotCycle, carnotEfficiency, carnotPath } from '../lib/second.ts'
import { AxisFrame } from '@shared/three/parts/AxisFrame'

// The box of the picture: log v from 0.1 to 40 m³/kg, T from 250 to 600 K, p up to 1.2 MPa
const X = (v: number) => (Math.log(v / 0.1) / Math.log(400)) * 4 - 2
const Y = (T: number) => ((T - 250) / 350) * 3 - 1.5
const Z = (p: number) => Math.min(p, 1200) / 500
const sheet = (x: number, y: number) =>
  Z((0.287 * (250 + ((y + 1.5) / 3) * 350)) / (0.1 * 400 ** ((x + 2) / 4)))
const COLORS = ['#ff5560', '#ffffff', '#5b8cff', '#ffffff']

export default function L20Carnot() {
  const [v, set] = useVals({ Th: 500, Tc: 300, r: 2 })
  const v1 = 0.2
  const cycle = carnotCycle(v.Th, v.Tc, v1, v.r)
  const path = carnotPath(v.Th, v.Tc, v1, v.r)
  const points: Vec3[] = path.map(([q, T]) => [X(q), Y(T), Z((0.287 * T) / q) + 0.02])
  const clock = useClock(8)
  const i = Math.min(Math.floor((clock.t / 8) * path.length), path.length - 1)
  const side = Math.floor(i / 30)
  const stage = [
    'heat in at T_h, expanding',
    'adiabatic expansion, cooling',
    'heat out at T_c, compressing',
    'adiabatic compression, warming',
  ][side]

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const vmax = cycle.corners[2].v * 1.1,
      pmax = cycle.corners[0].p * 1.1
    const box = plotBox(g, { x: 54, y: 24, w: W - 72, h: H - 74 }, [], {
      xr: [0, vmax],
      yr: [0, pmax],
      xlabel: 'v [m³/kg]',
      ylabel: 'p [kPa]',
    })
    const closed = [...path, path[0]]
    for (let k = 0; k < 4; k++) {
      g.strokeStyle = COLORS[k]
      g.lineWidth = 3
      g.beginPath()
      closed.slice(k * 30, k * 30 + 31).forEach(([q, T], j) => {
        const at = [box.X(q), box.Y((0.287 * T) / q)] as const
        if (j) g.lineTo(...at)
        else g.moveTo(...at)
      })
      g.stroke()
    }
    cycle.corners.forEach((c, k) => text(g, `${k + 1}`, box.X(c.v) + 6, box.Y(c.p) - 6, C.text, 13))
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(box.X(path[i][0]), box.Y((0.287 * path[i][1]) / path[i][0]), 6, 0, 7)
    g.fill()
    text(g, stage, 62, 40, C.orange, 12)
  }

  return (
    <LabSplit
      title="Carnot cycle on the p–v–T surface"
      sub="1 kg of air: two isotherms (red hot, blue cold) joined by two adiabats"
      cam={{ dist: 8, az: -55, el: 24, target: [0, 0, 1] }}
      grid={false}
      draw={draw}
      readout={`q_h=${fmt(cycle.Qh, 1)}\\quad q_c=${fmt(cycle.Qc, 1)}\\quad w=${fmt(cycle.W, 1)}\\ \\text{kJ/kg}\\quad \\eta=1-\\dfrac{T_c}{T_h}=${fmt(100 * carnotEfficiency(v.Th, v.Tc), 1)}\\%`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="Th"
            label="T_h"
            name="hot temperature"
            def="Temperature of the hot reservoir and of the upper isotherm."
            min={400}
            max={600}
            step={10}
            unit=" K"
          />
          <Sl
            v={v}
            set={set}
            k="Tc"
            label="T_c"
            name="cold temperature"
            def="Temperature of the cold reservoir and of the lower isotherm."
            min={270}
            max={380}
            step={10}
            unit=" K"
          />
          <Sl
            v={v}
            set={set}
            k="r"
            label="v_2/v_1"
            name="isothermal expansion ratio"
            def="How far the gas expands while it takes in heat. It changes the work, not the efficiency."
            min={1.2}
            max={3}
            step={0.1}
            unit=""
          />
          <Btn on={clock.playing} onClick={clock.toggle}>
            {clock.playing ? 'Pause' : 'Play'}
          </Btn>
          <Btn onClick={clock.step}>Step</Btn>
          <Note>
            The surface is pv = RT, coloured by pressure. The dot goes round the cycle. The adiabatic volume
            ratio is (T_h/T_c)^2.5, so a wide temperature range needs a very large cylinder.
          </Note>
        </>
      }
    >
      <Surface f={sheet} x={[-2, 2]} y={[-1.5, 1.5]} n={40} />
      {[0, 1, 2, 3].map((k) => (
        <Path
          key={k}
          points={[...points, points[0]].slice(k * 30, k * 30 + 31)}
          color={COLORS[k]}
          width={4}
        />
      ))}
      <Pt p={points[i]} r={0.09} color="#ffb347" />
      <AxisFrame from={[-2, -1.5, 0]} to={[2.2, 1.7, 2.5]} names={['log v', 'T', 'p']} />
    </LabSplit>
  )
}
