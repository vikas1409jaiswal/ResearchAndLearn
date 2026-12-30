import { Btn, Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { Box, Label, Path, Pt } from '@shared/three/parts/basic'
import type { Vec3 } from '@shared/three/math/vec'
import { useClock } from '@shared/three/useClock'
import { fmt, lin, useVals } from '@shared/vals'
import { fluctuation, wallLaw } from '../lib/viscous.ts'
import { Vector } from './Vector.tsx'

const Z0 = 1.2 // height of the probe in the picture

export default function L27Turbulence() {
  const [v, set] = useVals({ U: 1, I: 0.15, show: 'all' })
  const clock = useClock(40)
  const size = v.I * v.U
  // The mean speed rises from the wall like a log law, and the fluctuations die out there
  const mean = (z: number) => (v.U * wallLaw(1 + z * 200)) / wallLaw(1 + 2.4 * 200)
  const damp = (z: number) => Math.min(1, z / 0.4)
  const at = (x: number, y: number, z: number, t: number): Vec3 => {
    const [u, w, q] = fluctuation(x * 1.6, y * 1.6, z * 1.6, t, v.U, size * damp(z))
    return [u, w, q]
  }
  const grid = lin(-2.4, 2.4, 6).flatMap((x) => lin(0.2, 2.4, 5).map((z): Vec3 => [x, 0, z]))
  const scale = 0.45 / Math.max(v.U, 0.1)

  // The record at the probe over the last ten seconds, and the running averages
  const times = lin(0, 10, 200)
  const record = times.map((s) => at(0, 0, Z0, clock.t - 10 + s))
  const u = record.map((r) => mean(Z0) + r[0])
  const uv = record.reduce((sum, r) => sum + r[0] * r[2], 0) / record.length

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    plotBox(
      g,
      { x: 52, y: 30, w: W - 72, h: H - 80 },
      [
        { x: times, y: u, color: C.blue, label: 'u at the probe' },
        { x: [0, 10], y: [mean(Z0), mean(Z0)], color: C.orange, label: 'mean ū' },
        { x: times, y: record.map((r) => r[2]), color: C.green, label: 'w′' },
      ],
      { xr: [0, 10], yr: [-0.5 * v.U - 0.1, 1.6 * v.U + 0.1], xlabel: 'time [s]', ylabel: 'velocity [m/s]' },
    )
  }

  return (
    <LabSplit
      title="Turbulent velocity: fluctuations on a mean"
      sub="arrows near a wall; the yellow point is the probe of the plot"
      cam={{ dist: 9, az: -90, el: 8, target: [0, 0, 1.2] }}
      grid={false}
      draw={draw}
      readout={`u=\\bar u+u'\\qquad \\bar u=${fmt(mean(Z0))}\\ \\text{m/s}\\qquad \\text{intensity}\\ \\dfrac{u'_{rms}}{U}\\approx${fmt(v.I)}\\qquad -\\rho\\,\\overline{u'w'}=${fmt(-1000 * uv, 2)}\\ \\text{Pa (water, last 10 s)}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="U"
            label="U"
            name="mean stream speed"
            def="Mean speed at the top of the picture. The pattern of eddies is carried along with it."
            min={0.2}
            max={3}
            step={0.1}
            unit=" m/s"
          />
          <Sl
            v={v}
            set={set}
            k="I"
            label="I"
            name="turbulence intensity"
            def="Size of the fluctuations as a share of the stream speed. Pipes have a few per cent; wakes much more."
            min={0}
            max={0.3}
            step={0.01}
          />
          <Btn on={v.show === 'mean'} onClick={() => set('show', v.show === 'mean' ? 'all' : 'mean')}>
            Mean only
          </Btn>
          <Btn on={clock.playing} onClick={clock.toggle}>
            {clock.playing ? 'Pause' : 'Play'}
          </Btn>
          <Btn onClick={clock.step}>Step</Btn>
          <Note>
            This field is a sum of a few waves, chosen to have no divergence. It shows what averaging does; it
            is not a solution of the Navier–Stokes equations.
          </Note>
        </>
      }
    >
      <Box size={[6, 1.5, 0.08]} position={[0, 0, -0.04]} color="#8fa3c7" />
      {grid.map((p) => {
        const f = v.show === 'mean' ? [0, 0, 0] : at(p[0], p[1], p[2], clock.t)
        return (
          <Vector
            key={p.join()}
            at={p}
            v={[(mean(p[2]) + f[0]) * scale, f[1] * scale, f[2] * scale]}
            color={f[2] > 0 ? '#ffb347' : '#4da3ff'}
            th={0.018}
          />
        )
      })}
      <Path
        points={lin(0, 2.4, 30).map((z): Vec3 => [-3.2 + mean(z) * scale, 0, z])}
        color="#ff5560"
        width={3}
      />
      <Pt p={[0, 0, Z0]} r={0.09} color="#ffe066" />
      <Label position={[-3, 0, 2.7]}>mean profile</Label>
      <Label position={[0, 0, -0.35]}>wall</Label>
    </LabSplit>
  )
}
