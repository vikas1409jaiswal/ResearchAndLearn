import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'

const tri = (x: number) => 4 * Math.abs(x - Math.floor(x + 0.5)) - 1 // triangular carrier −1..1, period 1
export default function L03Inverter() {
  const [ma, setMa] = useState(0.8),
    [mf, setMf] = useState(15)
  const N = 4000,
    th: number[] = [],
    ref: number[] = [],
    car: number[] = [],
    vo: number[] = []
  for (let k = 0; k < N; k++) {
    const x = k / N
    th.push(x * 360)
    const r = ma * Math.sin(2 * Math.PI * x),
      c = tri(mf * x + 0.25)
    ref.push(r)
    car.push(c)
    vo.push(r > c ? 1 : -1)
  }
  // DFT harmonics of vo (per unit of Vdc)
  const H = Math.min(2 * mf + 8, 60),
    harm: number[] = []
  for (let n = 1; n <= H; n++) {
    let a = 0,
      b = 0
    for (let k = 0; k < N; k++) {
      a += vo[k] * Math.cos((2 * Math.PI * n * k) / N)
      b += vo[k] * Math.sin((2 * Math.PI * n * k) / N)
    }
    harm.push((2 / N) * Math.hypot(a, b))
  }
  const fund = harm[0],
    rms = 1 // output ±Vdc has rms = Vdc
  const thd = (Math.sqrt(Math.max(0, rms * rms - (fund * fund) / 2)) / (fund / Math.SQRT2)) * 100
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const ph = (h - 140) / 2
    plotBox(
      g,
      { x: 70, y: 24, w: w - 110, h: ph },
      [
        { x: th, y: car, color: '#3a4a6b', label: 'carrier' },
        { x: th, y: ref, color: C.green, label: 'reference' },
        { x: th, y: vo.map((v) => v * 1.15), color: C.orange, label: 'output ±Vdc' },
      ],
      { xr: [0, 360], yr: [-1.3, 1.3], xlabel: 'fundamental cycle (°)' },
    )
    const hs = harm.map((_, i) => i + 1)
    const { X, Y } = plotBox(
      g,
      { x: 70, y: 24 + ph + 56, w: w - 110, h: ph },
      [{ x: hs, y: harm, color: C.cyan, label: 'harmonic amplitude / Vdc' }],
      { xr: [0, H + 1], yr: [0, 1.2], xlabel: 'harmonic order' },
    )
    g.fillStyle = C.cyan
    harm.forEach((a, i) => {
      g.fillRect(X(i + 1) - 2, Y(a), 4, Y(0) - Y(a))
    })
  }
  return (
    <Lab2D
      title="Single-phase PWM inverter (full bridge, bipolar sine-triangle)"
      sub="reference sine vs triangular carrier decides the switch states"
      draw={draw}
      readout={`V_{o1}=m_aV_{dc}=${fund.toFixed(2)}V_{dc}\\ (m_a=${ma.toFixed(2)})\\quad \\text{THD}\\approx${thd.toFixed(0)}\\%\\quad \\text{first harmonics near }m_f=${mf}`}
      controls={
        <>
          <Slider
            label="m_a"
            value={ma}
            min={0.1}
            max={1}
            step={0.05}
            unit=""
            name="amplitude modulation index"
            def="Reference amplitude ÷ carrier amplitude; sets the fundamental output voltage."
            onChange={setMa}
          />
          <Slider
            label="m_f"
            value={mf}
            min={5}
            max={41}
            step={2}
            unit=""
            name="frequency modulation ratio"
            def="Carrier frequency ÷ reference frequency; odd values keep the waveform symmetric."
            onChange={setMf}
          />
          <Note>
            Output fundamental = m<sub>a</sub>·V<sub>dc</sub> in the linear range (m<sub>a</sub> ≤ 1).
            Harmonics are pushed up to multiples of m<sub>f</sub> (sidebands around m<sub>f</sub>, 2m
            <sub>f</sub>…), where a small filter removes them. Raise m<sub>f</sub> and the first harmonic
            moves away from the fundamental — easier filtering, but more switching loss.
          </Note>
        </>
      }
    />
  )
}
