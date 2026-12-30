import { useState } from 'react'
import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { reducedMotion } from '@shared/three/useClock'
import { C, plotBox } from '@shared/draw'

export default function L01SliderCrank() {
  const [r, setR] = useState(0.05),
    [l, setL] = useState(0.15),
    [th0, setTh] = useState(40),
    [rpm, setRpm] = useState(1500),
    [run, setRun] = useState(() => !reducedMotion())
  const om = (rpm * 2 * Math.PI) / 60
  const pos = (t: number) => r * Math.cos(t) + Math.sqrt(l * l - r * r * Math.sin(t) ** 2)
  const vel = (t: number) =>
    om *
    (-r * Math.sin(t) - (r * r * Math.sin(t) * Math.cos(t)) / Math.sqrt(l * l - r * r * Math.sin(t) ** 2))
  const acc = (t: number) => {
    const d = 1e-4
    return (om * (vel(t + d) - vel(t - d))) / (2 * d)
  }
  const ths: number[] = [],
    xs: number[] = [],
    vs: number[] = [],
    as: number[] = []
  for (let d = 0; d <= 360; d += 2) {
    const t = (d * Math.PI) / 180
    ths.push(d)
    xs.push(pos(t) * 1000)
    vs.push(vel(t))
    as.push(acc(t))
  }
  const draw = (g: CanvasRenderingContext2D, w: number, h: number, tm: number) => {
    const deg = run ? (tm * 60) % 360 : th0,
      t = (deg * Math.PI) / 180
    const sc = Math.min((w * 0.45) / (l + r), 800),
      ox = 60 + r * sc,
      oy = 90
    const bx = ox + r * Math.cos(t) * sc,
      by = oy - r * Math.sin(t) * sc,
      px = ox + pos(t) * sc
    g.fillStyle = '#1b2640'
    g.fillRect(ox - r * sc - 10, oy - 18, (l + 2 * r) * sc + 70, 36)
    g.strokeStyle = C.axis
    g.strokeRect(ox - r * sc - 10, oy - 18, (l + 2 * r) * sc + 70, 36)
    g.strokeStyle = C.blue
    g.lineWidth = 5
    g.beginPath()
    g.moveTo(ox, oy)
    g.lineTo(bx, by)
    g.stroke()
    g.strokeStyle = C.green
    g.lineWidth = 4
    g.beginPath()
    g.moveTo(bx, by)
    g.lineTo(px, oy)
    g.stroke()
    g.fillStyle = C.orange
    g.fillRect(px, oy - 16, 36, 32)
    g.fillStyle = '#fff'
    for (const [x, y] of [
      [ox, oy],
      [bx, by],
      [px, oy],
    ]) {
      g.beginPath()
      g.arc(x, y, 5, 0, 7)
      g.fill()
    }
    const gy = 170,
      gh = (h - gy - 40) / 3 - 6,
      bw = w - 100
    const mk = (idx: number, yy: number, curve: number[], col: string, lab: string) => {
      const { X, Y } = plotBox(
        g,
        { x: 70, y: yy, w: bw, h: gh },
        [{ x: ths, y: curve, color: col, label: lab }],
        { xr: [0, 360] },
      )
      g.fillStyle = '#fff'
      g.beginPath()
      g.arc(X(deg), Y(curve[Math.round(deg / 2) % 181]), 5, 0, 7)
      g.fill()
      void idx
    }
    mk(0, gy, xs, C.orange, 'piston position x (mm)')
    mk(1, gy + gh + 22, vs, C.green, 'velocity (m/s)')
    mk(2, gy + 2 * (gh + 22), as, C.red, 'acceleration (m/s²)')
  }
  const n = l / r
  return (
    <Lab2D
      title="Slider-crank mechanism — piston kinematics"
      sub="engine crank, connecting rod and piston; exact position, velocity and acceleration"
      animate={run}
      draw={draw}
      readout={`n=\\frac{l}{r}=${n.toFixed(1)}\\quad x=r\\cos\\theta+\\sqrt{l^2-r^2\\sin^2\\theta}\\quad a_{max}\\approx r\\omega^2\\left(1+\\tfrac1n\\right)=${(r * om * om * (1 + 1 / n)).toFixed(0)}\\ \\text{m/s}^2`}
      controls={
        <>
          <Btn on={run} onClick={() => setRun(!run)}>
            {run ? '⏸ Pause' : '▶ Run'}
          </Btn>
          <Slider
            label="θ"
            value={th0}
            min={0}
            max={360}
            step={2}
            unit="°"
            name="crank angle"
            def="Angle of the crank from the line of stroke (used when paused)."
            onChange={setTh}
          />
          <Slider
            label="r"
            value={r}
            min={0.02}
            max={0.08}
            step={0.005}
            unit=" m"
            name="crank radius"
            def="Half the stroke of the piston."
            onChange={setR}
          />
          <Slider
            label="l"
            value={l}
            min={0.1}
            max={0.3}
            step={0.01}
            unit=" m"
            name="connecting-rod length"
            def="Distance between crank pin and gudgeon pin."
            onChange={setL}
          />
          <Slider
            label="N"
            value={rpm}
            min={300}
            max={6000}
            step={100}
            unit=" rpm"
            name="crank speed"
            def="Constant crank speed in revolutions per minute."
            onChange={setRpm}
          />
          <Note>
            The piston is <i>not</i> in simple harmonic motion: the finite rod adds a second harmonic ( cos 2θ
            / n ), so acceleration is larger at top dead centre than at bottom. A longer rod (bigger n) makes
            it closer to SHM — and the peak acceleration grows with N², which is why engine speed is limited
            by inertia forces.
          </Note>
        </>
      }
    />
  )
}
