import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'

export default function L01Engine() {
  const [bore, setBore] = useState(80),
    [stroke, setStroke] = useState(90),
    [nc, setNc] = useState(4),
    [rpm, setRpm] = useState(3000),
    [imep, setImep] = useState(9),
    [fmep, setFmep] = useState(1.5)
  const etaI = 0.38,
    CV = 44000 // kJ/kg
  const Vs = (Math.PI / 4) * (bore / 1000) ** 2 * (stroke / 1000) // m3 swept per cylinder
  const power = (p: number) => (p * 1e5 * Vs * nc * rpm) / (60 * 2) / 1000 // kW, 4-stroke
  const ip = power(imep),
    fp = power(fmep),
    bp = Math.max(0, ip - fp)
  const eta_m = ip > 0 ? bp / ip : 0
  const mf = (ip / (etaI * CV)) * 3600 // kg/h
  const bsfc = bp > 0 ? (mf * 1000) / bp : NaN // g/kWh
  const bmep = Math.max(0, imep - fmep),
    torque = (bp * 1000 * 60) / (2 * Math.PI * rpm)
  const pts = (fn: (p: number) => number) => {
    const xs: number[] = [],
      ys: number[] = []
    for (let p = fmep + 0.3; p <= 12; p += 0.2) {
      xs.push(power(p) - power(fmep))
      ys.push(fn(p))
    }
    return { xs, ys }
  }
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const pw = (w - 190) / 2
    const fuel = pts((p) => (power(p) / (etaI * CV)) * 3600),
      maxBP = power(12) - power(fmep)
    const { X, Y } = plotBox(
      g,
      { x: 70, y: 30, w: pw, h: h - 100 },
      [{ x: [-fp, ...fuel.xs], y: [0, ...fuel.ys], color: C.orange, label: 'fuel flow (kg/h)' }],
      {
        xr: [-fp, maxBP],
        yr: [0, Math.max(...fuel.ys) * 1.1],
        xlabel: 'brake power (kW) — line meets zero fuel at −FP',
        ylabel: 'fuel flow (kg/h)',
      },
    )
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X(bp), Y(mf), 6, 0, 7)
    g.fill()
    const bs = pts((p) => ((power(p) / (etaI * CV)) * 3600 * 1000) / (power(p) - power(fmep))),
      em = pts((p) => (power(p) - power(fmep)) / power(p))
    const { X: X2, Y: Y2 } = plotBox(
      g,
      { x: 120 + pw, y: 30, w: pw, h: h - 100 },
      [{ x: bs.xs, y: bs.ys.map((v) => Math.min(v, 1200)), color: C.green, label: 'bsfc (g/kWh)' }],
      { xr: [0, maxBP], yr: [200, 1200], xlabel: 'brake power (kW)', ylabel: 'bsfc (g/kWh)' },
    )
    if (bp > 0) {
      g.fillStyle = '#fff'
      g.beginPath()
      g.arc(X2(bp), Y2(Math.min(bsfc, 1200)), 6, 0, 7)
      g.fill()
    }
    void em
  }
  return (
    <Lab2D
      title="IC engine performance — indicated, brake, friction"
      sub="4-stroke multi-cylinder engine; fuel energy 44 MJ/kg, indicated thermal efficiency 38 %"
      draw={draw}
      readout={`IP=${ip.toFixed(1)}\\text{ kW}\\quad FP=${fp.toFixed(1)}\\text{ kW}\\quad BP=${bp.toFixed(1)}\\text{ kW}\\quad \\eta_m=${(eta_m * 100).toFixed(0)}\\%\\quad bmep=${bmep.toFixed(1)}\\text{ bar}\\quad T=${torque.toFixed(0)}\\text{ N·m}\\quad bsfc=${isFinite(bsfc) ? bsfc.toFixed(0) : '–'}\\text{ g/kWh}`}
      controls={
        <>
          <Slider
            label="D"
            value={bore}
            min={60}
            max={120}
            step={1}
            unit=" mm"
            name="cylinder bore"
            def="Cylinder diameter."
            onChange={setBore}
          />
          <Slider
            label="L"
            value={stroke}
            min={60}
            max={130}
            step={1}
            unit=" mm"
            name="stroke"
            def="Piston travel; with the bore it sets the swept volume."
            onChange={setStroke}
          />
          <Slider
            label="n"
            value={nc}
            min={1}
            max={8}
            step={1}
            unit=" cyl"
            name="number of cylinders"
            def="Cylinders; power scales linearly."
            onChange={setNc}
          />
          <Slider
            label="N"
            value={rpm}
            min={1000}
            max={6000}
            step={100}
            unit=" rpm"
            name="engine speed"
            def="Crankshaft speed; a 4-stroke fires every other revolution."
            onChange={setRpm}
          />
          <Slider
            label="imep"
            value={imep}
            min={2}
            max={12}
            step={0.5}
            unit=" bar"
            name="indicated mean effective pressure"
            def="Average pressure on the piston over the cycle — a load measure independent of engine size."
            onChange={setImep}
          />
          <Slider
            label="fmep"
            value={fmep}
            min={0.5}
            max={3}
            step={0.1}
            unit=" bar"
            name="friction mean effective pressure"
            def="Pressure equivalent of friction and pumping losses."
            onChange={setFmep}
          />
          <Note>
            Fuel flow is linear in brake power (the <b>Willans line</b>) with an intercept at −FP: even at
            zero load the engine burns fuel to overcome its own friction. So mechanical efficiency collapses
            and bsfc soars at light load — why oversized engines waste fuel.
          </Note>
        </>
      }
    />
  )
}
