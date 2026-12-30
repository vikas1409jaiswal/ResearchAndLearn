import { Btn, Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'
import { desuperheating, heating, reheatRegen, type Water } from '../lib/plant.ts'
import { Tsat, sf, sg, superheat } from '../lib/steam.ts'

export default function L09ReheatRegen() {
  const [v, set] = useVals({
    pb: 12,
    Tt: 520,
    pm: 2,
    pc: 0.01,
    eta: 0.88,
    rh: true as boolean,
    rg: true as boolean,
  })
  const o = { pb: v.pb, pm: v.pm, pc: v.pc, Tt: v.Tt, eta: v.eta }
  const c = reheatRegen(o, v.rh, v.rg),
    plain = reheatRegen(o, false, false)

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const L = 46,
      T = 20,
      w = W - 62,
      h = H - 66
    const X = (s: number) => L + (s / 9.5) * w,
      Y = (t: number) => T + h - (t / 650) * h
    g.strokeStyle = C.grid
    g.lineWidth = 1
    for (let t = 0; t <= 600; t += 100) {
      g.beginPath()
      g.moveTo(L, Y(t))
      g.lineTo(L + w, Y(t))
      g.stroke()
      text(g, String(t), L - 8, Y(t) + 4, C.axis, 11, 'right')
    }
    for (let s = 0; s <= 8; s += 2) text(g, String(s), X(s), T + h + 15, C.axis, 11, 'center')
    text(g, 's [kJ/(kg K)]', L + w / 2, T + h + 32, C.axis, 11, 'center')
    text(g, 'T [°C]', 6, 14, C.axis, 11)
    const line = (points: [number, number][], color: string, width: number, dash: number[] = []) => {
      g.strokeStyle = color
      g.lineWidth = width
      g.setLineDash(dash)
      g.beginPath()
      points.forEach(([s, t], i) => (i ? g.lineTo(X(s), Y(t)) : g.moveTo(X(s), Y(t))))
      g.stroke()
      g.setLineDash([])
    }
    const temps = [...lin(1, 370, 50), 373.9]
    line(
      [
        ...temps.map((t): [number, number] => [sf(t), t]),
        ...[...temps].reverse().map((t): [number, number] => [sg(t), t]),
      ],
      C.axis,
      1.5,
    )
    const point = (s: Water): [number, number] => [s.s, s.T]
    // High-pressure turbine, reheater, low-pressure turbine
    line([point(c.one), point(c.two)], C.red, 3)
    if (v.rh) {
      const Ts = Tsat(v.pm)
      const from = Math.max(c.two.T, Ts)
      const dry: [number, number][] = lin(from, Math.max(v.Tt, from), 20).map((t) => [
        superheat(v.pm, t).s,
        t,
      ])
      line([point(c.two), ...(c.two.x < 1 ? [[sg(Ts), Ts] as [number, number]] : []), ...dry], C.orange, 3)
    }
    line([point(c.r), point(c.four)], C.red, 3)
    line([point(c.four), ...desuperheating(v.pc, c.four.T), point(c.five)], C.blue, 3)
    line([point(c.five), point(c.six), point(c.seven), point(c.eight)], C.green, 3)
    line(heating(v.pb, c.eight.T, c.one.T), C.orange, 3)
    if (v.rg) line([point(c.two), point(c.seven)], C.cyan, 2, [5, 4])
    const names: [Water, string, number, number][] = [
      [c.one, '1', 8, -4],
      [c.two, '2', 8, 4],
      [c.four, '4', 8, 14],
      [c.five, '5', -14, 12],
      [c.seven, '7', -14, 0],
    ]
    if (v.rh) names.push([c.r, '3', 8, -4])
    names.forEach(([s, n, dx, dy]) => text(g, n, X(s.s) + dx, Y(s.T) + dy, C.text, 13))
    if (v.rg) {
      text(
        g,
        `bled y = ${c.y.toFixed(3)}`,
        X((c.two.s + c.seven.s) / 2),
        Y(c.seven.T) - 8,
        C.cyan,
        12,
        'center',
      )
      text(g, `1 − y = ${(1 - c.y).toFixed(3)} goes on`, L + 12, T + 14, C.text, 12)
    }
  }

  return (
    <Lab2D
      title="Reheat and regeneration on the T–s diagram"
      sub="one reheat and one open feed-water heater at the same pressure"
      draw={draw}
      readout={`\\eta=${fmt(c.eta * 100, 1)}\\%\\ (\\text{simple }${fmt(plain.eta * 100, 1)}\\%)\\quad w=${fmt(c.w, 0)}\\ \\text{kJ/kg}\\quad y=${fmt(c.y, 3)}\\quad x_4=${fmt(c.four.x, 2)}`}
      controls={
        <>
          <Btn on={v.rh} onClick={() => set('rh', !v.rh)}>
            Reheat {v.rh ? 'ON' : 'OFF'}
          </Btn>
          <Btn on={v.rg} onClick={() => set('rg', !v.rg)}>
            Feed heating {v.rg ? 'ON' : 'OFF'}
          </Btn>
          <Sl
            v={v}
            set={set}
            k="pm"
            label="p_m"
            name="intermediate pressure"
            def="Pressure of the reheater and of the bleed to the feed-water heater."
            min={0.2}
            max={6}
            step={0.1}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="pb"
            label="p_b"
            name="boiler pressure"
            def="Pressure in the boiler."
            min={8}
            max={16}
            step={0.5}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="Tt"
            label="T_t"
            name="steam temperature"
            def="Temperature after the boiler and after the reheater."
            min={400}
            max={600}
            step={10}
            unit=" °C"
          />
          <Sl
            v={v}
            set={set}
            k="pc"
            label="p_c"
            name="condenser pressure"
            def="Pressure in the condenser."
            min={0.005}
            max={0.1}
            step={0.005}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="eta"
            label="\eta_t"
            name="turbine isentropic efficiency"
            def="Applied to each of the two turbine stages."
            min={0.6}
            max={1}
            step={0.01}
            unit=""
          />
          <Note>
            The dashed line is the bled steam, which condenses in the heater and warms the rest of the feed
            water. The pumps are so small on this diagram that states 6 and 8 sit on top of 5 and 7.
          </Note>
        </>
      }
    />
  )
}
