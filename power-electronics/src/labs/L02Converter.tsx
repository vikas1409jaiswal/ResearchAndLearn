import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'

type Topo = 'buck' | 'boost' | 'buckboost'
function simulate(topo: Topo, Vin: number, D: number, L: number, Cap: number, R: number, fs: number) {
  const v0 = topo === 'buck' ? D * Vin : topo === 'boost' ? Vin / (1 - D) : (Vin * D) / (1 - D),
    i0 = topo === 'buck' ? v0 / R : v0 / R / (1 - D)
  const T = 1 / fs,
    spp = 400,
    dt = T / spp,
    periods = 260
  let iL = i0,
    v = v0
  const rec = { t: [] as number[], iL: [] as number[], v: [] as number[] }
  for (let p = 0; p < periods; p++) {
    for (let k = 0; k < spp; k++) {
      const on = k < D * spp
      let di: number, dv: number
      if (topo === 'buck') {
        di = on ? (Vin - v) / L : -v / L
        dv = (iL - v / R) / Cap
      } else if (topo === 'boost') {
        di = on ? Vin / L : (Vin - v) / L
        dv = (on ? -v / R : iL - v / R) / Cap
      } else {
        di = on ? Vin / L : -v / L
        dv = (on ? -v / R : iL - v / R) / Cap
      }
      iL += di * dt
      v += dv * dt
      if (!on && iL < 0) iL = 0 // diode blocks: discontinuous conduction
      if (p >= periods - 3) {
        rec.t.push(((p - (periods - 3)) * T + k * dt) * 1e6)
        rec.iL.push(iL)
        rec.v.push(v)
      }
    }
  }
  return rec
}
export default function L02Converter() {
  const [topo, setTopo] = useState<Topo>('buck'),
    [Vin, setVin] = useState(24),
    [D, setD] = useState(0.5),
    [Lu, setL] = useState(100),
    [Cu, setC] = useState(100),
    [R, setR] = useState(10),
    [fk, setFk] = useState(50)
  const rec = simulate(topo, Vin, D, Lu * 1e-6, Cu * 1e-6, R, fk * 1000)
  const Vavg = rec.v.reduce((a, b) => a + b, 0) / rec.v.length
  const ideal = topo === 'buck' ? D * Vin : topo === 'boost' ? Vin / (1 - D) : (Vin * D) / (1 - D)
  const iMin = Math.min(...rec.iL),
    iMax = Math.max(...rec.iL)
  const vSpan = Math.max(...rec.v) - Math.min(...rec.v)
  const dcm = iMin < 1e-6
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const ph = (h - 130) / 2
    plotBox(
      g,
      { x: 70, y: 24, w: w - 110, h: ph },
      [{ x: rec.t, y: rec.iL, color: C.orange, label: 'inductor current iL (A)' }],
      { xr: [rec.t[0], rec.t[rec.t.length - 1]], yr: [0, Math.max(1, iMax * 1.2)], ylabel: 'A' },
    )
    plotBox(
      g,
      { x: 70, y: 24 + ph + 46, w: w - 110, h: ph },
      [
        { x: rec.t, y: rec.v, color: C.green, label: 'output voltage (V)' },
        { x: rec.t, y: rec.t.map(() => ideal), color: C.axis, dash: [5, 4], label: 'ideal CCM' },
      ],
      {
        xr: [rec.t[0], rec.t[rec.t.length - 1]],
        yr: [Vavg - 3 * Math.max(vSpan, 0.02 * ideal), Vavg + 3 * Math.max(vSpan, 0.02 * ideal)],
        xlabel: 't (µs)',
        ylabel: 'V (zoomed on ripple)',
      },
    )
  }
  const form =
    topo === 'buck'
      ? 'V_o=DV_{in}'
      : topo === 'boost'
        ? 'V_o=\\frac{V_{in}}{1-D}'
        : 'V_o=\\frac{D}{1-D}V_{in}'
  return (
    <Lab2D
      title="DC–DC converters — buck, boost, buck-boost"
      sub="time-domain simulation of the switching converter in steady state (last 3 periods)"
      draw={draw}
      readout={`${form}=${ideal.toFixed(1)}\\text{ V}\\quad V_{sim}=${Vavg.toFixed(1)}\\text{ V}\\quad \\Delta i_L=${(iMax - iMin).toFixed(2)}\\text{ A}\\quad ${dcm ? '\\text{DCM}' : '\\text{CCM}'}`}
      controls={
        <>
          <Choice
            label="Converter topology"
            value={topo}
            options={[
              ['buck', 'Buck (step-down)'],
              ['boost', 'Boost (step-up)'],
              ['buckboost', 'Buck-boost (inverting magnitude)'],
            ]}
            onChange={setTopo}
          />
          <Slider
            label="V_in"
            value={Vin}
            min={5}
            max={48}
            step={1}
            unit=" V"
            name="input voltage"
            def="DC supply voltage."
            onChange={setVin}
          />
          <Slider
            label="D"
            value={D}
            min={0.1}
            max={0.9}
            step={0.05}
            unit=""
            name="duty ratio"
            def="Fraction of each switching period the switch is on."
            onChange={setD}
          />
          <Slider
            label="L"
            value={Lu}
            min={10}
            max={500}
            step={10}
            unit=" µH"
            name="inductance"
            def="Inductor; smaller L gives larger current ripple and eventually discontinuous conduction."
            onChange={setL}
          />
          <Slider
            label="C"
            value={Cu}
            min={10}
            max={470}
            step={10}
            unit=" µF"
            name="output capacitance"
            def="Output filter capacitor."
            onChange={setC}
          />
          <Slider
            label="R"
            value={R}
            min={2}
            max={100}
            step={1}
            unit=" Ω"
            name="load resistance"
            def="Load; light load (large R) pushes the converter into DCM."
            onChange={setR}
          />
          <Slider
            label="f_s"
            value={fk}
            min={10}
            max={200}
            step={5}
            unit=" kHz"
            name="switching frequency"
            def="Higher frequency allows a smaller inductor and capacitor."
            onChange={setFk}
          />
          <Note>
            Volt-second balance on the inductor gives the ideal gain. In DCM the inductor current hits zero
            each cycle and the gain departs from the ideal formula (boost output rises sharply at light load).
            Ripple falls with higher f<sub>s</sub> and L — the reason switching frequencies keep rising.
          </Note>
        </>
      }
    />
  )
}
