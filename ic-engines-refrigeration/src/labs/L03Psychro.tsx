import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

const P = 101.325
const psat = (T: number) => 0.61094 * Math.exp((17.625 * T) / (T + 243.04))
const omegaOf = (pv: number) => (0.622 * pv) / (P - pv)
const hOf = (T: number, w: number) => 1.006 * T + w * (2501 + 1.86 * T)
const dewOf = (pv: number) => {
  const a = Math.log(pv / 0.61094)
  return (243.04 * a) / (17.625 - a)
}
function wetBulb(T: number, w: number) {
  let lo = -10,
    hi = T
  for (let i = 0; i < 50; i++) {
    const m = (lo + hi) / 2,
      ws = omegaOf(psat(m)),
      wcalc = ((2501 - 2.326 * m) * ws - 1.006 * (T - m)) / (2501 + 1.86 * T - 4.186 * m)
    if (wcalc > w) hi = m
    else lo = m
  }
  return (lo + hi) / 2
}
export default function L03Psychro() {
  const [T, setT] = useState(32),
    [rh, setRh] = useState(55),
    [Tcoil, setTc] = useState(10),
    [bf, setBf] = useState(0.15)
  const pv = (rh / 100) * psat(T),
    w = omegaOf(pv),
    h = hOf(T, w),
    Td = dewOf(pv),
    Twb = wetBulb(T, w),
    v = (0.287 * (T + 273.15)) / (P - pv)
  // cooling & dehumidifying coil: coil-surface state saturated at Tcoil; off-coil on the line 1→coil with bypass factor bf
  const wc = omegaOf(psat(Tcoil)),
    T2 = Tcoil + bf * (T - Tcoil),
    w2 = wc + bf * (w - wc),
    dehum = Tcoil < Td
  const T2f = dehum ? T2 : T,
    w2f = dehum ? w2 : w
  const h2 = hOf(T2f, w2f),
    qTot = h - h2,
    rh2 = ((w2f * P) / ((0.622 + w2f) * psat(T2f))) * 100
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const box = { x: 70, y: 30, w: Math.max(240, W - 70 - 250), h: H - 100 }
    const curves = [20, 40, 60, 80, 100].map((r) => {
      const x: number[] = [],
        y: number[] = []
      for (let t = 5; t <= 45; t += 1) {
        x.push(t)
        y.push(Math.min(0.03, omegaOf((r / 100) * psat(t))))
      }
      return { x, y: y.map((v) => v * 1000), color: r === 100 ? C.blue : '#3a4a6b', label: '' }
    })
    const { X, Y } = plotBox(g, box, curves, {
      xr: [5, 45],
      yr: [0, 30],
      xlabel: 'dry-bulb temperature (°C)',
      ylabel: 'humidity ratio ω (g/kg dry air)',
    })
    ;[20, 40, 60, 80, 100].forEach((r) =>
      text(
        g,
        `${r}%`,
        X(44.3) - 20,
        Y(Math.min(0.03, omegaOf((r / 100) * psat(44.3))) * 1000) - 4,
        r === 100 ? C.blue : C.axis,
        11,
      ),
    )
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(X(T), Y(w * 1000), 7, 0, 7)
    g.fill()
    text(g, '1', X(T) + 10, Y(w * 1000) - 6, C.orange, 13)
    g.strokeStyle = C.axis
    g.setLineDash([4, 4])
    g.beginPath()
    g.moveTo(X(T), Y(w * 1000))
    g.lineTo(X(5), Y(w * 1000))
    g.stroke()
    g.setLineDash([])
    g.fillStyle = C.cyan
    g.beginPath()
    g.arc(X(Td), Y(w * 1000), 5, 0, 7)
    g.fill()
    text(g, `dew pt ${Td.toFixed(1)}°`, X(Td) + 4, Y(w * 1000) + 16, C.cyan, 11)
    if (dehum) {
      g.strokeStyle = C.green
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(X(T), Y(w * 1000))
      g.lineTo(X(Tcoil), Y(wc * 1000))
      g.stroke()
      g.fillStyle = C.green
      g.beginPath()
      g.arc(X(T2f), Y(w2f * 1000), 6, 0, 7)
      g.fill()
      text(g, '2 (off-coil)', X(T2f) - 4, Y(w2f * 1000) + 18, C.green, 12)
    }
    const tx = 70 + box.w + 30
    text(g, 'State 1 (room/ambient air)', tx, 50, C.orange, 13)
    ;(
      [
        ['ω', `${(w * 1000).toFixed(1)} g/kg`],
        ['h', `${h.toFixed(1)} kJ/kg`],
        ['Dew point', `${Td.toFixed(1)} °C`],
        ['Wet bulb', `${Twb.toFixed(1)} °C`],
        ['v', `${v.toFixed(3)} m³/kg`],
      ] as const
    ).forEach(([a, b], i) => {
      text(g, a, tx, 78 + i * 22, C.axis, 12)
      text(g, b, tx + 130, 78 + i * 22, C.text, 12, 'right')
    })
    text(g, dehum ? 'Coil below dew point:' : 'Coil above dew point:', tx, 200, dehum ? C.green : C.axis, 12)
    text(
      g,
      dehum ? 'cooled AND dehumidified' : 'sensible cooling only',
      tx,
      218,
      dehum ? C.green : C.axis,
      12,
    )
    if (dehum) {
      text(g, `off-coil: ${T2f.toFixed(1)} °C, ${rh2.toFixed(0)}% RH`, tx, 244, C.green, 12)
      text(g, `load = ${qTot.toFixed(1)} kJ/kg dry air`, tx, 266, C.green, 12)
    }
  }
  return (
    <Lab2D
      title="Psychrometrics — moist air and a cooling coil"
      sub="state point on the ω–T chart, dew point, wet bulb and coil process"
      draw={draw}
      readout={`p_v=\\phi p_{sat}=${pv.toFixed(2)}\\text{ kPa}\\quad \\omega=0.622\\frac{p_v}{p-p_v}=${(w * 1000).toFixed(1)}\\text{ g/kg}\\quad h=1.006T+\\omega(2501+1.86T)=${h.toFixed(1)}\\text{ kJ/kg}\\quad T_{dp}=${Td.toFixed(1)}^\\circ\\text{C}`}
      controls={
        <>
          <Slider
            label="T"
            value={T}
            min={10}
            max={44}
            step={1}
            unit=" °C"
            name="dry-bulb temperature"
            def="Ordinary thermometer reading of the air."
            onChange={setT}
          />
          <Slider
            label="φ"
            value={rh}
            min={10}
            max={100}
            step={5}
            unit=" %"
            name="relative humidity"
            def="Actual vapour pressure ÷ saturation pressure at the dry-bulb temperature."
            onChange={setRh}
          />
          <Slider
            label="T_coil"
            value={Tcoil}
            min={4}
            max={20}
            step={1}
            unit=" °C"
            name="coil surface temperature"
            def="Apparatus dew point: temperature of the cooling-coil surface."
            onChange={setTc}
          />
          <Slider
            label="BF"
            value={bf}
            min={0.05}
            max={0.5}
            step={0.05}
            unit=""
            name="bypass factor"
            def="Fraction of air that passes the coil untouched; off-coil state lies on the line from state 1 to the coil state."
            onChange={setBf}
          />
          <Note>
            Cooling air at constant ω (horizontal line) lowers temperature until it hits the saturation curve
            — the dew point. Cool the air below that and water condenses, drying it. Air-conditioning load =
            sensible (temperature) + latent (moisture) heat; in humid climates the latent part can be 30 % or
            more.
          </Note>
        </>
      }
    />
  )
}
