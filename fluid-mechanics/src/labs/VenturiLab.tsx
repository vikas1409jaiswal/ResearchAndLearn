import { Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { Label } from '@shared/three/parts/basic'
import { GridSurface } from '@shared/three/parts/GridSurface'
import { Particles } from '@shared/three/parts/Particles'
import { cssColor } from '@shared/three/math/color'
import type { Vec3 } from '@shared/three/math/vec'
import { useClock } from '@shared/three/useClock'
import { fmt, lin, useVals } from '@shared/vals'
import { venturi } from '../lib/motion.ts'

/** Diameter along the meter, x from −3 to 3: wide, narrowing, throat, widening slowly, wide. */
function diameter(x: number, D1: number, D2: number) {
  if (x < -2 || x > 2) return D1
  if (x < -0.8) return D1 + ((D2 - D1) * (x + 2)) / 1.2
  if (x < 0) return D2
  return D2 + ((D1 - D2) * x) / 2
}
const S = 8 // picture units for one metre of diameter

export function VenturiLab() {
  const [v, set] = useVals({ D1: 150, D2: 75, Q: 20 })
  const D2 = Math.min(v.D2, v.D1 - 10)
  const q = v.Q / 1000
  const r = venturi(v.D1 / 1000, D2 / 1000, q)
  const radius = (x: number) => (diameter(x, v.D1, D2) / 2000) * S
  const speed = (x: number) => q / ((Math.PI * (diameter(x, v.D1, D2) / 1000) ** 2) / 4)
  const clock = useClock(12)
  const xs = lin(-3, 3, 60)
  const wall: Vec3[][] = lin(Math.PI * 0.15, Math.PI * 1.15, 16).map((a) =>
    xs.map((x): Vec3 => [x, radius(x) * Math.cos(a), radius(x) * Math.sin(a)]),
  )
  // Markers: each is at a fixed time along its streamline, so it moves faster in the throat
  const times = xs.reduce<number[]>((t, x, i) => (i ? [...t, t[i - 1] + 0.1 / speed(x)] : [0]), [])
  const total = times[times.length - 1]
  const where = (time: number) => {
    const i = Math.max(
      1,
      times.findIndex((t) => t >= time),
    )
    return xs[i - 1] + ((time - times[i - 1]) / (times[i] - times[i - 1])) * 0.1
  }
  const dots: Vec3[] = []
  for (let k = 0; k < 9; k++) {
    const share = k === 0 ? 0 : 0.6
    const a = (k / 8) * 2 * Math.PI
    for (let j = 0; j < 12; j++) {
      const x = where((((j / 12 + clock.t / 12) % 1) * total) % total)
      dots.push([x, share * radius(x) * Math.cos(a), share * radius(x) * Math.sin(a)])
    }
  }
  const pressure = (x: number) => 50 + (500 * (r.v1 ** 2 - speed(x) ** 2)) / 1000

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const p = xs.map(pressure)
    plotBox(g, { x: 56, y: 30, w: W - 76, h: H - 80 }, [{ x: xs, y: p, color: C.green, label: 'pressure' }], {
      xr: [-3, 3],
      yr: [Math.min(...p, 0), 60],
      xlabel: 'position along the meter',
      ylabel: 'gauge pressure [kPa]',
    })
  }

  return (
    <LabSplit
      title="Venturi meter with streamlines"
      sub="colour of the wall shows the speed: the pressure drops where the flow speeds up"
      cam={{ dist: 8, az: -90, el: 12, target: [0, 0, 0] }}
      grid={false}
      draw={draw}
      readout={`v_1=${fmt(r.v1)},\\ v_2=${fmt(r.v2)}\\ \\text{m/s}\\qquad p_1-p_2=\\tfrac12\\rho(v_2^2-v_1^2)=${fmt(r.dp / 1000)}\\ \\text{kPa}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="D1"
            label="D_1"
            name="pipe diameter"
            def="Diameter of the wide pipe."
            min={100}
            max={200}
            step={5}
            unit=" mm"
          />
          <Sl
            v={{ ...v, D2 }}
            set={set}
            k="D2"
            label="D_2"
            name="throat diameter"
            def="Diameter of the throat. It is kept at least 10 mm below the pipe diameter."
            min={40}
            max={140}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="Q"
            label="Q"
            name="flow rate"
            def="Volume of water passing per second."
            min={2}
            max={40}
            step={1}
            unit=" L/s"
          />
          <Note>
            The markers crowd through the throat faster. The pressure at the inlet is held at 50 kPa gauge; a
            negative value in the throat means a partial vacuum. This ideal model has no losses.
          </Note>
        </>
      }
    >
      <GridSurface rows={wall} color={(_, i) => cssColor(speed(xs[i]) / 6)} opacity={0.5} />
      <Particles points={dots} r={0.035} color="#ffffff" />
      <Label position={[-2.5, 0, radius(-2.5) + 0.3]}>inlet 1</Label>
      <Label position={[-0.4, 0, radius(-0.4) + 0.3]}>throat 2</Label>
      <Label position={[2.5, 0, radius(2.5) + 0.3]}>outlet</Label>
    </LabSplit>
  )
}
