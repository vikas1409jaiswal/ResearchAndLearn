import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { engTex } from '@shared/circuit'
import { arrow, C, plotBox, text } from '@shared/draw'

export default function L06Ac() {
  const [lf, setLf] = useState(Math.log10(500)) // log10 f
  const [R, setR] = useState(20)
  const [L, setL] = useState(20) // mH
  const [Cap, setCap] = useState(10) // µF
  const f = 10 ** lf,
    w = 2 * Math.PI * f,
    l = L * 1e-3,
    c = Cap * 1e-6
  const XL = w * l,
    XC = 1 / (w * c),
    X = XL - XC,
    Z = Math.hypot(R, X),
    phi = Math.atan2(X, R)
  const f0 = 1 / (2 * Math.PI * Math.sqrt(l * c)),
    Q = Math.sqrt(l / c) / R
  const Vm = 10,
    Im = Vm / Z
  const draw = (g: CanvasRenderingContext2D, W: number, H: number, t: number) => {
    const ph = t * 1.2 // display rotation (slowed)
    // phasor diagram
    const cx = 150,
      cy = 170,
      sc = 110 / Math.max(Im * XL, Im * XC, Vm, Im * R)
    g.strokeStyle = C.grid
    g.beginPath()
    g.arc(cx, cy, 110, 0, 7)
    g.stroke()
    g.moveTo(cx - 120, cy)
    g.lineTo(cx + 120, cy)
    g.moveTo(cx, cy - 120)
    g.lineTo(cx, cy + 120)
    g.stroke()
    const P = (m: number, ang: number): [number, number] => [
      cx + m * sc * Math.cos(ang + ph),
      cy - m * sc * Math.sin(ang + ph),
    ]
    const draw1 = (m: number, a: number, col: string, lab: string) => {
      const [x, y] = P(m, a)
      arrow(g, cx, cy, x, y, col, 2.5)
      text(g, lab, x + 6, y - 6, col, 12)
    }
    draw1(Im, -phi, C.blue, 'I')
    draw1(Vm, 0, C.orange, 'Vs')
    draw1(Im * R, -phi, C.green, 'V_R')
    draw1(Im * XL, -phi + Math.PI / 2, C.red, 'V_L')
    draw1(Im * XC, -phi - Math.PI / 2, C.purple, 'V_C')
    text(g, 'phasors (rotating)', cx, 20, C.text, 12, 'center')
    // time waveforms
    const wx = 320,
      ww = W - wx - 30
    const xs: number[] = [],
      vs: number[] = [],
      is: number[] = []
    for (let k = 0; k <= 200; k++) {
      const a = (k / 200) * 4 * Math.PI
      xs.push(a)
      vs.push(Vm * Math.sin(a - ph))
      is.push(Vm * Math.sin(a - ph - phi))
    }
    plotBox(
      g,
      { x: wx, y: 30, w: ww, h: 130 },
      [
        { x: xs, y: vs, color: C.orange, label: 'v (V)' },
        { x: xs, y: is, color: C.blue, label: 'i (normalised)' },
      ],
      { xr: [0, 4 * Math.PI], yr: [-Vm * 1.1, Vm * 1.1] },
    )
    // resonance curve
    const fs: number[] = [],
      Is: number[] = []
    for (let k = 0; k <= 120; k++) {
      const ff = 10 ** (1 + (k / 120) * 3.5),
        ww_ = 2 * Math.PI * ff,
        x = ww_ * l - 1 / (ww_ * c)
      fs.push(ff)
      Is.push(Vm / Math.hypot(R, x))
    }
    const { X: PX, Y: PY } = plotBox(
      g,
      { x: wx, y: 220, w: ww, h: H - 290 },
      [{ x: fs, y: Is, color: C.green, label: '|I| (A)' }],
      { logx: true, xr: [10, 10 ** 4.5], xlabel: 'frequency (Hz)' },
    )
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(PX(Math.min(f, 10 ** 4.5)), PY(Im), 5, 0, 7)
    g.fill()
    g.strokeStyle = C.red
    g.setLineDash([4, 4])
    g.beginPath()
    g.moveTo(PX(f0), 220)
    g.lineTo(PX(f0), H - 70)
    g.stroke()
    g.setLineDash([])
    text(g, `f₀ = ${f0.toFixed(0)} Hz`, PX(f0) + 4, 236, C.red, 11)
  }
  return (
    <Lab2D
      title="AC steady state — impedance, phasors, resonance"
      sub="series RLC driven by a 10 V sinusoid"
      animate
      draw={draw}
      readout={`X_L=\\omega L=${XL.toFixed(1)}\\ \\Omega,\\ X_C=\\dfrac1{\\omega C}=${XC.toFixed(1)}\\ \\Omega\\quad Z=\\sqrt{R^2+X^2}=${Z.toFixed(1)}\\ \\Omega\\ \\angle${((phi * 180) / Math.PI).toFixed(0)}^\\circ\\quad I=${engTex(Im, 'A')}\\quad \\text{p.f.}=\\cos\\varphi=${Math.cos(phi).toFixed(2)}\\quad Q=${Q.toFixed(1)}`}
      controls={
        <>
          <Slider
            label="f"
            value={Math.round(lf * 100) / 100}
            min={1}
            max={4.5}
            step={0.01}
            unit=" (log₁₀ Hz)"
            name="frequency"
            def={`Source frequency; the slider is logarithmic: ${f.toFixed(0)} Hz now.`}
            onChange={setLf}
          />
          <Slider
            label="R"
            value={R}
            min={1}
            max={200}
            unit=" Ω"
            name="resistance"
            def="Series resistance; it sets the peak height and Q of the resonance."
            onChange={setR}
          />
          <Slider
            label="L"
            value={L}
            min={1}
            max={100}
            unit=" mH"
            name="inductance"
            def="Inductance; reactance X_L = ωL grows with frequency."
            onChange={setL}
          />
          <Slider
            label="C"
            value={Cap}
            min={1}
            max={100}
            unit=" µF"
            name="capacitance"
            def="Capacitance; reactance X_C = 1/(ωC) falls with frequency."
            onChange={setCap}
          />
          <Note>
            Below f₀ the circuit is capacitive (current leads), above it inductive (current lags); at f₀, X_L
            = X_C, Z = R, the current peaks and V_L and V_C are Q times larger than the source.
          </Note>
        </>
      }
    />
  )
}
