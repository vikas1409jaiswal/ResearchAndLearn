import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'
import { atEnthalpy, enthalpy, inversionT, jouleThomson, volume } from '../lib/throttle.ts'
import { pVdw } from '../lib/vdw.ts'

export default function L13JouleThomson() {
  const [v, set] = useVals({ T1: 2, p1: 4, p2: 0.2 })
  const p1 = Math.max(v.p1, v.p2 + 0.1)
  const h1 = enthalpy(v.T1, volume(v.T1, p1)),
    out = atEnthalpy(h1, v.p2),
    mu = jouleThomson(v.T1, p1)
  const inversion = lin(Math.log(0.42), Math.log(30), 300)
    .map(Math.exp)
    .map((q) => ({ T: inversionT(q), p: pVdw(q, inversionT(q)) }))
    .filter((o) => o.p >= 0 && o.p < 12)
  const line = (h: number, from: number, to: number, n: number) =>
    lin(from, to, n).map((p) => ({ p, T: atEnthalpy(h, p).T }))
  const path = line(h1, v.p2, p1, 30)
  // Other lines of constant enthalpy, for the shape of the family
  const family = [1.5, 2.5, 3.5, 4.5, 5.5].map((T) => line(enthalpy(T, volume(T, 4)), 0.3, 11, 24))

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const box = plotBox(
      g,
      { x: 52, y: 24, w: W - 76, h: H - 74 },
      [
        ...family.map((f) => ({ x: f.map((o) => o.p), y: f.map((o) => o.T), color: C.grid })),
        {
          x: inversion.map((o) => o.p),
          y: inversion.map((o) => o.T),
          color: C.orange,
          label: 'inversion curve',
        },
        { x: path.map((o) => o.p), y: path.map((o) => o.T), color: C.green, label: 'this valve' },
      ],
      { xlabel: 'p / p_c', ylabel: 'T / T_c', xr: [0, 12], yr: [0.4, 7] },
    )
    for (const [p, T, color, name] of [
      [p1, v.T1, C.blue, 'inlet'],
      [v.p2, out.T, C.red, 'outlet'],
    ] as const) {
      g.fillStyle = color
      g.beginPath()
      g.arc(box.X(p), box.Y(T), 6, 0, 7)
      g.fill()
      text(g, name, box.X(p) + 8, box.Y(T) - 6, color, 12)
    }
    text(g, 'cools inside', box.X(3), box.Y(3), C.axis, 12)
  }

  return (
    <Lab2D
      title="Throttling and the Joule–Thomson effect"
      sub="lines of constant enthalpy of a van der Waals gas, in reduced variables"
      draw={draw}
      readout={`T_2/T_c=${fmt(out.T, 3)}\\quad \\Delta T/T_c=${fmt(out.T - v.T1, 3)}${out.x === null ? '' : `\\quad x=${fmt(out.x, 2)}`}\\quad \\mu_{JT}=${fmt(mu, 3)}\\ \\text{at the inlet (${mu > 0 ? 'cooling' : 'heating'})}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="T1"
            label="T_1/T_c"
            name="inlet temperature"
            def="Inlet temperature over the critical temperature."
            min={1.05}
            max={6.5}
            step={0.05}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="p1"
            label="p_1/p_c"
            name="inlet pressure"
            def="Inlet pressure over the critical pressure, at least 0.1 above the outlet."
            min={0.5}
            max={10}
            step={0.1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="p2"
            label="p_2/p_c"
            name="outlet pressure"
            def="Pressure after the valve over the critical pressure."
            min={0.05}
            max={5}
            step={0.05}
            unit=""
          />
          <Note>
            The valve keeps the enthalpy, so the state runs along a grey line of constant h from inlet to
            outlet. Where the line falls towards low pressure the gas cools. A cold enough inlet ends inside
            the two-phase region, and part of the gas liquefies.
          </Note>
        </>
      }
    />
  )
}
