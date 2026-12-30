import { Btn, Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { Box, Label, Path } from '@shared/three/parts/basic'
import { Legend } from '@shared/three/parts/text'
import { cssColor } from '@shared/three/math/color'
import type { Vec3 } from '@shared/three/math/vec'
import { useClock } from '@shared/three/useClock'
import { fmt, lin, useVals } from '@shared/vals'
import { turbojet } from '../lib/jet.ts'
import { GridSurface } from '@shared/three/parts/GridSurface'

// The casing: position along the engine and radius, with the station it belongs to
const PROFILE: [number, number, number][] = [
  [-2.6, 0.9, 1],
  [-1.8, 1, 1],
  [-0.5, 0.75, 2],
  [0.6, 0.85, 3],
  [1.3, 0.75, 4],
  [2.6, 0.45, 5],
]
const TOP = 2000

export default function L18Turbojet() {
  const [v, set] = useVals({ M0: 0.8, rc: 12, T4: 1500 })
  const r = turbojet(v.M0, v.rc, v.T4)
  const clock = useClock(4)
  const turn = (clock.t / 4) * 2 * Math.PI

  // Open towards the viewer, so that the inside can be seen
  const angles = lin(0.15 * Math.PI, 1.35 * Math.PI, 30)
  const rows: Vec3[][] = angles.map((a) =>
    PROFILE.map(([x, rad]) => [x, rad * Math.cos(a), rad * Math.sin(a)]),
  )
  const rotor = (x: number, radius: number, blades: number, color: string) =>
    Array.from({ length: blades }, (_, i) => {
      const a = turn + (i / blades) * 2 * Math.PI
      return (
        <Path
          key={`${x}-${i}`}
          points={[
            [x, 0.2 * Math.cos(a), 0.2 * Math.sin(a)],
            [x, radius * Math.cos(a), radius * Math.sin(a)],
          ]}
          color={color}
          width={3}
        />
      )
    })

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const step = (W - 40) / r.stations.length
    const bars = (
      title: string,
      values: number[],
      top: number,
      y: number,
      h: number,
      color: string,
      digits: number,
    ) => {
      text(g, title, 12, y - 8, C.text, 12)
      values.forEach((value, i) => {
        const tall = (Math.max(value, 0) / top) * h,
          x = 20 + i * step
        g.fillStyle = color
        g.fillRect(x + step * 0.15, y + h + 14 - tall, step * 0.7, tall)
        text(g, value.toFixed(digits), x + step / 2, y + h + 10 - tall, C.text, 11, 'center')
        text(
          g,
          r.stations[i].name.split(' ')[0].replace('ambient', '0'),
          x + step / 2,
          y + h + 30,
          C.axis,
          11,
          'center',
        )
      })
    }
    const h = H / 2 - 74
    const Ts = r.stations.map((s) => s.T),
      ps = r.stations.map((s) => s.p)
    bars('temperature [K]', Ts, Math.max(...Ts), 28, h, C.red, 0)
    bars('pressure [kPa]', ps, Math.max(...ps), H / 2 + 14, h, C.blue, 0)
  }

  return (
    <LabSplit
      title="Turbojet engine, cut open"
      sub="the casing is coloured by the temperature of the gas; stations 0, 2, 3, 4, 5 and 9"
      cam={{ dist: 7.5, az: -80, el: 16, target: [0, 0, 0] }}
      grid={false}
      draw={draw}
      overlay={<Legend title="temperature" min={0} max={TOP / 1000} unit="×1000 K" />}
      readout={
        r.ok
          ? `V_9=${fmt(r.Ve, 0)}\\ \\text{m/s}\\quad F/\\dot m=V_9-V_0=${fmt(r.F, 0)}\\ \\text{N s/kg}\\quad \\text{TSFC}=${fmt(r.tsfc, 3)}\\ \\text{kg/(N h)}\\quad \\eta_p=${fmt(r.etaP, 2)}\\quad \\eta_o=${fmt(r.etaO, 2)}`
          : '\\text{no thrust: the turbine and nozzle cannot do their work at these settings}'
      }
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="M0"
            label="M_0"
            name="flight Mach number"
            def="Flight speed over the speed of sound at 11 km (216.7 K, 22.6 kPa)."
            min={0}
            max={2.5}
            step={0.05}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="rc"
            label="r_c"
            name="compressor pressure ratio"
            def="Stagnation pressure after the compressor over that before it."
            min={2}
            max={40}
            step={0.5}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="T4"
            label="T_4"
            name="turbine inlet temperature"
            def="Stagnation temperature after the combustor."
            min={1000}
            max={2000}
            step={20}
            unit=" K"
          />
          <Btn on={clock.playing} onClick={clock.toggle}>
            {clock.playing ? 'Pause' : 'Play'}
          </Btn>
          <Note>
            From left to right: inlet, compressor, combustor, turbine, nozzle. The turbine drives only the
            compressor, so T₄ − T₅ = T₃ − T₂.
          </Note>
        </>
      }
    >
      <GridSurface rows={rows} color={(_, i) => cssColor(r.stations[PROFILE[i][2]].T / TOP)} opacity={0.55} />
      <Path
        points={[
          [-2.2, 0, 0],
          [1.6, 0, 0],
        ]}
        color="#c7d2ea"
        width={6}
      />
      {[-1.7, -1.3, -0.9].map((x) => rotor(x, 0.8 - (x + 1.7) * 0.2, 10, '#c7d2ea'))}
      {[1].map((x) => rotor(x, 0.72, 12, '#ffd74d'))}
      {[0.6, 2.6, 4.2].map((a) => (
        <Box
          key={a}
          size={[0.7, 0.2, 0.2]}
          position={[0, 0.5 * Math.cos(a), 0.5 * Math.sin(a)]}
          color="#ff7a45"
        />
      ))}
      <Label position={[-1.3, 0, 1.3]}>compressor</Label>
      <Label position={[0, 0, -1.2]}>combustor</Label>
      <Label position={[1.1, 0, 1.2]}>turbine</Label>
      <Label position={[2.9, 0, 0.7]}>nozzle</Label>
    </LabSplit>
  )
}
