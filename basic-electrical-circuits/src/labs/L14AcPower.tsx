import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, arrow, plotBox, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L14AcPower() {
  const [v, set] = useVals({ V: 230, R: 20, X: 15, Qc: 0 })
  const f = 50,
    w = 2 * Math.PI * f
  const Z2 = v.R * v.R + v.X * v.X,
    I = v.V / Math.sqrt(Z2),
    P = I * I * v.R,
    Q = I * I * v.X,
    S = v.V * I
  const Qn = Q - v.Qc * 1000,
    Sn = Math.hypot(P, Qn),
    pf = S ? P / S : 1,
    pfn = Sn ? P / Sn : 1
  const phi = Math.atan2(v.X, v.R),
    N = 400
  const t: number[] = [],
    pw: number[] = [],
    vi: number[] = [],
    ii: number[] = []
  for (let k = 0; k < N; k++) {
    const tt = (k / N) * 0.04
    t.push(tt * 1000)
    const vv = Math.SQRT2 * v.V * Math.sin(w * tt),
      ic = Math.SQRT2 * I * Math.sin(w * tt - phi)
    pw.push((vv * ic) / 1000)
    vi.push(vv / 10)
    ii.push(ic)
  }
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const lw = W * 0.58
    plotBox(
      g,
      { x: 60, y: 20, w: lw - 70, h: (H - 100) / 2 },
      [
        { x: t, y: vi, color: C.orange, label: 'v/10 [V]' },
        { x: t, y: ii, color: C.blue, label: 'i [A]' },
      ],
      { xlabel: '' },
    )
    plotBox(
      g,
      { x: 60, y: 20 + (H - 100) / 2 + 40, w: lw - 70, h: (H - 100) / 2 },
      [
        { x: t, y: pw, color: C.green, label: 'p(t) = v i [kW]' },
        { x: [0, 40], y: [P / 1000, P / 1000], color: C.red, dash: [5, 4], label: 'average P' },
      ],
      { xlabel: 't [ms]' },
    )
    // power triangle
    const ox = lw + 40,
      oy = H * 0.7,
      k = Math.min((W - lw - 80) / Math.max(P, 1), (H * 0.5) / Math.max(Math.abs(Qn), Math.abs(Q), 1))
    arrow(g, ox, oy, ox + P * k, oy, C.green, 3, 10)
    text(g, `P = ${fmt(P / 1000)} kW`, ox + (P * k) / 2 - 30, oy + 20, C.green, 12)
    arrow(g, ox + P * k, oy, ox + P * k, oy - Q * k, C.orange, 3, 10)
    text(g, `Q = ${fmt(Q / 1000)} kvar`, ox + P * k - 40, oy - (Q * k) / 2, C.orange, 12)
    arrow(g, ox, oy, ox + P * k, oy - Q * k, C.red, 3, 10)
    text(g, `S = ${fmt(S / 1000)} kVA`, ox + 8, oy - (Q * k) / 2 - 10, C.red, 12)
    if (v.Qc > 0) {
      g.setLineDash([4, 4])
      arrow(g, ox, oy, ox + P * k, oy - Qn * k, C.cyan, 2, 8)
      g.setLineDash([])
      text(g, `corrected pf ${fmt(pfn)}`, ox + (P * k) / 2, oy - Qn * k - 10, C.cyan, 12)
    }
    text(g, 'power triangle', ox, 24, C.text, 13)
  }
  return (
    <Lab2D
      title="AC power: real, reactive and apparent power"
      sub="S = V I* = P + jQ"
      draw={draw}
      readout={`I=${fmt(I)}\\ \\text{A}\\quad P=${fmt(P / 1000)}\\ \\text{kW}\\quad Q=${fmt(Q / 1000)}\\ \\text{kvar}\\quad S=${fmt(S / 1000)}\\ \\text{kVA}\\quad pf=\\cos\\varphi=${fmt(pf)}\\ (${v.X >= 0 ? '\\text{lagging}' : '\\text{leading}'})${v.Qc > 0 ? `\\quad pf_{corr}=${fmt(pfn)}` : ''}`}
      controls={
        <>
          <Slider
            label="V_{rms}"
            name="supply voltage"
            def="RMS voltage across the load (50 Hz)."
            value={v.V}
            min={100}
            max={400}
            step={5}
            unit=" V"
            onChange={(x) => set('V', x)}
          />
          <Slider
            label="R"
            name="resistance"
            def="Resistive part of the load impedance."
            value={v.R}
            min={1}
            max={50}
            step={0.5}
            unit=" Ω"
            onChange={(x) => set('R', x)}
          />
          <Slider
            label="X"
            name="reactance"
            def="Reactive part: positive is inductive (current lags), negative is capacitive (current leads)."
            value={v.X}
            min={-40}
            max={40}
            step={0.5}
            unit=" Ω"
            onChange={(x) => set('X', x)}
          />
          <Slider
            label="Q_c"
            name="shunt capacitor"
            def="Reactive power supplied by a capacitor bank in parallel with the load, in kvar. It cancels part of Q and raises the power factor."
            value={v.Qc}
            min={0}
            max={10}
            step={0.1}
            unit=" kvar"
            onChange={(x) => set('Qc', x)}
          />
          <Note>
            p(t) swings at twice the supply frequency: its average is P, and the oscillating part is the
            energy exchanged with L or C. With purely reactive loads the average is zero. A capacitor bank
            shrinks Q (and so S and I) while P is unchanged — that is power-factor correction.
          </Note>
        </>
      }
    />
  )
}
