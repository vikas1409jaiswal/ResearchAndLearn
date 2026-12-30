import { Note, Sl, Slider } from '@shared/components/Controls'
import { LabSplit, Lab2D } from '@shared/components/Lab'
import { C, plotBox, arrow, line, text } from '@shared/draw'
import { Label } from '@shared/three/parts/basic'
import { GridSurface } from '@shared/three/parts/GridSurface'
import { Particles } from '@shared/three/parts/Particles'
import { cssColor } from '@shared/three/math/color'
import { type Vec3 } from '@shared/three/math/vec'
import { useClock } from '@shared/three/useClock'
import { fmt, lin, useVals } from '@shared/vals'
import { venturi, torricelli } from '../lib/motion.ts'
import { useState } from 'react'

/** Diameter along the meter, x from −3 to 3: wide, narrowing, throat, widening slowly, wide. */
function diameter(x: number, D1: number, D2: number) {
  if (x < -2 || x > 2) return D1
  if (x < -0.8) return D1 + ((D2 - D1) * (x + 2)) / 1.2
  if (x < 0) return D2
  return D2 + ((D1 - D2) * x) / 2
}
const S = 8 // picture units for one metre of diameter

function VenturiLab() {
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
  // Water boils at about -99 kPa gauge; Bernoulli no longer holds below that
  const ideal = (x: number) => 50 + (500 * (r.v1 ** 2 - speed(x) ** 2)) / 1000
  const cavitates = xs.some((x) => ideal(x) < -99)
  const pressure = (x: number) => Math.max(-99, ideal(x))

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
      readout={`v_1=${fmt(r.v1)},\\ v_2=${fmt(r.v2)}\\ \\text{m/s}\\qquad p_1-p_2=\\tfrac12\\rho(v_2^2-v_1^2)=${fmt(r.dp / 1000)}\\ \\text{kPa}${cavitates ? '\\quad\\text{the water would cavitate at the throat}' : ''}`}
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

const g0 = 9.81
function Torricelli() {
  const [H, setH] = useState(4)
  const [y, setY] = useState(1.5) // orifice height above the floor
  const { v, range } = torricelli(H, y)
  const draw = (g: CanvasRenderingContext2D, W: number, Hh: number) => {
    const sc = Math.min((Hh - 70) / 6, 70),
      x0 = 100,
      fy = Hh - 40
    g.fillStyle = '#26324a'
    g.fillRect(0, fy, W, 40)
    g.fillStyle = '#1d4e89'
    g.fillRect(x0 - 70, fy - H * sc, 70, H * sc)
    g.strokeStyle = '#8fa3c7'
    g.lineWidth = 4
    g.beginPath()
    g.moveTo(x0 - 70, fy - 6 * sc)
    g.lineTo(x0 - 70, fy)
    g.lineTo(x0, fy)
    g.lineTo(x0, fy - y * sc - 5)
    g.moveTo(x0, fy - y * sc + 5)
    g.lineTo(x0, fy - 6 * sc)
    g.stroke()
    // jet path: x = v t, drop = g t²/2
    const pts: [number, number][] = []
    const T = Math.sqrt((2 * y) / g0)
    for (let i = 0; i <= 40; i++) {
      const t = (T * i) / 40
      pts.push([x0 + v * t * sc, fy - y * sc + 0.5 * g0 * t * t * sc])
    }
    line(g, pts, C.cyan, 3)
    arrow(g, x0 + 4, fy - y * sc, x0 + 4 + Math.min(70, v * 7), fy - y * sc, C.orange, 2)
    text(g, `v = ${v.toFixed(1)} m/s`, x0 + 10, fy - y * sc - 10, C.orange)
    g.strokeStyle = C.axis
    g.setLineDash([4, 4])
    g.beginPath()
    g.moveTo(x0 + range * sc, fy - 12)
    g.lineTo(x0 + range * sc, fy + 6)
    g.stroke()
    g.setLineDash([])
    text(g, `range ${range.toFixed(2)} m`, x0 + range * sc, fy + 22, C.text, 12, 'center')
    // range-vs-orifice-height curve
    const ys: number[] = [],
      rs: number[] = []
    for (let k = 0; k <= 50; k++) {
      const yy = (H * k) / 50
      ys.push(yy)
      rs.push(2 * Math.sqrt(Math.max((H - yy) * yy, 0)))
    }
    const { X, Y } = plotBox(g, { x: W - 250, y: 30, w: 200, h: 150 }, [{ x: ys, y: rs, color: C.orange }], {
      xlabel: 'orifice height y (m)',
      ylabel: 'range (m)',
    })
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X(y), Y(range), 4, 0, 7)
    g.fill()
  }
  return (
    <Lab2D
      title="Tank with an orifice — Torricelli's law"
      sub="Bernoulli between the free surface and the jet"
      draw={draw}
      readout={`v=\\sqrt{2g(H-y)}=${v.toFixed(2)}\\ \\text{m/s}\\qquad x=2\\sqrt{y\\,(H-y)}=${range.toFixed(2)}\\ \\text{m}\\qquad x_{max}=H\\ \\text{at}\\ y=H/2`}
      controls={
        <>
          <Slider
            label="H"
            value={H}
            min={1}
            max={6}
            step={0.1}
            unit=" m"
            name="water level"
            def="Height of the free surface above the floor (kept constant — a large tank)."
            onChange={(v) => {
              setH(v)
              setY((p) => Math.min(p, v - 0.1))
            }}
          />
          <Slider
            label="y"
            value={y}
            min={0.1}
            max={Math.max(H - 0.1, 0.2)}
            step={0.05}
            unit=" m"
            name="orifice height"
            def="Height of the hole above the floor. The jet speed depends on the depth below the surface, H − y."
            onChange={setY}
          />
          <Note>
            Deeper hole → faster jet but shorter fall. The product is largest at mid-height, which is why the
            range curve peaks at y = H/2.
          </Note>
        </>
      }
    />
  )
}

export default function L05Bernoulli() {
  return (
    <>
      <VenturiLab />
      <Torricelli />
    </>
  )
}
