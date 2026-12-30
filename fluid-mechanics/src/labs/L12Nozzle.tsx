import { useMemo } from 'react'
import { Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { Label, Path, arcPoints } from '@shared/three/parts/basic'
import { GridSurface } from '@shared/three/parts/GridSurface'
import { cssColor } from '@shared/three/math/color'
import type { Vec3 } from '@shared/three/math/vec'
import { fmt, lin, useVals } from '@shared/vals'
import { nozzle } from '../lib/flow.ts'

export default function L12Nozzle() {
  const [v, set] = useVals({ pb: 0.7, Ae: 2, k: 1.4 })
  const sol = useMemo(() => nozzle(v.Ae, v.pb, v.k), [v.Ae, v.pb, v.k])
  // The radius goes as the root of the area; the picture is 5 long with a throat radius of 0.45
  const radius = (x: number) => 0.45 * Math.sqrt(sol.area(x))
  const X = (x: number) => x * 5 - 2.5
  const xs = lin(0, 1, 60)
  const wall: Vec3[][] = lin(Math.PI * 0.2, Math.PI * 1.2, 18).map((a) =>
    xs.map((x): Vec3 => [X(x), radius(x) * Math.cos(a), radius(x) * Math.sin(a)]),
  )
  const mach = (x: number) => sol.M[Math.round(x * 200)]
  const ring = (x: number) => arcPoints(radius(x), 0, 2 * Math.PI).map(([p, q]): Vec3 => [X(x), p, q])

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const h = (H - 110) / 2
    plotBox(
      g,
      { x: 46, y: 30, w: W - 66, h },
      [
        { x: sol.xs, y: sol.p, color: C.blue, label: 'p / p₀' },
        { x: [0, 1], y: [v.pb, v.pb], color: C.red, dash: [4, 4], label: 'back pressure' },
      ],
      { xr: [0, 1], yr: [0, 1] },
    )
    plotBox(
      g,
      { x: 46, y: h + 64, w: W - 66, h },
      [
        { x: sol.xs, y: sol.M, color: C.orange, label: 'Mach number' },
        { x: [0, 1], y: [1, 1], color: C.grid },
      ],
      { xlabel: 'x / L', xr: [0, 1], yr: [0, Math.max(1.5, ...sol.M) * 1.1] },
    )
    text(g, sol.regime, 46, 18, C.yellow, 13)
  }

  return (
    <LabSplit
      title="Converging–diverging nozzle with a moving shock"
      sub="colour of the wall is the Mach number; the white disc is a normal shock"
      cam={{ dist: 8, az: -80, el: 14, target: [0, 0, 0] }}
      grid={false}
      draw={draw}
      readout={`P_1=${fmt(sol.P1, 3)}\\quad P_2=${fmt(sol.P2, 3)}\\quad P_3=${fmt(sol.P3, 3)}\\quad M_{e,design}=${fmt(sol.exit)}\\quad M_{exit}=${fmt(sol.M[200])}${sol.shock === null ? '' : `\\quad x_{shock}/L=${fmt(sol.shock)}`}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="pb"
            label="p_b/p_0"
            name="back-pressure ratio"
            def="Pressure behind the exit divided by the reservoir pressure. Lower it to speed the flow up."
            min={0.02}
            max={1}
            step={0.005}
          />
          <Sl
            v={v}
            set={set}
            k="Ae"
            label="A_e/A^*"
            name="exit area ratio"
            def="Exit area over throat area. It fixes the design exit Mach number."
            min={1.2}
            max={6}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="k"
            label="\gamma"
            name="specific-heat ratio"
            def="cp/cv of the gas: 1.4 for air, 1.67 for helium."
            min={1.1}
            max={1.67}
            step={0.01}
          />
          <Note>
            Below P₁ the throat is sonic and the mass flow cannot rise further. Between P₁ and P₂ a shock
            stands in the diverging part and moves to the exit as the back pressure falls.
          </Note>
        </>
      }
    >
      <GridSurface rows={wall} color={(_, i) => cssColor(mach(xs[i]) / 3)} opacity={0.85} />
      {[0, 0.5, 1].map((x) => (
        <Path key={x} points={ring(x)} />
      ))}
      {sol.shock !== null && (
        <>
          <Path points={ring(sol.shock)} width={5} />
          <GridSurface
            rows={lin(0, 1, 3).map((s) => ring(sol.shock!).map(([x, y, z]): Vec3 => [x, y * s, z * s]))}
            color={() => '#ffffff'}
            opacity={0.55}
          />
        </>
      )}
      <Label position={[X(0.5), 0, radius(0.5) + 0.35]}>throat</Label>
      <Label position={[X(0), 0, radius(0) + 0.3]}>inlet</Label>
      <Label position={[X(1), 0, radius(1) + 0.3]}>exit</Label>
    </LabSplit>
  )
}
