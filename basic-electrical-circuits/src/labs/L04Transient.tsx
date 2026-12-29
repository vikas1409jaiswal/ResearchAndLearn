import { useState } from 'react'
import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { comp, dot, eng, engTex } from '@shared/circuit'
import { C, plotBox, text } from '@shared/draw'

export default function L04Transient() {
  const [kind, setKind] = useState<'RC' | 'RL'>('RC')
  const [R, setR] = useState(1000)
  const [X, setX] = useState(100) // C in µF  or  L in mH
  const [V, setV] = useState(10)
  const [sq, setSq] = useState(false)
  const tau = kind === 'RC' ? R * X * 1e-6 : (X * 1e-3) / R
  const T = sq ? 4 * tau : 0 // half-period of the square wave
  const tEnd = sq ? 4 * T : 6 * tau
  const N = 400,
    ts: number[] = [],
    a: number[] = [],
    b: number[] = []
  let x = 0
  for (let n = 0; n <= N; n++) {
    const t = (tEnd * n) / N,
      vin = sq ? (Math.floor(t / T) % 2 === 0 ? V : 0) : V
    const dt = tEnd / N,
      target = kind === 'RC' ? vin : vin / R
    if (n) x = target + (x - target) * Math.exp(-dt / tau)
    ts.push(t)
    if (kind === 'RC') {
      a.push(x)
      b.push(((vin - x) / R) * 1000)
    } else {
      a.push(x * 1000)
      b.push(vin - x * R)
    }
  }
  const draw = (g: CanvasRenderingContext2D, W: number, H: number, tt: number) => {
    const y0 = 56,
      bot = 126,
      xl = 50
    comp(g, 'V', xl, bot, xl, y0, `${V} V`, C.orange, -1)
    comp(g, 'R', xl, y0, xl + 130, y0, `R ${eng(R, 'Ω')}`, C.text, -1)
    comp(
      g,
      kind === 'RC' ? 'C' : 'L',
      xl + 130,
      y0,
      xl + 130,
      bot,
      kind === 'RC' ? `C ${X} µF` : `L ${X} mH`,
      C.green,
      1,
    )
    comp(g, 'wire', xl, bot, xl + 130, bot)
    const cur = (tt * (tEnd / 4)) % tEnd,
      idx = Math.min(N, Math.round((cur / tEnd) * N))
    const { X: PX, Y: PY } = plotBox(
      g,
      { x: 70, y: 160, w: W - 100, h: H - 235 },
      [
        { x: ts, y: a, color: C.blue, label: kind === 'RC' ? 'v_C (V)' : 'i_L (mA)' },
        { x: ts, y: b, color: C.orange, label: kind === 'RC' ? 'i (mA)' : 'v_L (V)' },
      ],
      { xlabel: 'time (s)' },
    )
    g.strokeStyle = '#ffffff55'
    g.beginPath()
    g.moveTo(PX(ts[idx]), 160)
    g.lineTo(PX(ts[idx]), H - 75)
    g.stroke()
    dot(g, PX(ts[idx]), PY(a[idx]), C.blue, 5)
    dot(g, PX(ts[idx]), PY(b[idx]), C.orange, 5)
    if (!sq) {
      g.strokeStyle = C.red
      g.setLineDash([4, 4])
      const t1 = PX(tau)
      g.beginPath()
      g.moveTo(t1, 160)
      g.lineTo(t1, H - 75)
      g.stroke()
      g.setLineDash([])
      text(g, 'τ (63 %)', t1 + 4, 176, C.red, 11)
    }
    text(g, `τ = ${eng(tau, 's')}`, W - 30, 50, C.yellow, 16, 'right')
  }
  return (
    <Lab2D
      title="First-order transients — RC and RL"
      sub="exponential approach with time constant τ"
      animate
      draw={draw}
      readout={
        kind === 'RC'
          ? `\\tau=RC=${engTex(tau, 's')}\\qquad v_C(t)=V\\left(1-e^{-t/\\tau}\\right)\\qquad i(t)=\\dfrac VR e^{-t/\\tau}\\qquad t_{99\\%}\\approx5\\tau=${engTex(5 * tau, 's')}`
          : `\\tau=L/R=${engTex(tau, 's')}\\qquad i(t)=\\dfrac VR\\left(1-e^{-t/\\tau}\\right)\\qquad v_L(t)=V e^{-t/\\tau}\\qquad t_{99\\%}\\approx5\\tau=${engTex(5 * tau, 's')}`
      }
      controls={
        <>
          <Btn on={kind === 'RC'} onClick={() => setKind('RC')}>
            RC circuit
          </Btn>
          <Btn on={kind === 'RL'} onClick={() => setKind('RL')}>
            RL circuit
          </Btn>
          <Slider
            label="R"
            value={R}
            min={100}
            max={10000}
            step={100}
            unit=" Ω"
            name="resistance"
            def="Series resistance; larger R slows an RC circuit and speeds up an RL circuit."
            onChange={setR}
          />
          <Slider
            label={kind === 'RC' ? 'C' : 'L'}
            value={X}
            min={10}
            max={1000}
            step={10}
            unit={kind === 'RC' ? ' µF' : ' mH'}
            name={kind === 'RC' ? 'capacitance' : 'inductance'}
            def={
              kind === 'RC'
                ? 'Capacitance: larger C stores more charge per volt and charges more slowly.'
                : 'Inductance: larger L opposes changes in current more strongly.'
            }
            onChange={setX}
          />
          <Slider
            label="V"
            value={V}
            min={1}
            max={24}
            unit=" V"
            name="source"
            def="Step (or square-wave) amplitude."
            onChange={setV}
          />
          <Btn on={sq} onClick={() => setSq(!sq)}>
            {sq ? 'Square wave: ON' : 'Single step'}
          </Btn>
          <Note>
            In one τ the response covers 63 % of the way to its final value; after 5τ it is within 1 %. A
            capacitor's voltage and an inductor's current cannot jump — that is the whole story.
          </Note>
        </>
      }
    />
  )
}
