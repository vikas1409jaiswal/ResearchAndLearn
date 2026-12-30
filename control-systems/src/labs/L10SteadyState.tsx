import { useMemo, useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { pmul } from '@shared/numeric'
import { C, plotBox, text } from '@shared/draw'
import { tfSim } from '../lib/tf'

const f = (x: number, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : '∞')
// L(s) = K N0(s)/D0(s) for each system type
const TYPES = {
  '0': { n: [1], d: pmul([1, 1], [1, 2]), label: '\\dfrac{K}{(s+1)(s+2)}' },
  '1': { n: [1], d: [1, 2, 0], label: '\\dfrac{K}{s(s+2)}' },
  '2': { n: [1, 2], d: [1, 5, 0, 0], label: '\\dfrac{K(s+2)}{s^2(s+5)}' },
} as const
type Ty = keyof typeof TYPES
export default function L10SteadyState() {
  const [ty, setTy] = useState<Ty>('1'),
    [inp, setInp] = useState<'step' | 'ramp' | 'parab'>('ramp'),
    [K, setK] = useState(5)
  const T = TYPES[ty]
  const L0 = useMemo(() => T.n.map((x) => x * K), [T, K])
  const den = useMemo(
    () => T.d.map((x, i) => x + (i >= T.d.length - L0.length ? L0[i - (T.d.length - L0.length)] : 0)),
    [T, L0],
  )
  const r = (t: number) => (inp === 'step' ? 1 : inp === 'ramp' ? t : (t * t) / 2)
  const sim = useMemo(() => tfSim(L0, den, r, 20, 0.004, 5), [L0, den, inp]) // eslint-disable-line
  const e = sim.t.map((t, i) => r(t) - sim.y[i])
  // error constants Kp / Kv / Ka = lim s^type L(s)
  const typ = Number(ty),
    N0 = T.n[T.n.length - 1] * K,
    D0 = T.d[T.d.length - 1 - typ]
  const Kc = N0 / D0 // Kp (type 0), Kv (type 1), Ka (type 2)
  const kp = typ === 0 ? Kc : Infinity,
    kv = typ === 0 ? 0 : typ === 1 ? Kc : Infinity,
    ka = typ <= 1 ? 0 : Kc
  const ess =
    inp === 'step'
      ? 1 / (1 + kp)
      : inp === 'ramp'
        ? kv === 0
          ? Infinity
          : 1 / kv
        : ka === 0
          ? Infinity
          : 1 / ka
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const h1 = (H - 110) * 0.6,
      h2 = (H - 110) * 0.4
    const ym = inp === 'parab' ? 200 : 20
    plotBox(
      g,
      { x: 56, y: 22, w: W - 72, h: h1 },
      [
        { x: sim.t, y: sim.t.map(r), color: C.green, dash: [5, 4], label: 'input r(t)' },
        { x: sim.t, y: sim.y.map((v) => Math.max(-5, Math.min(ym, v))), color: C.blue, label: 'output y(t)' },
      ],
      { xr: [0, 20], yr: [0, inp === 'step' ? 1.5 : ym] },
    )
    plotBox(
      g,
      { x: 56, y: 22 + h1 + 44, w: W - 72, h: h2 },
      [
        {
          x: sim.t,
          y: e.map((v) => Math.max(-5, Math.min(inp === 'parab' ? 50 : 10, v))),
          color: C.red,
          label: 'error e(t) = r − y',
        },
      ],
      { xlabel: 't [s]', xr: [0, 20] },
    )
    text(g, `measured e(20 s) = ${f(e[e.length - 1], 3)}`, W - 20, 16, C.text, 12, 'right')
  }
  return (
    <Lab2D
      title="Steady-state error and system type"
      sub="how many integrators decide what you can track"
      draw={draw}
      readout={`L(s)=${T.label},\\ \\text{type }${ty}\\qquad K_p=${f(kp, 1)},\\ K_v=${f(kv, 1)},\\ K_a=${f(ka, 1)}\\qquad e_{ss}^{\\text{(theory)}}=${f(ess, 3)}\\quad e(20)=${f(e[e.length - 1], 3)}`}
      controls={
        <>
          <Choice
            label="System type"
            value={ty}
            options={[
              ['0', 'type 0'],
              ['1', 'type 1'],
              ['2', 'type 2'],
            ]}
            onChange={setTy}
          />
          <Choice
            label="Input signal"
            value={inp}
            options={[
              ['step', 'step'],
              ['ramp', 'ramp'],
              ['parab', 'parabola'],
            ]}
            onChange={setInp}
          />
          <Slider
            label="K"
            name="loop gain"
            def="Raises the error constant Kp/Kv/Ka and so shrinks the steady-state error (1/(1+Kp), 1/Kv, 1/Ka). Too large a K destabilises the loop."
            value={K}
            min={1}
            max={40}
            step={1}
            unit=""
            onChange={setK}
          />
          <Note>
            Each integrator in L(s) buys one more input order: <b>type 0</b> tracks a step with finite error;{' '}
            <b>type 1</b> tracks a step exactly and a ramp with error 1/K<sub>v</sub>; <b>type 2</b> tracks a
            ramp exactly. If the error plot runs off the top, that input is beyond the system's type (error
            grows forever).
          </Note>
        </>
      }
    />
  )
}
