import { useState } from 'react'
import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'

export default function L01Rectifier() {
  const [Vm, setVm] = useState(12),
    [Cuf, setC] = useState(470),
    [Rl, setR] = useState(100),
    [bridge, setBridge] = useState(true),
    [vd, setVd] = useState(0.7)
  const f = 50,
    T = 1 / f,
    dt = T / 400,
    N = 400 * 4
  const t: number[] = [],
    vin: number[] = [],
    vo: number[] = []
  let v = 0
  const drop = bridge ? 2 * vd : vd
  for (let k = 0; k <= N; k++) {
    const tt = k * dt,
      s = Vm * Math.sin(2 * Math.PI * f * tt),
      rect = bridge ? Math.abs(s) : Math.max(s, 0)
    const vs = Math.max(rect - drop, 0)
    if (Cuf <= 0) v = vs
    else {
      const dv = ((-v / Rl) * dt) / (Cuf * 1e-6)
      v = vs > v + dv ? vs : v + dv
    }
    t.push(tt * 1000)
    vin.push(s)
    vo.push(v)
  }
  const tail = vo.slice(N / 2, N), // two whole periods
    Vmax = Math.max(...tail),
    Vmin = Math.min(...tail),
    ripple = Vmax - Vmin,
    Vavg = tail.reduce((sum, x) => sum + x, 0) / tail.length
  const theory = (Vm - drop) / ((bridge ? 2 : 1) * f * Rl * Cuf * 1e-6)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plotBox(
      g,
      { x: 60, y: 24, w: W - 90, h: H - 80 },
      [
        { x: t, y: vin, color: '#3a4a6b', label: 'source' },
        { x: t, y: vo, color: C.orange, label: 'output' },
      ],
      { xlabel: 'time (ms)', ylabel: 'volts', yr: [-Vm * 1.1, Vm * 1.1] },
    )
  }
  return (
    <Lab2D
      title="Rectifier with capacitor filter"
      sub="50 Hz source; diode drop model"
      draw={draw}
      readout={`V_r\\approx\\dfrac{V_{max}}{${bridge ? '2' : ''}fRC}${Cuf > 0 ? `=${theory.toFixed(2)}\\ \\text{V (theory)}` : `\\ \\text{(only with a filter)}`}\\quad V_{r,pp}=${ripple.toFixed(2)}\\ \\text{V (sim)}\\quad V_{dc}=${Vavg.toFixed(2)}\\ \\text{V}`}
      controls={
        <>
          <Btn on={bridge} onClick={() => setBridge(!bridge)}>
            {bridge ? 'Full-wave bridge' : 'Half-wave'}
          </Btn>
          <Slider
            label="V_m"
            value={Vm}
            min={5}
            max={30}
            step={1}
            unit=" V"
            name="source peak"
            def="Peak of the AC input before the diodes."
            onChange={setVm}
          />
          <Slider
            label="C"
            value={Cuf}
            min={0}
            max={2200}
            step={10}
            unit=" µF"
            name="filter capacitor"
            def="Bigger C holds the voltage up between peaks: less ripple. 0 = no filter."
            onChange={setC}
          />
          <Slider
            label="R_L"
            value={Rl}
            min={20}
            max={500}
            step={10}
            unit=" Ω"
            name="load resistance"
            def="Smaller R draws more current and discharges C faster: more ripple."
            onChange={setR}
          />
          <Slider
            label="V_D"
            value={vd}
            min={0.3}
            max={1}
            step={0.05}
            unit=" V"
            name="diode drop"
            def="Forward voltage of each conducting diode (about 0.7 V for silicon)."
            onChange={setVd}
          />
          <Note>
            The capacitor charges only near each peak (short conduction angle) and discharges through R in
            between. Ripple ∝ I/(fC); a bridge doubles the effective frequency and halves the ripple.
          </Note>
        </>
      }
    />
  )
}
