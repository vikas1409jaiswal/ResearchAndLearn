import { useState } from 'react'
import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { Tsat, hf, hfg, sf, sfg, sg, superheat } from '../lib/steam'

export default function L03Rankine() {
  const [pb, setPb] = useState(8),
    [pc, setPc] = useState(0.01),
    [Tt, setTt] = useState(500),
    [sh, setSh] = useState(true),
    [etaT, setEt] = useState(0.85)
  const Tb = Tsat(pb),
    Tcd = Tsat(pc)
  const turbIn = sh ? superheat(pb, Math.max(Tt, Tb)) : { h: hf(Tb) + hfg(Tb), s: sg(Tb) }
  const x2s = (turbIn.s - sf(Tcd)) / sfg(Tcd)
  const h2s = hf(Tcd) + x2s * hfg(Tcd),
    h2 = turbIn.h - etaT * (turbIn.h - h2s)
  const x2 = Math.max(0, Math.min(1, (h2 - hf(Tcd)) / hfg(Tcd)))
  const h3 = hf(Tcd),
    wp = 0.001 * (pb - pc) * 1000,
    h4 = h3 + wp
  const wt = turbIn.h - h2,
    qin = turbIn.h - h4,
    eta = (wt - wp) / qin
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const L = 70,
      T = 24,
      w = W - 110,
      h = H - 80,
      sMax = 10,
      Tm = 700
    const X = (s: number) => L + (s / sMax) * w,
      Y = (t: number) => T + h - (t / Tm) * h
    g.strokeStyle = '#26324a'
    g.fillStyle = C.axis
    g.font = '11px sans-serif'
    for (let t = 0; t <= 700; t += 100) {
      g.beginPath()
      g.moveTo(L, Y(t))
      g.lineTo(L + w, Y(t))
      g.stroke()
      g.fillText(String(t), 30, Y(t) + 4)
    }
    for (let s = 0; s <= 10; s += 2) g.fillText(String(s), X(s) - 4, T + h + 14)
    g.fillText('s (kJ/kg·K)', L + w / 2 - 25, T + h + 32)
    g.fillText('T (°C)', 6, T - 6)
    g.strokeStyle = C.axis
    g.lineWidth = 2
    g.beginPath()
    for (let t = 0; t <= 373; t += 4) {
      g[t ? 'lineTo' : 'moveTo'](X(sf(t)), Y(t))
    }
    g.stroke()
    g.beginPath()
    for (let t = 373; t >= 0; t -= 4) g.lineTo(X(sg(t)), Y(t))
    g.stroke()
    const s1 = sf(Tcd) + 0.02 * 0,
      p: [number, number][] = []
    p.push([s1, Tcd])
    const sb = sf(Tb) + (turbIn.s > sg(Tb) ? 0 : 0)
    for (let k = 0; k <= 10; k++) p.push([s1 + (sf(Tb) - s1) * (k / 10), Tcd + (Tb - Tcd) * (k / 10) * 0.995])
    p.push([sf(Tb), Tb])
    p.push([sg(Tb), Tb])
    if (sh)
      for (let k = 1; k <= 14; k++) {
        const T_ = Tb + ((Math.max(Tt, Tb) - Tb) * k) / 14
        p.push([superheat(pb, T_).s, T_])
      }
    void sb
    p.push([turbIn.s, Math.max(Tt, Tb) * (sh ? 1 : 0) + (sh ? 0 : Tb)])
    p.push([sf(Tcd) + x2 * sfg(Tcd), Tcd])
    p.push([s1, Tcd])
    g.fillStyle = 'rgba(91,140,255,.18)'
    g.strokeStyle = C.blue
    g.lineWidth = 3
    g.beginPath()
    p.forEach(([s, t], i) => (i ? g.lineTo(X(s), Y(t)) : g.moveTo(X(s), Y(t))))
    g.fill()
    g.stroke()
    text(
      g,
      `turbine exit quality x = ${x2.toFixed(2)}${x2 < 0.88 ? '  ⚠ wet — blade erosion' : ''}`,
      L + 14,
      T + 22,
      x2 < 0.88 ? C.red : C.green,
      13,
    )
    text(g, `boiler ${Tb.toFixed(0)} °C · condenser ${Tcd.toFixed(0)} °C`, L + 14, T + 42, C.text, 12)
  }
  return (
    <Lab2D
      title="Rankine steam power cycle on the T–s diagram"
      sub="steam properties: IF97 saturation line + fitted tables (≈ few % accuracy, less near saturation above 10 MPa)"
      draw={draw}
      readout={`w_t=${wt.toFixed(0)},\\ w_p=${wp.toFixed(1)},\\ q_{in}=${qin.toFixed(0)}\\ \\text{kJ/kg}\\quad \\eta=\\dfrac{w_t-w_p}{q_{in}}=${(eta * 100).toFixed(1)}\\%`}
      controls={
        <>
          <Slider
            label="p_b"
            value={pb}
            min={1}
            max={16}
            step={0.5}
            unit=" MPa"
            name="boiler pressure"
            def="Higher boiler pressure raises the average heat-addition temperature, increasing efficiency but making the exhaust wetter."
            onChange={setPb}
          />
          <Slider
            label="p_c"
            value={pc}
            min={0.005}
            max={0.1}
            step={0.005}
            unit=" MPa"
            name="condenser pressure"
            def="Lower back-pressure gives a lower heat-rejection temperature and more work, limited by cooling water."
            onChange={setPc}
          />
          <Btn on={sh} onClick={() => setSh(!sh)}>
            Superheat {sh ? 'ON' : 'OFF'}
          </Btn>
          {sh && (
            <Slider
              label="T_t"
              value={Tt}
              min={250}
              max={650}
              step={10}
              unit=" °C"
              name="turbine inlet temperature"
              def="Superheating adds heat at high temperature and dries the exhaust steam."
              onChange={setTt}
            />
          )}
          <Slider
            label="\eta_t"
            value={etaT}
            min={0.6}
            max={1}
            step={0.01}
            unit=""
            name="turbine isentropic efficiency"
            def="Real expansion produces entropy; this fraction of the ideal work is delivered."
            onChange={setEt}
          />
          <Note>
            Lower p_c, higher p_b and higher T_t all raise efficiency; superheat keeps the exit quality above
            ~0.88. Reheat and regeneration (feed-water heating) are the next steps in the NPTEL syllabus.
          </Note>
        </>
      }
    />
  )
}
