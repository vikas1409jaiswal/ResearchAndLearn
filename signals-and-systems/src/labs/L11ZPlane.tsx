import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { cabs, cdiv, cpolar, type Cx } from '@shared/numeric'
import { fmt, lin, useVals } from '@shared/vals'

/** H(z) = (1 − z0 z⁻¹) / (1 − 2r cosθ z⁻¹ + r² z⁻²) */
export default function L11ZPlane() {
  const [v, set] = useVals({ r: 0.9, th: 60, z0: 0.5 })
  const th = (v.th * Math.PI) / 180
  const a1 = 2 * v.r * Math.cos(th),
    a2 = v.r * v.r
  const N = 40,
    h: number[] = []
  for (let n = 0; n < N; n++)
    h.push((n === 0 ? 1 : n === 1 ? -v.z0 : 0) + (n >= 1 ? a1 * h[n - 1] : 0) - (n >= 2 ? a2 * h[n - 2] : 0))
  const Hw = (w: number) =>
    cdiv([1 - v.z0 * Math.cos(w), v.z0 * Math.sin(w)], [
      1 - a1 * Math.cos(w) + a2 * Math.cos(2 * w),
      a1 * Math.sin(w) - a2 * Math.sin(2 * w),
    ] as Cx)
  const ws = lin(0, Math.PI, 300),
    mg = ws.map((w) => cabs(Hw(w)))
  const stable = v.r < 1
  const draw = (g: CanvasRenderingContext2D, W: number, Hh: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, Hh)
    const R = Math.min(W * 0.14, (Hh - 100) / 2),
      cx = 40 + R * 1.5,
      cy = Hh / 2 - 10,
      sc = R / 1
    g.strokeStyle = C.axis
    g.lineWidth = 1
    g.beginPath()
    g.arc(cx, cy, R, 0, 7)
    g.moveTo(cx - 1.5 * R, cy)
    g.lineTo(cx + 1.5 * R, cy)
    g.moveTo(cx, cy - 1.5 * R)
    g.lineTo(cx, cy + 1.5 * R)
    g.stroke()
    const X = (a: number) => cx + a * sc,
      Y = (b: number) => cy - b * sc
    const p = cpolar(v.r, th)
    g.strokeStyle = C.red
    g.lineWidth = 3
    for (const q of [p, [p[0], -p[1]]]) {
      g.beginPath()
      g.moveTo(X(q[0]) - 6, Y(q[1]) - 6)
      g.lineTo(X(q[0]) + 6, Y(q[1]) + 6)
      g.moveTo(X(q[0]) - 6, Y(q[1]) + 6)
      g.lineTo(X(q[0]) + 6, Y(q[1]) - 6)
      g.stroke()
    }
    g.strokeStyle = C.blue
    g.lineWidth = 2.5
    g.beginPath()
    g.arc(X(v.z0), Y(0), 6, 0, 7)
    g.stroke()
    text(g, 'unit circle', cx - 28, cy + R + 22, C.axis, 11)
    const bx = cx + 1.5 * R + 50,
      bw = Math.floor((W - bx - 70) / 2),
      h2 = Hh - 80
    plotBox(
      g,
      { x: bx, y: 24, w: bw, h: h2 },
      [{ x: h.map((_, i) => i), y: h, color: stable ? C.green : C.red, label: 'h[n]' }],
      { xlabel: 'n', xr: [0, N - 1] },
    )
    plotBox(
      g,
      { x: bx + bw + 60, y: 24, w: bw, h: h2 },
      [{ x: ws, y: mg, color: C.orange, label: '|H(e^{jω})|' }],
      { xlabel: 'ω [rad/sample]', xr: [0, Math.PI] },
    )
  }
  return (
    <Lab2D
      title="Z-transform: poles, zeros and the unit circle"
      sub="stability ⇔ poles inside |z| = 1; the frequency response lives on the circle"
      draw={draw}
      readout={`H(z)=\\dfrac{1-z_0z^{-1}}{1-2r\\cos\\theta\\,z^{-1}+r^2z^{-2}}\\quad \\text{poles }re^{\\pm j\\theta}=${fmt(v.r, 2)}e^{\\pm j${fmt(v.th, 0)}^\\circ}\\quad \\text{${stable ? 'stable' : 'UNSTABLE'}}\\quad \\text{resonance near }\\omega\\approx${fmt(th, 2)}\\ \\text{rad}`}
      controls={
        <>
          <Slider
            label="r"
            name="pole radius"
            def="Distance of the pole pair from the origin; must be less than 1 for stability of a causal system."
            value={v.r}
            min={0.1}
            max={1.1}
            step={0.01}
            unit=""
            onChange={(q) => set('r', q)}
          />
          <Slider
            label="\theta"
            name="pole angle"
            def="Angle of the poles: sets the resonant frequency."
            value={v.th}
            min={5}
            max={175}
            step={1}
            unit="°"
            onChange={(q) => set('th', q)}
          />
          <Slider
            label="z_0"
            name="zero location"
            def="Real zero on the real axis; placed on the unit circle it creates a null."
            value={v.z0}
            min={-1.2}
            max={1.2}
            step={0.05}
            unit=""
            onChange={(q) => set('z0', q)}
          />
          <Note>
            The DT frequency response is H(z) evaluated on the unit circle, z = e^(jω). A pole near the circle
            at angle θ makes |H| peak near ω = θ; a zero on the circle at angle ω₁ makes it vanish there. The
            impulse response of a pole at r·e^(jθ) is rⁿcos(θn+φ): inside the circle it decays (r below 1), on
            it rings forever, outside it blows up. For a causal system the ROC is |z| above the largest pole
            radius, which includes the unit circle only if stable.
          </Note>
        </>
      }
    />
  )
}
