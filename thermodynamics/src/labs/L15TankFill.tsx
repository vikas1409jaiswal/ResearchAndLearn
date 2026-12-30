import { Btn, Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { useClock } from '@shared/three/useClock'
import { fmt, lin, useVals } from '@shared/vals'
import { filledT, fillingT, tankMass } from '../lib/devices.ts'

export default function L15TankFill() {
  const [v, set] = useVals({ p1: 0.1, p2: 0.8, Tin: 300, T0: 300, V: 0.5, m: 0.5 })
  // The valve closes at p2; the supply line must be above it
  const p2 = Math.max(v.p2, v.p1 + 0.01)
  const T2 = filledT(v.p1, p2, v.T0, v.Tin)
  const m1 = tankMass(v.p1, v.V, v.T0),
    m2 = tankMass(p2, v.V, T2),
    time = (m2 - m1) / v.m
  const clock = useClock(8)
  // The fill is played in six seconds whatever its real length
  const f = Math.min(1, clock.t / 6)
  const at = (share: number) => {
    const m = m1 + (m2 - m1) * share
    const T = fillingT(m, m1, v.T0, v.Tin)
    return { m, T, p: (m * 0.287 * T) / (1000 * v.V) }
  }
  const now = at(f)

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const shares = lin(0, 1, 60)
    const ts = shares.map((s) => s * time)
    const lw = W * 0.64,
      h = (H - 110) / 2
    const temps = shares.map((s) => at(s).T)
    const top = plotBox(
      g,
      { x: 56, y: 24, w: lw - 70, h },
      [{ x: ts, y: shares.map((s) => at(s).p), color: C.blue, label: 'p [MPa]' }],
      { xr: [0, Math.max(time, 0.1)], yr: [0, 1.05] },
    )
    const bottom = plotBox(
      g,
      { x: 56, y: h + 64, w: lw - 70, h },
      [{ x: ts, y: temps, color: C.red, label: 'T [K]' }],
      {
        xr: [0, Math.max(time, 0.1)],
        yr: [Math.min(v.T0, v.Tin) - 20, Math.max(...temps) + 30],
        xlabel: 'time [s]',
      },
    )
    for (const [box, value] of [
      [top, now.p],
      [bottom, now.T],
    ] as const) {
      g.fillStyle = C.orange
      g.beginPath()
      g.arc(box.X(f * time), box.Y(value), 6, 0, 7)
      g.fill()
    }
    // The tank, its gas as dots: more dots for more mass
    const tx = lw + 20,
      tw = Math.max(W - tx - 20, 40),
      th = H - 130,
      ty = 46
    g.strokeStyle = C.text
    g.lineWidth = 3
    g.strokeRect(tx, ty, tw, th)
    g.fillStyle = C.blue
    const dots = Math.round((now.m / m2) * 160)
    for (let i = 0; i < dots; i++) {
      // A fixed scatter, the same for every frame
      const scatter = (k: number) => Math.abs(Math.sin(k) * 43758.5453) % 1
      g.beginPath()
      g.arc(
        tx + 6 + scatter(i * 12.9898 + 1) * (tw - 12),
        ty + 6 + scatter(i * 78.233 + 2) * (th - 12),
        2.5,
        0,
        7,
      )
      g.fill()
    }
    text(g, `${fmt(now.m, 2)} kg`, tx + tw / 2, ty + th + 20, C.text, 12, 'center')
    text(g, `${fmt(now.T, 0)} K`, tx + tw / 2, ty + th + 38, C.red, 12, 'center')
  }

  return (
    <Lab2D
      title="Filling a rigid tank"
      sub="constant mass flow from a line at constant temperature; no heat lost"
      draw={draw}
      readout={`T_2=${fmt(T2, 1)}\\ \\text{K}\\quad t=${fmt(time, 1)}\\ \\text{s}\\quad p_{cooled}=${fmt((p2 * v.T0) / T2, 3)}\\ \\text{MPa}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="p1"
            label="p_1"
            name="initial pressure"
            def="Pressure in the tank before the valve opens."
            min={0.001}
            max={0.5}
            step={0.001}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="p2"
            label="p_2"
            name="final pressure"
            def="The valve closes at this pressure (at least 0.01 MPa above the initial pressure)."
            min={0.05}
            max={1}
            step={0.01}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="Tin"
            label="T_{in}"
            name="line temperature"
            def="Temperature of the gas in the supply line."
            min={250}
            max={400}
            step={5}
            unit=" K"
          />
          <Sl
            v={v}
            set={set}
            k="T0"
            label="T_1"
            name="initial temperature"
            def="Temperature of the gas in the tank before filling, equal to the surroundings."
            min={250}
            max={350}
            step={5}
            unit=" K"
          />
          <Sl
            v={v}
            set={set}
            k="V"
            label="V"
            name="tank volume"
            def="Volume of the rigid tank."
            min={0.1}
            max={2}
            step={0.1}
            unit=" m³"
          />
          <Sl
            v={v}
            set={set}
            k="m"
            label="\dot m"
            name="filling rate"
            def="Mass flow rate through the valve, taken as constant."
            min={0.1}
            max={2}
            step={0.1}
            unit=" kg/s"
          />
          <Btn on={clock.playing} onClick={clock.toggle}>
            {clock.playing ? 'Pause' : 'Play'}
          </Btn>
          <Note>
            The flow work done by the line on the entering gas becomes internal energy, so the tank ends
            hotter than the line. When it later cools to T₁ the pressure falls.
          </Note>
        </>
      }
    />
  )
}
