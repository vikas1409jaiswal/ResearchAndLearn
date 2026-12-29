import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

const cp = 1005,
  g = 1.4,
  k = (g - 1) / g,
  QHV = 43e6
/** Ideal turbojet: returns specific thrust [N·s/kg], TSFC [mg/N·s... kg/(N·h)], Ve, propulsive efficiency, overall efficiency. */
function jet(M0: number, rc: number, T4: number, T0 = 216.65, p0 = 22.6e3) {
  const a0 = Math.sqrt(g * 287 * T0),
    V0 = M0 * a0
  const T02 = T0 * (1 + ((g - 1) / 2) * M0 * M0),
    T03 = T02 * Math.pow(rc, k),
    T05 = T4 - (T03 - T02)
  if (T05 <= 0) return { F: NaN, tsfc: NaN, Ve: NaN, etaP: NaN, etaO: NaN, V0, T05, ok: false }
  const p02 = p0 * Math.pow(T02 / T0, 1 / k),
    p04 = p02 * rc,
    p05 = p04 * Math.pow(T05 / T4, 1 / k)
  const Ve2 = 2 * cp * T05 * (1 - Math.pow(p0 / p05, k))
  if (Ve2 <= 0) return { F: 0, tsfc: NaN, Ve: 0, etaP: 0, etaO: 0, V0, T05, ok: false }
  const Ve = Math.sqrt(Ve2),
    F = Ve - V0,
    f = (cp * (T4 - T03)) / QHV
  return {
    F,
    tsfc: F > 0 ? (f / F) * 3600 : NaN,
    Ve,
    etaP: (2 * V0) / (Ve + V0),
    etaO: (F * V0) / (f * QHV),
    V0,
    T05,
    ok: true,
  }
}
export default function L18Turbojet() {
  const [v, set] = useVals({ M0: 0.8, rc: 12, T4: 1500 })
  const r = jet(v.M0, v.rc, v.T4)
  const rcs = lin(2, 40, 76)
  const draw = (gx: CanvasRenderingContext2D, W: number, H: number) => {
    gx.fillStyle = C.bg
    gx.fillRect(0, 0, W, H)
    const h2 = (H - 110) / 2,
      bw = W - 110
    const F = rcs.map((q) => jet(v.M0, q, v.T4).F),
      S = rcs.map((q) => jet(v.M0, q, v.T4).tsfc)
    const a = plotBox(
      gx,
      { x: 70, y: 20, w: bw, h: h2 },
      [
        {
          x: rcs,
          y: F.map((q) => (Number.isFinite(q) ? q : 0)),
          color: C.blue,
          label: 'specific thrust [N·s/kg]',
        },
      ],
      { xr: [2, 40], yr: [0, 1200] },
    )
    const b = plotBox(
      gx,
      { x: 70, y: 20 + h2 + 50, w: bw, h: h2 },
      [{ x: rcs, y: S.map((q) => (Number.isFinite(q) ? q : 0.15)), color: C.orange, label: 'TSFC [kg/N·h]' }],
      { xlabel: 'compressor pressure ratio r_c', xr: [2, 40], yr: [0.03, 0.15] },
    )
    if (r.ok) {
      gx.fillStyle = C.red
      gx.beginPath()
      gx.arc(a.X(v.rc), a.Y(r.F), 6, 0, 7)
      gx.fill()
      gx.beginPath()
      gx.arc(b.X(v.rc), b.Y(r.tsfc), 6, 0, 7)
      gx.fill()
    } else text(gx, 'turbine cannot drive compressor: T₄ too low', 90, 60, C.red, 13)
  }
  return (
    <Lab2D
      title="Ideal turbojet engine"
      sub="Brayton cycle with nozzle expansion: thrust and fuel economy"
      draw={draw}
      readout={
        r.ok
          ? `V_e=${fmt(r.Ve, 0)}\\ \\text{m/s}\\quad V_0=${fmt(r.V0, 0)}\\ \\text{m/s}\\quad F/\\dot m=V_e-V_0=${fmt(r.F, 0)}\\ \\text{N·s/kg}\\quad \\text{TSFC}=${fmt(r.tsfc, 3)}\\ \\text{kg/N·h}\\quad \\eta_p=${fmt(r.etaP, 2)}\\quad \\eta_o=${fmt(r.etaO, 2)}`
          : '\\text{no net thrust at these settings}'
      }
      controls={
        <>
          <Slider
            label="M_0"
            name="flight Mach number"
            def="Flight speed relative to the speed of sound at 11 km altitude (216.7 K, 22.6 kPa)."
            value={v.M0}
            min={0}
            max={2.5}
            step={0.05}
            unit=""
            onChange={(x) => set('M0', x)}
          />
          <Slider
            label="r_c"
            name="compressor pressure ratio"
            def="Overall pressure ratio of the compressor."
            value={v.rc}
            min={2}
            max={40}
            step={0.5}
            unit=""
            onChange={(x) => set('rc', x)}
          />
          <Slider
            label="T_4"
            name="turbine inlet temperature"
            def="Temperature after the combustor."
            value={v.T4}
            min={1000}
            max={2000}
            step={20}
            unit=" K"
            onChange={(x) => set('T4', x)}
          />
          <Note>
            Ram compression in the inlet, a compressor, a combustor, a turbine that only drives the
            compressor, and a nozzle that expands the rest to ambient. Thrust per unit air flow is Ve − V₀.
            Higher T₄ gives more thrust; higher r_c improves fuel economy (TSFC falls) but thrust peaks at a
            moderate r_c. Propulsive efficiency 2V₀/(Ve+V₀) is why high-bypass fans, with low Ve, are
            efficient at cruise.
          </Note>
        </>
      }
    />
  )
}
