import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

/** Self-excited (shunt) DC generator: magnetisation curve E(If) at 1200 rpm and the field-resistance line V = Rf If. */
const E0 = (i: number, n: number) => (n / 1200) * (6 + (240 * i) / (0.45 + i))
export default function L11DcGenBuildup() {
  const [v, set] = useVals({ Rf: 100, n: 1200 })
  const Rcrit = (() => {
    // slope of the magnetisation curve at origin for this speed
    const h = 1e-4
    return (E0(h, v.n) - E0(0, v.n)) / h
  })()
  // build-up: L di/dt = E(i) − Rf i, L = 10 H
  const ts: number[] = [],
    is: number[] = [],
    Vs: number[] = []
  let i = 0,
    t = 0
  const L = 8,
    dt = 0.01
  for (let k = 0; k < 1500; k++) {
    ts.push(t)
    is.push(i)
    Vs.push(v.Rf * i)
    i += ((E0(i, v.n) - v.Rf * i) / L) * dt
    t += dt
  }
  const Vfinal = Vs[Vs.length - 1],
    ifin = is[is.length - 1]
  const iaxis = lin(0, 3, 120)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const { X, Y } = plotBox(
      g,
      { x: 70, y: 24, w: W * 0.43, h: H - 80 },
      [
        { x: iaxis, y: iaxis.map((q) => E0(q, v.n)), color: C.blue, label: 'magnetisation curve' },
        { x: iaxis, y: iaxis.map((q) => v.Rf * q), color: C.orange, label: 'field-resistance line' },
      ],
      { xlabel: 'field current I_f [A]', ylabel: 'E_A [V]', xr: [0, 3], yr: [0, 300] },
    )
    g.fillStyle = C.green
    g.beginPath()
    g.arc(X(ifin), Y(Vfinal), 6, 0, 7)
    g.fill()
    plotBox(
      g,
      { x: 70 + W * 0.43 + 70, y: 24, w: W - (70 + W * 0.43 + 70) - 30, h: H - 80 },
      [{ x: ts, y: Vs, color: C.green, label: 'terminal voltage build-up' }],
      { xlabel: 'time [s]', xr: [0, 15], yr: [0, 300] },
    )
  }
  return (
    <Lab2D
      title="Self-excited DC generator: voltage build-up"
      sub="residual flux + positive feedback until the field line meets the magnetisation curve"
      draw={draw}
      readout={`R_{crit}\\approx${fmt(Rcrit, 0)}\\ \\Omega\\quad \\text{${v.Rf < Rcrit ? 'builds up to' : 'fails: stays at residual'}}\\ V_t=${fmt(Vfinal, 0)}\\ \\text{V}\\quad I_f=${fmt(ifin, 2)}\\ \\text{A}`}
      controls={
        <>
          <Slider
            label="R_f"
            name="field circuit resistance"
            def="Shunt field winding plus adjustable resistor."
            value={v.Rf}
            min={20}
            max={400}
            step={5}
            unit=" Ω"
            onChange={(x) => set('Rf', x)}
          />
          <Slider
            label="n"
            name="prime-mover speed"
            def="Speed of the armature; E_A is proportional to speed."
            value={v.n}
            min={600}
            max={1800}
            step={50}
            unit=" rpm"
            onChange={(x) => set('n', x)}
          />
          <Note>
            A little residual flux gives a small voltage, which pushes a small field current, which
            strengthens the flux — a positive feedback loop that saturates where the field-resistance line
            crosses the magnetisation curve. If R_f exceeds the critical value (slope of the curve at the
            origin) the line stays above the curve, and no voltage builds up. Lower speed also lowers the
            curve and the critical resistance. Terminal voltage is raised by cutting R_f.
          </Note>
        </>
      }
    />
  )
}
