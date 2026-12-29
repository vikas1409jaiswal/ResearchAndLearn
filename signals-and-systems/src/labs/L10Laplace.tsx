import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { cabs, cdiv, cmul, type Cx } from '@shared/numeric'
import { fmt, lin, useVals } from '@shared/vals'

/** H(s) = (s − z) / ((s − p)(s − p̄)), p = σ + jω. */
export default function L10Laplace() {
  const [v, set] = useVals({ sg: -1, wd: 6, z: -3 })
  const p: Cx = [v.sg, v.wd],
    pc: Cx = [v.sg, -v.wd]
  const H = (w: number): Cx => cdiv([-v.z, w], cmul([-v.sg, w - v.wd], [-v.sg, w + v.wd]))
  // impulse response: h(t) = Σ residues; residue at p: (p−z)/(p−p̄) = (σ−z + jω)/(j2ω)
  const res: Cx = cdiv([v.sg - v.z, v.wd], [0, 2 * v.wd])
  const ts = lin(0, 6, 400),
    h = ts.map((t) => 2 * Math.exp(v.sg * t) * (res[0] * Math.cos(v.wd * t) - res[1] * Math.sin(v.wd * t)))
  // On the jω axis |H| is infinite at the pole itself, so that point is left out
  const ws = lin(0, 20, 400).filter((w) => v.sg !== 0 || w !== v.wd),
    mg = ws.map((w) => cabs(H(w)))
  const stable = v.sg < 0
  const draw = (g: CanvasRenderingContext2D, W: number, Hh: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, Hh)
    const pw = Math.min(W * 0.3, Hh - 90),
      cx = 40 + pw / 2,
      cy = Hh / 2 - 10,
      sc = pw / 24
    g.strokeStyle = C.axis
    g.lineWidth = 1
    g.beginPath()
    g.moveTo(40, cy)
    g.lineTo(40 + pw, cy)
    g.moveTo(cx + 0, cy - pw / 2)
    g.lineTo(cx, cy + pw / 2)
    g.stroke()
    g.fillStyle = 'rgba(61,220,132,.10)'
    if (stable) g.fillRect(40, cy - pw / 2, pw / 2, pw)
    text(g, 'jω', cx + 6, cy - pw / 2 + 12, C.axis, 12)
    text(g, 'σ', 40 + pw - 12, cy - 6, C.axis, 12)
    text(g, 'ROC for causal system: σ > ' + v.sg.toFixed(1), 40, cy + pw / 2 + 24, C.text, 11)
    const X = (a: number) => cx + a * sc,
      Y = (b: number) => cy - b * sc
    g.strokeStyle = C.red
    g.lineWidth = 3
    for (const q of [p, pc]) {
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
    g.arc(X(v.z), Y(0), 6, 0, 7)
    g.stroke()
    const bx = 40 + pw + 60,
      bw = W - bx - 30,
      h2 = (Hh - 110) / 2
    plotBox(
      g,
      { x: bx, y: 24, w: bw, h: h2 },
      [{ x: ts, y: h, color: stable ? C.green : C.red, label: 'impulse response h(t)' }],
      { xlabel: 't [s]', xr: [0, 6] },
    )
    plotBox(
      g,
      { x: bx, y: 24 + h2 + 50, w: bw, h: h2 },
      [{ x: ws, y: mg, color: C.orange, label: '|H(jω)| = distance to zero / distances to poles' }],
      { xlabel: 'ω [rad/s]', xr: [0, 20] },
    )
  }
  return (
    <Lab2D
      title="Laplace transform: poles, zeros and the s-plane"
      sub="pole position sets the impulse response; the jω axis gives the frequency response"
      draw={draw}
      readout={`H(s)=\\dfrac{s-z}{(s-p)(s-\\bar p)},\\ p=${fmt(v.sg, 1)}\\pm j${fmt(v.wd, 1)}\\quad \\text{${stable ? 'stable (poles in LHP)' : 'UNSTABLE: h(t) grows'}}\\quad \\text{decay rate }\\sigma=${fmt(v.sg, 1)}\\ \\text{s}^{-1},\\ \\text{ring freq }${fmt(v.wd, 1)}\\ \\text{rad/s}`}
      controls={
        <>
          <Slider
            label="\sigma"
            name="pole real part"
            def="Real part of the complex pole pair; negative = decaying."
            value={v.sg}
            min={-4}
            max={1.5}
            step={0.1}
            unit=""
            onChange={(q) => set('sg', q)}
          />
          <Slider
            label="\omega_d"
            name="pole imaginary part"
            def="Imaginary part (oscillation frequency)."
            value={v.wd}
            min={0.5}
            max={12}
            step={0.5}
            unit=" rad/s"
            onChange={(q) => set('wd', q)}
          />
          <Slider
            label="z"
            name="zero location"
            def="Real zero position."
            value={v.z}
            min={-10}
            max={10}
            step={0.5}
            unit=""
            onChange={(q) => set('z', q)}
          />
          <Note>
            A pole at p = σ ± jω contributes e^(σt)·cos(ωt + φ) to h(t): moving it left makes the response
            decay faster, moving it right slows it, and crossing the jω axis makes it grow — instability. For
            a causal system the region of convergence is to the right of the right-most pole, and it includes
            the jω axis only if the system is stable. The magnitude at frequency ω is the product of distances
            from jω to the zeros divided by the product of distances to the poles: a pole near the axis
            creates a resonant peak.
          </Note>
        </>
      }
    />
  )
}
