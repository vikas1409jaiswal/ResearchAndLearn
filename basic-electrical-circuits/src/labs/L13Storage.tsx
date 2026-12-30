import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L13Storage() {
  const [v, set] = useVals({ el: 'C', wave: 'square', A: 1, f: 50, val: 100 }) // C in µF, L in mH
  const N = 600,
    T = 3 / v.f,
    dt = T / N
  const src = (t: number) => {
    const ph = (((t * v.f) % 1) + 1) % 1
    return v.wave === 'sine'
      ? v.A * Math.sin(2 * Math.PI * v.f * t)
      : v.wave === 'square'
        ? ph < 0.5
          ? v.A
          : -v.A
        : v.A * (ph < 0.25 ? 4 * ph : ph < 0.75 ? 2 - 4 * ph : 4 * ph - 4)
  }
  const t: number[] = [],
    x: number[] = [],
    y: number[] = [],
    p: number[] = [],
    w: number[] = []
  let acc = 0
  const Cap = v.val * 1e-6,
    Ind = v.val * 1e-3
  for (let k = 0; k < N; k++) {
    const tt = k * dt,
      s = src(tt)
    acc += s * dt
    const resp = v.el === 'C' ? acc / Cap : acc / Ind // C: v = (1/C)∫i ; L: i = (1/L)∫v
    t.push(tt * 1000)
    x.push(s)
    y.push(resp)
    const volt = v.el === 'C' ? resp : s,
      cur = v.el === 'C' ? s : resp
    p.push(volt * cur)
    w.push(v.el === 'C' ? 0.5 * Cap * resp * resp : 0.5 * Ind * resp * resp)
  }
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const m = 62,
      hh = (H - 4 * 26) / 3
    plotBox(
      g,
      { x: m, y: 16, w: W - m - 14, h: hh },
      [
        {
          x: t,
          y: x,
          color: C.orange,
          label: v.el === 'C' ? 'source current i [A]' : 'source voltage v [V]',
        },
        {
          x: t,
          y: y,
          color: C.blue,
          label: v.el === 'C' ? 'capacitor voltage v [V]' : 'inductor current i [A]',
        },
      ],
      { xlabel: '' },
    )
    plotBox(
      g,
      { x: m, y: 16 + hh + 26, w: W - m - 14, h: hh },
      [{ x: t, y: p, color: C.green, label: 'power p = v i [W] (+ absorbed, − returned)' }],
      { xlabel: '' },
    )
    plotBox(
      g,
      { x: m, y: 16 + 2 * (hh + 26), w: W - m - 14, h: hh },
      [{ x: t, y: w, color: C.red, label: 'stored energy w [J]' }],
      { xlabel: 't [ms]' },
    )
  }
  return (
    <Lab2D
      title="Capacitors and inductors: integral behaviour and stored energy"
      sub={v.el === 'C' ? 'v = (1/C)∫i dt , w = ½Cv²' : 'i = (1/L)∫v dt , w = ½Li²'}
      draw={draw}
      readout={
        v.el === 'C'
          ? `v=\\frac{1}{C}\\int i\\,dt\\quad w=\\tfrac12Cv^2\\quad w_{max}=${fmt(Math.max(...w) * 1e6, 2)}\\ \\mu\\text{J}\\quad \\text{no abrupt change of }v`
          : `i=\\frac{1}{L}\\int v\\,dt\\quad w=\\tfrac12Li^2\\quad w_{max}=${fmt(Math.max(...w) * 1e3, 3)}\\ \\text{mJ}\\quad \\text{no abrupt change of }i`
      }
      controls={
        <>
          <Choice
            label="Energy storage element"
            value={v.el}
            options={[
              ['C', 'capacitor (driven by current)'],
              ['L', 'inductor (driven by voltage)'],
            ]}
            onChange={(x) => set('el', x)}
          />
          <Choice
            label="Source waveform"
            value={v.wave}
            options={[
              ['square', 'square'],
              ['sine', 'sine'],
              ['tri', 'triangle'],
            ]}
            onChange={(x) => set('wave', x)}
          />
          <Slider
            label="A"
            name="amplitude"
            def="Peak value of the driving current (capacitor) or voltage (inductor)."
            value={v.A}
            min={0.1}
            max={5}
            step={0.1}
            unit=""
            onChange={(x) => set('A', x)}
          />
          <Slider
            label="f"
            name="frequency"
            def="Frequency of the driving waveform."
            value={v.f}
            min={10}
            max={500}
            step={5}
            unit=" Hz"
            onChange={(x) => set('f', x)}
          />
          <Slider
            label={v.el === 'C' ? 'C' : 'L'}
            name={v.el === 'C' ? 'capacitance' : 'inductance'}
            def={v.el === 'C' ? 'Capacitance in µF.' : 'Inductance in mH.'}
            value={v.val}
            min={10}
            max={1000}
            step={10}
            unit={v.el === 'C' ? ' µF' : ' mH'}
            onChange={(x) => set('val', x)}
          />
          <Note>
            A square current into a capacitor gives a triangular voltage; a sine gives a cosine lagging by
            90°. Energy follows the square of the state variable (v or i), never negative, and the average
            power over a symmetric cycle is zero: ideal storage elements only borrow and return energy.
          </Note>
        </>
      }
    />
  )
}
