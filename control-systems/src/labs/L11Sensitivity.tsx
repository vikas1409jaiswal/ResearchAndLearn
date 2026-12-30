import { useMemo, useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { pmul } from '@shared/numeric'
import { C, plotBox } from '@shared/draw'
import { fresp, logspace, tfSim } from '../lib/tf'

const f = (x: number, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : '—')
export default function L11Sensitivity() {
  const [K, setK] = useState(4),
    [a, setA] = useState(3),
    [b, setB] = useState(30),
    [sig, setSig] = useState<'ref' | 'dist'>('dist')
  // L(s) = K / (s (s/a+1)(s/b+1))
  const N = useMemo(() => [K], [K])
  const D = useMemo(() => pmul(pmul([1, 0], [1 / a, 1]), [1 / b, 1]), [a, b])
  const cd = useMemo(
    () => D.map((x, i) => x + (i >= D.length - N.length ? N[i - (D.length - N.length)] : 0)),
    [D, N],
  )
  const ws = useMemo(() => logspace(-1.5, 2.3, 220), [])
  const dB = (x: number) => 20 * Math.log10(Math.max(x, 1e-9))
  const L = ws.map((w) => dB(fresp(N, D, w).mag)),
    S = ws.map((w) => dB(fresp(D, cd, w).mag)),
    Tt = ws.map((w) => dB(fresp(N, cd, w).mag))
  const Ms = Math.max(...S),
    Mt = Math.max(...Tt)
  let wb = NaN
  for (let i = 1; i < ws.length; i++)
    if (Tt[i - 1] >= -3 && Tt[i] < -3) {
      wb = ws[i]
      break
    }
  const stable = useMemo(
    () => tfSim(N, cd, () => 1, 10, 0.002, 10).y.every((v) => Number.isFinite(v) && Math.abs(v) < 50),
    [N, cd],
  )
  const rsp = useMemo(
    () =>
      sig === 'ref'
        ? tfSim(N, cd, () => 1, 8, 0.002, 8)
        : tfSim(D, cd, (t) => (t >= 0.5 ? 1 : 0), 8, 0.002, 8),
    [N, D, cd, sig],
  )
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const lw = W * 0.52
    plotBox(
      g,
      { x: 56, y: 22, w: lw - 70, h: H - 100 },
      [
        { x: ws, y: L, color: C.green, label: '|L|' },
        { x: ws, y: S, color: C.red, label: '|S|' },
        { x: ws, y: Tt, color: C.blue, label: '|T|' },
        { x: [0.03, 200], y: [0, 0], color: C.grid },
      ],
      { logx: true, xlabel: 'ω [rad/s]  (dB)', yr: [-50, 30] },
    )
    plotBox(
      g,
      { x: lw + 40, y: 22, w: W - lw - 56, h: H - 100 },
      [
        {
          x: rsp.t,
          y: rsp.y.map((v) => (Number.isFinite(v) ? Math.max(-3, Math.min(4, v)) : 0)),
          color: sig === 'ref' ? C.blue : C.red,
          label: sig === 'ref' ? 'y for reference step' : 'y for output-disturbance step at t=0.5',
        },
      ],
      { xlabel: 't [s]', xr: [0, 8] },
    )
  }
  return (
    <Lab2D
      title="Sensitivity S and complementary sensitivity T"
      sub="S = 1/(1+L) · T = L/(1+L) · S + T = 1"
      draw={draw}
      readout={`L=\\dfrac{${K}}{s(s/${a}+1)(s/${b}+1)}\\qquad M_s=\\max|S|=${f(Ms, 1)}\\text{ dB}\\ (${f(10 ** (Ms / 20))}),\\ M_t=${f(Mt, 1)}\\text{ dB},\\ \\omega_B=${f(wb, 2)}\\text{ rad/s}\\qquad ${stable ? '\\text{stable}' : '\\text{UNSTABLE}'}`}
      controls={
        <>
          <Slider
            label="K"
            name="loop gain"
            def="Raising K widens the bandwidth (T stays near 0 dB longer, S small longer) but pushes the loop toward the instability where |S| peaks."
            value={K}
            min={0.5}
            max={30}
            step={0.5}
            unit=""
            onChange={setK}
          />
          <Slider
            label="a"
            name="plant pole"
            def="Second pole of the loop at s = −a. A low a adds phase lag sooner and increases the sensitivity peak."
            value={a}
            min={0.5}
            max={10}
            step={0.5}
            unit=""
            onChange={setA}
          />
          <Slider
            label="b"
            name="sensor / actuator pole"
            def="A fast parasitic pole at s = −b (actuator or sensor lag). Moving it lower costs phase near crossover."
            value={b}
            min={3}
            max={100}
            step={1}
            unit=""
            onChange={setB}
          />
          <Choice
            label="Signal path"
            value={sig}
            options={[
              ['dist', 'disturbance → output'],
              ['ref', 'reference → output'],
            ]}
            onChange={setSig}
          />
          <Note>
            Where |L| ≫ 1: S ≈ 1/L is small (good disturbance rejection) and T ≈ 1 (good tracking). Where |L|
            ≪ 1: T ≈ L (noise attenuated) and S ≈ 1. Near crossover |S| bulges — the <b>waterbed effect</b>:
            pushing S down at low frequency makes it rise elsewhere. A tall |S| peak means small stability
            margins (M<sub>s</sub> ≥ 1/(2 sin(PM/2))).
          </Note>
        </>
      }
    />
  )
}
