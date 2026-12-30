import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'
import { operatingPoint, type Pumping } from '../lib/flow.ts'

export default function L18PumpSystem() {
  const [v, set] = useVals({ H0: 40, Qmax: 0.06, Hst: 10, K: 4000, r: 1, cfg: 'one' })
  const o = operatingPoint({ ...v, speed: v.r, layout: v.cfg as Pumping['layout'] })
  const ns = v.cfg === 'ser' ? 2 : 1
  const { pump: Hp, system: Hs, delivers: feasible, Q: Qop, H: Hop, eta, power } = o
  const Qs = Array.from({ length: 80 }, (_, i) => (i / 79) * 2 * v.Qmax)
  const draw = (g: CanvasRenderingContext2D, W: number, h: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, h)
    const box = plotBox(
      g,
      { x: 60, y: 24, w: W - 80, h: h - 70 },
      [
        { x: Qs, y: Qs.map(Hp), color: C.blue, label: 'pump curve' },
        { x: Qs, y: Qs.map(Hs), color: C.orange, label: 'system curve' },
        {
          x: Qs,
          y: Qs.map((q) => v.H0 * (1 - (q / v.Qmax) ** 2)),
          color: C.purple,
          dash: [4, 4],
          label: 'one pump at N₀',
        },
      ],
      { xlabel: 'Q [m³/s]', ylabel: 'head H [m]', yr: [0, Math.max(60, v.H0 * ns * v.r * v.r * 1.1)] },
    )
    if (feasible) {
      // one point draws no line, so it is a dot
      g.fillStyle = C.green
      g.beginPath()
      g.arc(box.X(Qop), box.Y(Hop), 6, 0, 7)
      g.fill()
      text(g, 'operating point', box.X(Qop) + 10, box.Y(Hop) + 4, C.green, 12)
    }
  }
  return (
    <Lab2D
      title="Pump and system curves, affinity laws, parallel & series"
      sub="operating point: H_pump(Q) = H_st + K Q²"
      draw={draw}
      readout={
        feasible
          ? `Q_{op}=${fmt(Qop, 4)}\\ \\text{m}^3/\\text{s}\\quad H_{op}=${fmt(Hop, 1)}\\ \\text{m}\\quad \\eta\\approx${fmt(eta * 100, 0)}\\%\\quad P_{shaft}=${Number.isNaN(power) ? '\\text{n/a}' : fmt(power / 1000, 1) + '\\ \\text{kW}'}\\quad \\frac{Q_2}{Q_1}=\\frac{N_2}{N_1},\\ \\frac{H_2}{H_1}=\\Big(\\frac{N_2}{N_1}\\Big)^2`
          : '\\text{pump cannot overcome the static head}'
      }
      controls={
        <>
          <Choice
            label="Pump arrangement"
            value={v.cfg}
            options={[
              ['one', 'one pump'],
              ['par', '2 in parallel'],
              ['ser', '2 in series'],
            ]}
            onChange={(x) => set('cfg', x)}
          />
          <Slider
            label="H_0"
            name="shut-off head"
            def="Head the pump develops at zero flow (at its design speed)."
            value={v.H0}
            min={20}
            max={80}
            unit=" m"
            onChange={(x) => set('H0', x)}
          />
          <Slider
            label="Q_{max}"
            name="free-delivery flow"
            def="Flow where the pump head drops to zero."
            value={v.Qmax}
            min={0.02}
            max={0.12}
            step={0.005}
            unit=" m³/s"
            onChange={(x) => set('Qmax', x)}
          />
          <Slider
            label="H_{st}"
            name="static head"
            def="Elevation difference the system must be lifted, independent of flow."
            value={v.Hst}
            min={0}
            max={40}
            unit=" m"
            onChange={(x) => set('Hst', x)}
          />
          <Slider
            label="K"
            name="friction coefficient"
            def="System friction loss coefficient: friction head = K Q² (from f L/D and minor losses)."
            value={v.K}
            min={500}
            max={20000}
            step={250}
            unit=""
            onChange={(x) => set('K', x)}
          />
          <Slider
            label="N/N_0"
            name="speed ratio"
            def="Pump speed relative to the design speed. Flow scales with N, head with N²."
            value={v.r}
            min={0.5}
            max={1.3}
            step={0.05}
            unit=""
            onChange={(x) => set('r', x)}
          />
          <Note>
            Parallel pumps add flow at each head (good for low-resistance systems); series pumps add head at
            each flow (good for high static head). A steeper system curve (large K) means the second pump adds
            little flow.
          </Note>
        </>
      }
    />
  )
}
