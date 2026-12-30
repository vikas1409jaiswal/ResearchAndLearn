import { Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { Label, Path } from '@shared/three/parts/basic'
import { Legend } from '@shared/three/parts/text'
import { cssColor } from '@shared/three/math/color'
import type { Vec3 } from '@shared/three/math/vec'
import { fmt, lin, useVals } from '@shared/vals'
import { THROAT, area, nozzle } from '../lib/nozzle.ts'
import { GridSurface } from '@shared/three/parts/GridSurface'

/** Position along the axis in the picture for x from 0 to 1. */
const along = (x: number) => -2.2 + 4.4 * x
const MACH_TOP = 3.5

export default function L11Nozzle() {
  const [v, set] = useVals({ ar: 2, pb: 0.7, g: 1.4 })
  const flow = nozzle(v.ar, v.pb, v.g)
  // Two places just either side of the shock, so that the jump is drawn sharp
  const jump = flow.shockAt === null ? [] : [flow.shockAt - 1e-4, flow.shockAt + 1e-4]
  const xs = [...lin(0, 1, 60), THROAT, ...jump].sort((a, b) => a - b)
  const states = xs.map((x) => flow.at(x))

  // Three quarters of the wall, so that the inside can be seen
  const angles = lin(-0.25 * Math.PI, 1.25 * Math.PI, 36)
  const rows: Vec3[][] = angles.map((t) =>
    xs.map((x) => {
      const r = 0.6 * Math.sqrt(area(x, v.ar))
      return [along(x), r * Math.cos(t), r * Math.sin(t)]
    }),
  )
  const ring = (x: number): Vec3[] =>
    lin(0, 2 * Math.PI, 48).map((t) => {
      const r = 0.6 * Math.sqrt(area(x, v.ar))
      return [along(x), r * Math.cos(t), r * Math.sin(t)]
    })

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const h = (H - 100) / 2
    const top = plotBox(
      g,
      { x: 48, y: 24, w: W - 66, h },
      [{ x: xs, y: states.map((s) => s.p), color: C.orange, label: 'p/p₀' }],
      { xr: [0, 1], yr: [0, 1.05] },
    )
    const bottom = plotBox(
      g,
      { x: 48, y: h + 58, w: W - 66, h },
      [{ x: xs, y: states.map((s) => s.M), color: C.blue, label: 'M' }],
      { xr: [0, 1], yr: [0, MACH_TOP], xlabel: 'distance along the nozzle' },
    )
    g.setLineDash([4, 4])
    g.strokeStyle = C.green
    g.beginPath()
    g.moveTo(bottom.X(0), bottom.Y(1))
    g.lineTo(bottom.X(1), bottom.Y(1))
    g.stroke()
    g.strokeStyle = C.red
    g.beginPath()
    g.moveTo(top.X(0), top.Y(v.pb))
    g.lineTo(top.X(1), top.Y(v.pb))
    g.stroke()
    g.setLineDash([])
    text(g, 'p_b/p₀', top.X(0.02), top.Y(v.pb) - 5, C.red, 11)
    text(g, 'M = 1', bottom.X(0.02), bottom.Y(1) - 5, C.green, 11)
  }

  return (
    <LabSplit
      title="Converging–diverging nozzle"
      sub="the wall is coloured by the local Mach number; the white ring is the throat, the red ring a shock"
      cam={{ dist: 8, az: -75, el: 18, target: [0, 0, 0] }}
      grid={false}
      draw={draw}
      overlay={<Legend title="Mach number" min={0} max={MACH_TOP} unit="" />}
      readout={`\\text{${flow.regime}}\\quad M_{exit}=${fmt(flow.at(1).M, 2)}\\quad p_{exit}/p_0=${fmt(flow.at(1).p, 3)}\\quad \\dot m/\\dot m_{max}=${fmt(flow.flow, 3)}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="ar"
            label="A_e/A_t"
            name="exit area ratio"
            def="Exit area over throat area."
            min={1.1}
            max={3}
            step={0.05}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="pb"
            label="p_b/p_0"
            name="back-pressure ratio"
            def="Pressure outside the exit divided by the stagnation pressure."
            min={0.02}
            max={1}
            step={0.01}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="g"
            label="\gamma"
            name="specific-heat ratio"
            def="cp/cv of the gas."
            min={1.1}
            max={1.67}
            step={0.01}
            unit=""
          />
          <Note>
            Chokes below p_b/p₀ = {flow.pa.toFixed(3)}. A shock stands at the exit at {flow.pExit.toFixed(3)}{' '}
            and the shock-free design is at {flow.pc.toFixed(3)}. Between these two the adjustment happens in
            the jet outside, which is not drawn.
          </Note>
        </>
      }
    >
      <GridSurface rows={rows} color={(_, i) => cssColor(states[i].M / MACH_TOP)} />
      <Path points={ring(THROAT)} color="#ffffff" width={3} />
      {flow.shockAt !== null && <Path points={ring(flow.shockAt)} color="#ff5560" width={5} />}
      <Label position={[-2.6, 0, 0]}>inlet</Label>
      <Label position={[2.6, 0, 0]}>exit</Label>
    </LabSplit>
  )
}
