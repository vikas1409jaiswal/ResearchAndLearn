import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { coil, dewPoint, enthalpy, humidity, wetBulb } from '../lib/air.ts'
import { fmt, lin, useVals } from '@shared/vals'

export default function L14Psychro() {
  const [v, set] = useVals({ T: 30, phi: 0.5, Tc: 12 })
  const w = humidity(v.T, v.phi),
    Tdp = dewPoint(v.T, v.phi),
    Twb = wetBulb(v.T, v.phi),
    h = enthalpy(v.T, w)
  const { out: wc, condensate: removed, q: qc } = coil(v.T, v.phi, v.Tc)
  const draw = (g: CanvasRenderingContext2D, Wd: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, Wd, H)
    const Ts = lin(0, 45, 90),
      curves = [0.2, 0.4, 0.6, 0.8, 1].map((phi) => ({
        x: Ts,
        y: Ts.map((T) => humidity(T, phi) * 1000),
        color: phi === 1 ? C.blue : C.grid,
      }))
    // Hot humid air needs a taller chart
    const top = Math.max(30, Math.ceil((w * 1000) / 10 + 0.5) * 10)
    const { X, Y } = plotBox(g, { x: 60, y: 24, w: Wd - 100, h: H - 80 }, curves, {
      xlabel: 'dry-bulb temperature [°C]',
      ylabel: 'humidity ratio ω [g/kg dry air]',
      xr: [0, 45],
      yr: [0, top],
    })
    text(g, '100 % RH', X(24), Y(0.9 * top), C.blue, 11)
    ;[0.2, 0.4, 0.6, 0.8].forEach((phi) =>
      text(g, `${phi * 100}%`, X(44) - 24, Y(humidity(44, phi) * 1000) - 4, C.axis, 10),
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
      readout={`\\omega=${fmt(w * 1000, 2)}\\ \\text{g/kg}\\quad T_{dp}=${fmt(Tdp, 1)}^\\circ\\text{C}\\quad T_{wb}=${fmt(Twb, 1)}^\\circ\\text{C}\\quad h=${fmt(h, 1)}\\ \\text{kJ/kg}\\quad ${removed > 1e-6 ? `\\text{condensate}=${fmt(removed * 1000, 2)}\\ \\text{g/kg},\\ q=${fmt(qc, 1)}\\ \\text{kJ/kg}` : `q_{coil}=${fmt(qc, 1)}\\ \\text{kJ/kg}`}`}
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
            Cooling moist air at constant ω moves it left along the green line until it hits the saturation
            curve at the dew point. Cooling further condenses water: ω falls along the 100 % curve, so air
            conditioners dehumidify only when the coil is colder than the dew point. The wet-bulb temperature
            (adiabatic saturation) lies between dew-point and dry-bulb.
          </Note>
        </>
      }
    />
  )
}
