import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { type Cx, cabs, cadd, carg, cpar } from '@shared/numeric'
import { fmt, lin, useVals } from '@shared/vals'

/** 4-pole, 50 Hz, 400 V (line), Y-connected motor; per-phase exact equivalent circuit. */
export default function L10InductionPower() {
  const [v, set] = useVals({ s: 0.04, R1: 0.5, R2: 0.4, X: 1.2, Xm: 40, Prot: 400 })
  const V = 400 / Math.sqrt(3),
    ws = (2 * Math.PI * 1500) / 60
  const calc = (s: number) => {
    const Z2: Cx = [v.R2 / s, v.X],
      Zf = cpar([0, v.Xm], Z2),
      Zin = cadd([v.R1, v.X], Zf),
      I1 = V / cabs(Zin),
      phi = carg(Zin)
    const Eag = I1 * cabs(Zf),
      I2 = Eag / cabs(Z2)
    const Pin = 3 * V * I1 * Math.cos(phi),
      Pscl = 3 * I1 * I1 * v.R1,
      Pag = Pin - Pscl,
      Prcl = s * Pag,
      Pconv = Pag - Prcl,
      Pout = Pconv - v.Prot
    return {
      I1,
      I2,
      pf: Math.cos(phi),
      Pin,
      Pscl,
      Pag,
      Prcl,
      Pconv,
      Pout,
      eta: Pin > 0 ? Math.max(0, Pout) / Pin : 0,
      T: Pconv / (ws * (1 - s)),
    }
  }
  const r = calc(v.s),
    ss = lin(0.005, 0.15, 80),
    rr = ss.map(calc)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const bx = 30,
      bw = W * 0.42,
      steps: [string, number, string][] = [
        ['P_in', r.Pin, C.blue],
        ['P_SCL (stator Cu)', r.Pscl, C.red],
        ['P_AG', r.Pag, C.cyan],
        ['P_RCL (rotor Cu)', r.Prcl, C.red],
        ['P_conv', r.Pconv, C.green],
        ['P_rot (fric+wind)', v.Prot, C.red],
        ['P_out', Math.max(0, r.Pout), C.orange],
      ]
    const mx = Math.max(r.Pin, 1)
    steps.forEach(([lab, val, col], i) => {
      const y = 24 + i * ((H - 60) / 7),
        w = (val / mx) * bw
      g.fillStyle = col
      g.fillRect(bx, y, Math.max(w, 1), 22)
      text(g, `${lab}  ${(val / 1000).toFixed(2)} kW`, bx + 4, y + 16, '#fff', 11)
    })
    const px = W * 0.5
    const { X, Y } = plotBox(
      g,
      { x: px + 40, y: 24, w: W - px - 70, h: H - 80 },
      [
        { x: ss, y: rr.map((q) => q.eta), color: C.green, label: 'efficiency' },
        { x: ss, y: rr.map((q) => q.pf), color: C.blue, label: 'power factor' },
      ],
      { xlabel: 'slip s', xr: [0.005, 0.15], yr: [0, 1] },
    )
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(X(v.s), Y(r.eta), 5, 0, 7)
    g.fill()
    g.beginPath()
    g.arc(X(v.s), Y(r.pf), 5, 0, 7)
    g.fill()
  }
  return (
    <Lab2D
      title="Induction motor: equivalent circuit and power-flow"
      sub="from electrical input to shaft output — where every watt goes"
      draw={draw}
      readout={`P_{AG}=${fmt(r.Pag / 1000, 2)}\\ \\text{kW}\\quad P_{RCL}=sP_{AG}=${fmt(r.Prcl, 0)}\\ \\text{W}\\quad P_{conv}=(1-s)P_{AG}=${fmt(r.Pconv / 1000, 2)}\\ \\text{kW}\\quad \\tau=${fmt(r.T, 1)}\\ \\text{N·m}\\quad I_1=${fmt(r.I1, 1)}\\ \\text{A}\\quad \\text{pf}=${fmt(r.pf, 2)}\\quad \\eta=${fmt(r.eta * 100, 1)}\\%`}
      controls={
        <>
          <Slider
            label="s"
            name="slip"
            def="Fractional slip (n_s − n)/n_s."
            value={v.s}
            min={0.005}
            max={0.15}
            step={0.005}
            unit=""
            onChange={(x) => set('s', x)}
          />
          <Slider
            label="R_1"
            name="stator resistance"
            def="Per-phase stator resistance."
            value={v.R1}
            min={0.1}
            max={1.5}
            step={0.05}
            unit=" Ω"
            onChange={(x) => set('R1', x)}
          />
          <Slider
            label="R_2"
            name="rotor resistance (referred)"
            def="Rotor resistance referred to the stator."
            value={v.R2}
            min={0.1}
            max={1.5}
            step={0.05}
            unit=" Ω"
            onChange={(x) => set('R2', x)}
          />
          <Slider
            label="X"
            name="leakage reactance"
            def="Stator and referred rotor leakage reactance (each)."
            value={v.X}
            min={0.3}
            max={3}
            step={0.1}
            unit=" Ω"
            onChange={(x) => set('X', x)}
          />
          <Slider
            label="X_m"
            name="magnetising reactance"
            def="Magnetising branch reactance."
            value={v.Xm}
            min={10}
            max={80}
            step={2}
            unit=" Ω"
            onChange={(x) => set('Xm', x)}
          />
          <Slider
            label="P_{rot}"
            name="rotational loss"
            def="Friction, windage and stray losses (constant)."
            value={v.Prot}
            min={0}
            max={1000}
            step={50}
            unit=" W"
            onChange={(x) => set('Prot', x)}
          />
          <Note>
            Air-gap power crosses from stator to rotor; the rotor keeps fraction (1−s) as mechanical power and
            dissipates s·P_AG as copper loss, so P_AG : P_RCL : P_conv = 1 : s : 1−s. This is why an induction
            motor must run at low slip for high efficiency. Core loss is lumped into P_rot here. Power factor
            is poor at light load (magnetising current dominates) and rises with load.
          </Note>
        </>
      }
    />
  )
}
