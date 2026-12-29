import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { type Cx, cabs, cadd, cpar } from '@shared/numeric'
import { fmt, lin, useVals } from '@shared/vals'

/** Single-phase induction motor by the double-revolving-field theory (referred to the stator, per unit scale). */
export default function L12SinglePhase() {
  const [v, set] = useVals({ R1: 2, X1: 2.5, R2: 4, X2: 2.5, Xm: 60 })
  const V = 230
  const T = (s: number) => {
    const Zf = cpar([0, v.Xm / 2], [v.R2 / (2 * s), v.X2 / 2]),
      Zb = cpar([0, v.Xm / 2], [v.R2 / (2 * (2 - s)), v.X2 / 2])
    const Zin: Cx = cadd([v.R1, v.X1], cadd(Zf, Zb)),
      I = V / cabs(Zin),
      ws = (2 * Math.PI * 1500) / 60
    return { f: (I * I * Zf[0]) / ws, b: (I * I * Zb[0]) / ws }
  }
  const ss = lin(0.005, 1.995, 200),
    tf = ss.map((s) => T(s).f),
    tb = ss.map((s) => -T(s).b),
    tn = ss.map((_, i) => tf[i] + tb[i])
  const n = ss.map((s) => (1 - s) * 1500)
  const tStart = T(1.0).f - T(1.0).b
  const imax = tn.indexOf(Math.max(...tn))
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    plotBox(
      g,
      { x: 70, y: 24, w: W - 110, h: H - 80 },
      [
        { x: n, y: tf, color: C.blue, label: 'forward field' },
        { x: n, y: tb, color: C.orange, label: 'backward field' },
        { x: n, y: tn, color: C.green, label: 'net torque' },
      ],
      { xlabel: 'rotor speed [rpm]', ylabel: 'torque [N·m]', xr: [-1500, 1500] },
    )
  }
  return (
    <Lab2D
      title="Single-phase induction motor — double revolving field"
      sub="a pulsating field = two opposite rotating fields; net torque is zero at standstill"
      draw={draw}
      readout={`T_{start}=${fmt(tStart, 3)}\\ \\text{N·m}\\quad T_{net}=T_f-T_b\\quad T_{max}=${fmt(tn[imax], 2)}\\ \\text{N·m at }${fmt(n[imax], 0)}\\ \\text{rpm}\\quad \\text{(zero at }s=1\\text{: not self-starting)}`}
      controls={
        <>
          <Slider
            label="R_1"
            name="stator resistance"
            def="Main winding resistance."
            value={v.R1}
            min={0.5}
            max={6}
            step={0.25}
            unit=" Ω"
            onChange={(x) => set('R1', x)}
          />
          <Slider
            label="R_2"
            name="rotor resistance (referred)"
            def="Rotor resistance referred to the stator."
            value={v.R2}
            min={1}
            max={12}
            step={0.5}
            unit=" Ω"
            onChange={(x) => set('R2', x)}
          />
          <Slider
            label="X_2"
            name="rotor leakage"
            def="Rotor leakage reactance."
            value={v.X2}
            min={1}
            max={8}
            step={0.25}
            unit=" Ω"
            onChange={(x) => set('X2', x)}
          />
          <Slider
            label="X_m"
            name="magnetising reactance"
            def="Magnetising reactance of the single winding."
            value={v.Xm}
            min={20}
            max={120}
            step={5}
            unit=" Ω"
            onChange={(x) => set('Xm', x)}
          />
          <Note>
            A single winding produces an alternating (not rotating) field. Resolve it into two fields of half
            amplitude turning in opposite directions; the rotor sees slip s to the forward one and 2−s to the
            backward. At rest the two torques cancel exactly: no starting torque, hence split-phase,
            capacitor-start or shaded-pole windings give a second phase. Once spinning either way, the forward
            torque wins, and the net curve has the familiar induction-motor shape, with a dip at high speed
            because of the backward field.
          </Note>
        </>
      }
    />
  )
}
