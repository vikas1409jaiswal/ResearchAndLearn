import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { comp } from '@shared/circuit'
import { fmt, useVals } from '@shared/vals'

export default function L20TwoPort() {
  const [v, set] = useVals({ Ra: 10, Rb: 20, Rc: 15, Rs: 10, RL: 50 })
  const z11 = v.Ra + v.Rb,
    z12 = v.Rb,
    z22 = v.Rc + v.Rb,
    dz = z11 * z22 - z12 * z12
  const A = z11 / z12,
    B = dz / z12,
    Cc = 1 / z12,
    D = z22 / z12
  const h11 = dz / z22,
    h12 = z12 / z22,
    h21 = -z12 / z22,
    h22 = 1 / z22
  const zin = (rl: number) => z11 - (z12 * z12) / (z22 + rl),
    av = (rl: number) => (z12 * rl) / (z11 * (z22 + rl) - z12 * z12)
  const zout = z22 - (z12 * z12) / (z11 + v.Rs),
    vs = (av(v.RL) * zin(v.RL)) / (zin(v.RL) + v.Rs)
  const rls = Array.from({ length: 80 }, (_, i) => 1 * Math.pow(1000, i / 79))
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const y0 = 70,
      x0 = 40,
      w = W - 80
    comp(g, 'R', x0, y0, x0 + w * 0.3, y0, `R_a ${v.Ra} Ω`, C.text, -1)
    comp(g, 'wire', x0 + w * 0.3, y0, x0 + w * 0.5, y0)
    comp(g, 'R', x0 + w * 0.5, y0, x0 + w * 0.8, y0, `R_c ${v.Rc} Ω`, C.text, -1)
    comp(g, 'R', x0 + w * 0.5, y0, x0 + w * 0.5, y0 + 80, `R_b ${v.Rb} Ω`, C.text, 1)
    comp(g, 'wire', x0, y0 + 80, x0 + w * 0.8, y0 + 80)
    text(g, 'T-network two-port', x0, 24, C.text, 13)
    plotBox(
      g,
      { x: 62, y: 190, w: W - 82, h: H - 240 },
      [
        { x: rls, y: rls.map(av), color: C.blue, label: 'V₂/V₁ vs R_L' },
        { x: rls, y: rls.map((r) => zin(r) / 100), color: C.orange, label: 'Z_in/100 [Ω] vs R_L' },
        { x: [v.RL], y: [av(v.RL)], color: C.green, label: 'your R_L' },
      ],
      { xlabel: 'R_L [Ω]', logx: true },
    )
  }
  return (
    <Lab2D
      title="Two-port network parameters (T-network)"
      sub="V = Z I ; I = Y V ; ABCD ; hybrid h"
      draw={draw}
      readout={`z=\\begin{bmatrix}${fmt(z11)}&${fmt(z12)}\\\\${fmt(z12)}&${fmt(z22)}\\end{bmatrix}\\ ABCD=\\begin{bmatrix}${fmt(A)}&${fmt(B)}\\\\${fmt(Cc, 4)}&${fmt(D)}\\end{bmatrix}\\ h=\\begin{bmatrix}${fmt(h11)}&${fmt(h12)}\\\\${fmt(h21)}&${fmt(h22, 4)}\\end{bmatrix}\\\\quad Z_{in}=${fmt(zin(v.RL))}\\ \\Omega,\\ Z_{out}=${fmt(zout)}\\ \\Omega,\\ V_2/V_s=${fmt(vs, 3)}`}
      controls={
        <>
          <Slider
            label="R_a"
            name="series arm 1"
            def="Series resistor on the input side of the T."
            value={v.Ra}
            min={1}
            max={100}
            step={1}
            unit=" Ω"
            onChange={(x) => set('Ra', x)}
          />
          <Slider
            label="R_b"
            name="shunt arm"
            def="Shunt resistor to the common line."
            value={v.Rb}
            min={1}
            max={100}
            step={1}
            unit=" Ω"
            onChange={(x) => set('Rb', x)}
          />
          <Slider
            label="R_c"
            name="series arm 2"
            def="Series resistor on the output side of the T."
            value={v.Rc}
            min={1}
            max={100}
            step={1}
            unit=" Ω"
            onChange={(x) => set('Rc', x)}
          />
          <Slider
            label="R_s"
            name="source resistance"
            def="Resistance of the source driving port 1."
            value={v.Rs}
            min={1}
            max={200}
            step={1}
            unit=" Ω"
            onChange={(x) => set('Rs', x)}
          />
          <Slider
            label="R_L"
            name="load"
            def="Resistance connected to port 2."
            value={v.RL}
            min={1}
            max={1000}
            step={1}
            unit=" Ω"
            onChange={(x) => set('RL', x)}
          />
          <Note>
            A linear two-port is fully described by four numbers, in six equivalent forms. The T-network is
            reciprocal (z₁₂ = z₂₁, AD − BC = 1). Once you have the parameters, the loaded gain, input
            impedance and output impedance follow from algebra, with no need to re-solve the circuit.
          </Note>
        </>
      }
    />
  )
}
