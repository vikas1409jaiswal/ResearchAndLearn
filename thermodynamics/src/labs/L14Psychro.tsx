import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { Psat, Tsat } from '../lib/steam'
import { fmt, lin, useVals } from '@shared/vals'

const PATM = 101.325
const W = (T: number, phi: number, p = PATM) => {
  const pv = Math.min(phi * Psat(T) * 1000, p * 0.99)
  return (0.622 * pv) / (p - pv)
}
const hAir = (T: number, w: number) => 1.006 * T + w * (2501 + 1.86 * T)
export default function L14Psychro() {
  const [v, set] = useVals({ T: 30, phi: 0.5, Tc: 12 })
  const w = W(v.T, v.phi),
    pv = v.phi * Psat(v.T) * 1000,
    Tdp = Tsat(pv / 1000)
  // wet bulb: adiabatic saturation, solve h(T,w)=h(Twb,wsat) + (wsat-w)·4.19 Twb
  let lo = Tdp - 1,
    hi = v.T
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2,
      ws = W(m, 1)
    if (hAir(m, ws) - (ws - w) * 4.19 * m > hAir(v.T, w)) hi = m
    else lo = m
  }
  const Twb = (lo + hi) / 2,
    h = hAir(v.T, w)
  const wc = Math.min(w, W(v.Tc, 1)),
    removed = w - wc,
    qc = h - hAir(v.Tc, wc) - removed * 4.19 * v.Tc
  const draw = (g: CanvasRenderingContext2D, Wd: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, Wd, H)
    const Ts = lin(0, 45, 90),
      curves = [0.2, 0.4, 0.6, 0.8, 1].map((phi) => ({
        x: Ts,
        y: Ts.map((T) => W(T, phi) * 1000),
        color: phi === 1 ? C.blue : C.grid,
        label: phi === 1 ? '100 % RH' : undefined,
      }))
    const { X, Y } = plotBox(g, { x: 60, y: 24, w: Wd - 100, h: H - 80 }, curves, {
      xlabel: 'dry-bulb temperature [°C]',
      ylabel: 'humidity ratio ω [g/kg dry air]',
      xr: [0, 45],
      yr: [0, 30],
    })
    ;[0.2, 0.4, 0.6, 0.8].forEach((phi) =>
      text(g, `${phi * 100}%`, X(44) - 24, Y(W(44, phi) * 1000) - 4, C.axis, 10),
    )
    g.setLineDash([4, 4])
    g.strokeStyle = C.orange
    g.beginPath()
    g.moveTo(X(v.T), Y(w * 1000))
    g.lineTo(X(Tdp), Y(w * 1000))
    g.stroke()
    g.setLineDash([])
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(X(Tdp), Y(w * 1000), 5, 0, 7)
    g.fill()
    text(g, 'dew point', X(Tdp) - 20, Y(w * 1000) - 10, C.orange, 12)
    g.strokeStyle = C.green
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(X(v.T), Y(w * 1000))
    if (v.Tc < Tdp) {
      g.lineTo(X(Tdp), Y(w * 1000))
      g.lineTo(X(v.Tc), Y(wc * 1000))
    } else g.lineTo(X(v.Tc), Y(w * 1000))
    g.stroke()
    g.fillStyle = C.red
    g.beginPath()
    g.arc(X(v.T), Y(w * 1000), 7, 0, 7)
    g.fill()
    text(g, 'state', X(v.T) + 10, Y(w * 1000) - 8, C.red, 12)
  }
  return (
    <Lab2D
      title="Psychrometrics: moist air and cooling coils"
      sub="humidity ratio, dew point, wet-bulb, dehumidification"
      draw={draw}
      readout={`\\omega=\\dfrac{0.622\\,p_v}{p-p_v}=${fmt(w * 1000, 2)}\\ \\text{g/kg}\\quad T_{dp}=${fmt(Tdp, 1)}^\\circ\\text{C}\\quad T_{wb}=${fmt(Twb, 1)}^\\circ\\text{C}\\quad h=${fmt(h, 1)}\\ \\text{kJ/kg}\\quad ${removed > 1e-6 ? `\\text{condensate}=${fmt(removed * 1000, 2)}\\ \\text{g/kg},\\ q_{coil}=${fmt(qc, 1)}\\ \\text{kJ/kg}` : `q_{coil}=${fmt(qc, 1)}\\ \\text{kJ/kg}`}`}
      controls={
        <>
          <Slider
            label="T"
            name="dry-bulb temperature"
            def="Temperature of the air as read by an ordinary thermometer."
            value={v.T}
            min={10}
            max={45}
            step={0.5}
            unit=" °C"
            onChange={(x) => set('T', x)}
          />
          <Slider
            label="\phi"
            name="relative humidity"
            def="Actual vapour pressure divided by the saturation pressure at T."
            value={v.phi}
            min={0.05}
            max={1}
            step={0.01}
            unit=""
            onChange={(x) => set('phi', x)}
          />
          <Slider
            label="T_c"
            name="coil surface temperature"
            def="Final air temperature after the cooling coil (assumes it leaves saturated if below the dew point)."
            value={v.Tc}
            min={2}
            max={30}
            step={0.5}
            unit=" °C"
            onChange={(x) => set('Tc', x)}
          />
          <Note>
            Cooling moist air at constant ω moves it left along the orange line until it hits the saturation
            curve at the dew point. Cooling further condenses water: ω falls along the 100 % curve, so air
            conditioners dehumidify only when the coil is colder than the dew point. The wet-bulb temperature
            (adiabatic saturation) lies between dew-point and dry-bulb.
          </Note>
        </>
      }
    />
  )
}
