import { useState } from 'react'
import { Btn, Choice, Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { Label, Path, arcPoints } from '@shared/three/parts/basic'
import { GridSurface } from '@shared/three/parts/GridSurface'
import { Particles } from '@shared/three/parts/Particles'
import { cssColor } from '@shared/three/math/color'
import type { Vec3 } from '@shared/three/math/vec'
import { useClock } from '@shared/three/useClock'
import { fmt, lin, useVals } from '@shared/vals'
import { G } from '../lib/statics.ts'
import { RE_LAMINAR, friction, pipeProfile } from '../lib/viscous.ts'

const FL = {
  water: ['Water (20 °C)', 1000, 1.0e-3],
  oil: ['Light oil', 880, 30e-3],
  air: ['Air', 1.2, 1.8e-5],
} as const
type F = keyof typeof FL
const R = 1.2 // pipe radius in the picture

export default function L07Pipe() {
  const [fl, setFl] = useState<F>('water')
  const [v, set] = useVals({ D: 50, Q: 2, L: 100, eps: 0.05 })
  const clock = useClock(3600)
  const [, rho, mu] = FL[fl]
  const Dm = v.D / 1000,
    V = v.Q / 1000 / ((Math.PI * Dm * Dm) / 4)
  const Re = (rho * V * Dm) / mu
  const rr = v.eps / v.D
  const f = friction(Math.max(Re, 1), rr)
  const hf = (f * (v.L / Dm) * V * V) / (2 * G),
    dp = rho * G * hf
  const laminar = Re < RE_LAMINAR
  const regime = laminar ? 'laminar' : Re < 4000 ? 'transitional' : 'turbulent'
  // The profile in units of the mean speed, so that its shape shows whatever the flow
  const rows: Vec3[][] = lin(0, 1, 16).map((s) =>
    lin(0, 2 * Math.PI, 40).map((a): Vec3 => [
      pipeProfile(s, laminar) * 1.4,
      s * R * Math.cos(a),
      s * R * Math.sin(a),
    ]),
  )
  const ring = (x: number) => arcPoints(R, 0, 2 * Math.PI).map(([p, q]): Vec3 => [x, p, q])
  const dots: Vec3[] = []
  for (let k = -4; k <= 4; k++)
    for (let j = 0; j < 6; j++) {
      const s = k / 4.4
      dots.push([((j / 6 + (clock.t / 6) * pipeProfile(s, laminar)) % 1) * 6 - 2, 0, s * R])
    }

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const range = (from: number, to: number) => lin(0, 1, 50).map((s) => from * (to / from) ** s)
    const curves = [0, 1e-3, 1e-2, 5e-2].map((e, i) => {
      const x = range(2500, 1e8)
      return {
        x,
        y: x.map((r) => friction(r, e)),
        color: ['#7fe0ff', C.blue, C.purple, C.red][i],
        label: e === 0 ? 'smooth' : `${e}`,
      }
    })
    const x = range(500, 2299)
    const box = plotBox(
      g,
      { x: 52, y: 30, w: W - 72, h: H - 80 },
      [{ x, y: x.map((r) => 64 / r), color: C.yellow, label: '64/Re' }, ...curves],
      {
        logx: true,
        logy: true,
        xr: [500, 1e8],
        yr: [0.007, 0.15],
        xlabel: 'Reynolds number',
        ylabel: 'friction factor f',
      },
    )
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(box.X(Math.min(Math.max(Re, 500), 1e8)), box.Y(Math.min(Math.max(f, 0.007), 0.15)), 6, 0, 7)
    g.fill()
  }

  return (
    <LabSplit
      title="Laminar and turbulent pipe flow"
      sub="left: velocity profile divided by the mean speed · right: the Moody diagram"
      cam={{ dist: 9, az: -70, el: 12, target: [0.8, 0, 0] }}
      grid={false}
      draw={draw}
      readout={`V=${fmt(V)}\\ \\text{m/s}\\quad Re=${fmt(Re, 0)}\\ (\\text{${regime}})\\quad f=${fmt(f, 4)}\\quad h_f=f\\dfrac{L}{D}\\dfrac{V^2}{2g}=${fmt(hf)}\\ \\text{m}\\quad \\Delta p=${fmt(dp / 1000, 1)}\\ \\text{kPa}`}
      controls={
        <>
          <Choice
            label="Fluid"
            value={fl}
            options={Object.entries(FL).map(([k, x]) => [k as F, x[0]] as [F, string])}
            onChange={setFl}
          />
          <Sl
            v={v}
            set={set}
            k="D"
            label="D"
            name="pipe diameter"
            def="Inside diameter of the pipe. At a fixed flow rate the loss varies roughly as D⁻⁵."
            min={10}
            max={200}
            step={1}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="Q"
            label="Q"
            name="flow rate"
            def="Volume flowing per second."
            min={0.05}
            max={30}
            step={0.05}
            unit=" L/s"
          />
          <Sl
            v={v}
            set={set}
            k="L"
            label="L"
            name="pipe length"
            def="Length of the straight pipe."
            min={5}
            max={500}
            step={5}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="eps"
            label="\varepsilon"
            name="roughness"
            def="Mean height of the wall roughness. Commercial steel is about 0.045 mm. It does not matter in laminar flow."
            min={0}
            max={1}
            step={0.005}
            unit=" mm"
          />
          <Btn on={clock.playing} onClick={clock.toggle}>
            {clock.playing ? 'Pause' : 'Play'}
          </Btn>
          <Note>
            Turbulence mixes fast and slow fluid, so the profile is much flatter than the laminar parabola.
          </Note>
        </>
      }
    >
      <GridSurface rows={rows} color={(j) => cssColor(1 - j / 16)} opacity={0.75} />
      <Particles points={dots} r={0.05} color="#ffffff" />
      <Path points={ring(-2)} />
      <Path points={ring(0)} width={3} />
      <Path points={ring(4)} />
      {[0, 1, 2, 3].map((k) => {
        const a = (k * Math.PI) / 2
        return (
          <Path
            key={k}
            points={[
              [-2, R * Math.cos(a), R * Math.sin(a)],
              [4, R * Math.cos(a), R * Math.sin(a)],
            ]}
            color="#8fa3c7"
          />
        )
      })}
      <Label position={[0, 0, R + 0.3]}>pipe wall</Label>
      <Label position={[pipeProfile(0, laminar) * 1.4 + 0.3, 0, 0.2]}>{laminar ? '2 V' : '1.22 V'}</Label>
    </LabSplit>
  )
}
