import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L13SliderCrank() {
  const [v, set] = useVals({ r: 0.1, l: 0.3, rpm: 600 })
  const w = (2 * Math.PI * v.rpm) / 60
  const x = (th: number) => v.r * Math.cos(th) + Math.sqrt(Math.max(0, v.l * v.l - (v.r * Math.sin(th)) ** 2))
  const dx = (th: number) => (x(th + 1e-4) - x(th - 1e-4)) / 2e-4,
    ddx = (th: number) => (x(th + 1e-3) - 2 * x(th) + x(th - 1e-3)) / 1e-6
  const draw = (g: CanvasRenderingContext2D, W: number, H: number, tm: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const th = (tm * 1.2) % (2 * Math.PI),
      sc = Math.min((W * 0.42) / (v.r + v.l), 500),
      ox = 50 + v.r * sc,
      oy = H * 0.3
    const cx = ox + v.r * Math.cos(th) * sc,
      cy = oy - v.r * Math.sin(th) * sc,
      px = ox + x(th) * sc
    g.strokeStyle = C.axis
    g.lineWidth = 1
    g.beginPath()
    g.moveTo(30, oy)
    g.lineTo(W * 0.5, oy)
    g.stroke()
    g.strokeStyle = C.axis
    g.beginPath()
    g.arc(ox, oy, v.r * sc, 0, 7)
    g.stroke()
    g.strokeStyle = C.blue
    g.lineWidth = 6
    g.beginPath()
    g.moveTo(ox, oy)
    g.lineTo(cx, cy)
    g.stroke()
    g.strokeStyle = C.orange
    g.beginPath()
    g.moveTo(cx, cy)
    g.lineTo(px, oy)
    g.stroke()
    g.fillStyle = C.green
    g.fillRect(px - 14, oy - 12, 28, 24)
    text(g, 'crank r', ox - 10, oy + v.r * sc + 20, C.blue, 12)
    text(g, 'rod l', (cx + px) / 2, (cy + oy) / 2 - 10, C.orange, 12)
    text(g, 'slider', px - 18, oy + 28, C.green, 12)
    const ths = lin(0, 2 * Math.PI, 360),
      bx = W * 0.52,
      bw = W - bx - 30,
      h3 = (H - 110) / 3
    const mk = (i: number, f: (t: number) => number, col: string, lab: string) => {
      const { X, Y } = plotBox(
        g,
        { x: bx, y: 20 + i * (h3 + 25), w: bw, h: h3 },
        [{ x: ths.map((q) => (q * 180) / Math.PI), y: ths.map(f), color: col, label: lab }],
        { xr: [0, 360], xlabel: i === 2 ? 'crank angle θ [deg]' : undefined },
      )
      g.fillStyle = C.red
      g.beginPath()
      g.arc(X((th * 180) / Math.PI), Y(f(th)), 5, 0, 7)
      g.fill()
    }
    mk(0, x, C.green, 'x [m]')
    mk(1, (t) => dx(t) * w, C.blue, 'v [m/s]')
    mk(2, (t) => ddx(t) * w * w, C.orange, 'a [m/s²]')
  }
  const stroke = 2 * v.r,
    vmax = Math.max(...lin(0, 2 * Math.PI, 720).map((t) => Math.abs(dx(t) * w))),
    amax = v.r * w * w * (1 + v.r / v.l)
  return (
    <Lab2D
      title="Slider–crank mechanism"
      sub="kinematics of the engine mechanism: position, velocity and acceleration of the piston"
      animate
      draw={draw}
      readout={`x=r\\cos\\theta+\\sqrt{l^2-r^2\\sin^2\\theta}\\quad \\text{stroke}=2r=${fmt(stroke * 1000, 0)}\\ \\text{mm}\\quad |v|_{max}=${fmt(vmax, 1)}\\ \\text{m/s}\\quad a_{max}\\approx r\\omega^2\\Big(1+\\dfrac rl\\Big)=${fmt(amax, 0)}\\ \\text{m/s}^2\\quad n=l/r=${fmt(v.l / v.r, 1)}`}
      controls={
        <>
          <Slider
            label="r"
            name="crank radius"
            def="Length of the crank."
            value={v.r}
            min={0.04}
            max={0.15}
            step={0.005}
            unit=" m"
            onChange={(q) => set('r', q)}
          />
          <Slider
            label="l"
            name="rod length"
            def="Length of the connecting rod (should exceed r)."
            value={v.l}
            min={0.2}
            max={0.5}
            step={0.01}
            unit=" m"
            onChange={(q) => set('l', q)}
          />
          <Slider
            label="N"
            name="crank speed"
            def="Crank speed (assumed constant)."
            value={v.rpm}
            min={100}
            max={6000}
            step={100}
            unit=" rpm"
            onChange={(q) => set('rpm', q)}
          />
          <Note>
            The piston’s motion is not a simple harmonic motion: the finite rod length adds a second harmonic,
            x ≈ r cosθ + (r²/4l)cos2θ + const. Velocity and acceleration are derivatives with respect to time
            (multiply d/dθ by ω, d²/dθ² by ω²). The maximum acceleration is at top dead centre and is about
            rω²(1 + r/l); a short rod (small l/r) increases it and skews the curves. The inertia force m·a is
            what balancing and flywheels deal with.
          </Note>
        </>
      }
    />
  )
}
