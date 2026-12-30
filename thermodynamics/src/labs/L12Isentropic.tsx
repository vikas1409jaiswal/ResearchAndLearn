import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { useState } from 'react'
import { fmt, lin, useVals } from '@shared/vals'

const cp = 1.005,
  R = 0.287,
  g = 1.4,
  k = (g - 1) / g
export default function L12Isentropic() {
  const [mode, setMode] = useState<'turbine' | 'compressor'>('turbine')
  const [v, set] = useVals({ T1: 1000, rp: 6, eta: 0.85 })
  const turb = mode === 'turbine'
  const T1 = turb ? v.T1 : Math.min(v.T1, 400),
    rp = v.rp
  const T2s = turb ? T1 / Math.pow(rp, k) : T1 * Math.pow(rp, k)
  const w = turb ? v.eta * cp * (T1 - T2s) : (cp * (T2s - T1)) / v.eta
  const T2 = turb ? T1 - w / cp : T1 + w / cp
  const wid = cp * Math.abs(T2s - T1)
  const dS = cp * Math.log(T2 / T2s) // entropy generation (kJ/kg.K) = s2 - s2s
  const draw = (gx: CanvasRenderingContext2D, W: number, H: number) => {
    gx.fillStyle = C.bg
    gx.fillRect(0, 0, W, H)
    // T–s with s relative: s(T,p)=cp ln T − R ln p  (p in units of lower pressure)
    const pLo = 1,
      pHi = rp,
      s = (T: number, p: number) => cp * Math.log(T) - R * Math.log(p)
    const Ts = lin(250, 1500, 60),
      pA = turb ? pHi : pLo,
      pB = turb ? pLo : pHi
    const sx = (T: number, p: number) => s(T, p) - s(250, 1)
    const xr: [number, number] = [-0.2, cp * Math.log(1500 / 250) + 0.1]
    const { X, Y } = plotBox(
      gx,
      { x: 60, y: 24, w: W - 100, h: H - 80 },
      [
        { x: Ts.map((T) => sx(T, pHi)), y: Ts, color: C.axis, label: `p = ${rp.toFixed(1)}` },
        { x: Ts.map((T) => sx(T, pLo)), y: Ts, color: C.axis, label: 'p = 1', dash: [5, 4] },
      ],
      { xlabel: 's − s₀  [kJ/kg·K]', ylabel: 'T [K]', xr, yr: [250, 1500] },
    )
    const P1 = [sx(T1, pA), T1],
      P2s = [sx(T2s, pB), T2s],
      P2 = [sx(T2, pB), T2]
    gx.lineWidth = 3
    gx.strokeStyle = C.green
    gx.beginPath()
    gx.moveTo(X(P1[0]), Y(P1[1]))
    gx.lineTo(X(P2s[0]), Y(P2s[1]))
    gx.stroke()
    gx.strokeStyle = C.red
    gx.beginPath()
    gx.moveTo(X(P1[0]), Y(P1[1]))
    gx.lineTo(X(P2[0]), Y(P2[1]))
    gx.stroke()
    ;(
      [
        [P1, '1', C.text],
        [P2s, '2s (ideal)', C.green],
        [P2, '2 (actual)', C.red],
      ] as [number[], string, string][]
    ).forEach(([p, l, c]) => {
      gx.fillStyle = c
      gx.beginPath()
      gx.arc(X(p[0]), Y(p[1]), 5, 0, 7)
      gx.fill()
      text(gx, l, X(p[0]) + 8, Y(p[1]) - 6, c, 12)
    })
  }
  return (
    <Lab2D
      title="Isentropic efficiency of turbines and compressors"
      sub="real vs ideal on a T–s diagram"
      draw={draw}
      readout={`${turb ? '\\eta_t=\\dfrac{h_1-h_2}{h_1-h_{2s}}' : '\\eta_c=\\dfrac{h_{2s}-h_1}{h_2-h_1}'}=${v.eta.toFixed(2)}\\quad T_{2s}=${fmt(T2s, 0)}\\ \\text{K}\\quad T_2=${fmt(T2, 0)}\\ \\text{K}\\quad |w|=${fmt(w, 0)}\\ \\text{kJ/kg}\\quad (\\text{ideal }${fmt(wid, 0)})\\quad s_{gen}=${fmt(dS, 3)}`}
      controls={
        <>
          <Choice
            label="Device"
            value={mode}
            onChange={setMode}
            options={[
              ['turbine', 'Turbine (expansion)'],
              ['compressor', 'Compressor'],
            ]}
          />
          <Slider
            label="T_1"
            name="inlet temperature"
            def="Inlet temperature (compressor inlet is capped at 400 K)."
            value={v.T1}
            min={300}
            max={1400}
            step={10}
            unit=" K"
            onChange={(x) => set('T1', x)}
          />
          <Slider
            label="r_p"
            name="pressure ratio"
            def="Ratio of high to low pressure."
            value={v.rp}
            min={2}
            max={20}
            step={0.5}
            unit=""
            onChange={(x) => set('rp', x)}
          />
          <Slider
            label="\eta"
            name="isentropic efficiency"
            def="Ratio of actual to ideal (isentropic) work for a turbine; ideal to actual for a compressor."
            value={v.eta}
            min={0.6}
            max={1}
            step={0.01}
            unit=""
            onChange={(x) => set('eta', x)}
          />
          <Note>
            Friction and mixing make the real exit state land to the right of the isentropic one (entropy
            rises). A turbine then delivers less work than the ideal Δh; a compressor needs more. This is why
            compressor efficiency matters in gas turbines: back work of 50–60 % of turbine output makes small
            losses expensive.
          </Note>
        </>
      }
    />
  )
}
