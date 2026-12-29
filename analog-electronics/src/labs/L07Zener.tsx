import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

/** Zener model: V = Vz0 + rz·Iz for Iz > 0 (Vz0 = Vz − rz·Izt, Izt = 5 mA). */
export default function L07Zener() {
  const [v, set] = useVals({ Vin: 15, Rs: 220, RL: 1000, Vz: 6.8, rz: 10 })
  const solve = (Vin: number, RL: number) => {
    const Vz0 = v.Vz - (v.rz * 5) / 1000,
      Voff = (Vin * RL) / (v.Rs + RL)
    if (Voff <= Vz0) return { Vo: Voff, Iz: 0, on: false }
    const Vo = (Vin / v.Rs + Vz0 / v.rz) / (1 / v.Rs + 1 / v.rz + 1 / RL)
    return { Vo, Iz: (Vo - Vz0) / v.rz, on: true }
  }
  const r = solve(v.Vin, v.RL),
    Is = (v.Vin - r.Vo) / v.Rs,
    IL = r.Vo / v.RL
  const Vins = lin(0, 30, 120),
    RLs = lin(50, 5000, 120)
  const lineReg = ((solve(v.Vin + 1, v.RL).Vo - solve(v.Vin - 1, v.RL).Vo) / 2) * 1000
  const loadReg = (solve(v.Vin, v.RL * 0.5).Vo - solve(v.Vin, v.RL * 2).Vo) / (v.RL * 1.5 > 0 ? 1 : 1)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const a = plotBox(
      g,
      { x: 60, y: 24, w: W * 0.43, h: H - 80 },
      [{ x: Vins, y: Vins.map((x) => solve(x, v.RL).Vo), color: C.blue, label: 'V_o vs V_in' }],
      { xlabel: 'input voltage [V]', ylabel: 'output [V]', xr: [0, 30], yr: [0, 12] },
    )
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(a.X(v.Vin), a.Y(r.Vo), 6, 0, 7)
    g.fill()
    const b = plotBox(
      g,
      { x: 60 + W * 0.43 + 70, y: 24, w: W - (60 + W * 0.43 + 70) - 30, h: H - 80 },
      [
        {
          x: RLs,
          y: RLs.map((x) => solve(v.Vin, x).Vo),
          color: C.green,
          label: 'V_o vs R_L (load regulation)',
        },
      ],
      { xlabel: 'load resistance [Ω]', xr: [50, 5000], yr: [0, 12] },
    )
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(b.X(v.RL), b.Y(r.Vo), 6, 0, 7)
    g.fill()
    if (!r.on) text(g, 'zener OFF: below breakdown', 80, 60, C.red, 12)
  }
  return (
    <Lab2D
      title="Zener shunt voltage regulator"
      sub="line and load regulation of a zener with series resistance"
      draw={draw}
      readout={`V_o=${fmt(r.Vo, 3)}\\ \\text{V}\\quad I_S=${fmt(Is * 1000, 1)}\\ \\text{mA}\\quad I_L=${fmt(IL * 1000, 1)}\\ \\text{mA}\\quad I_Z=${fmt(r.Iz * 1000, 1)}\\ \\text{mA}\\quad \\text{line reg}=${fmt(lineReg, 1)}\\ \\text{mV/V}\\quad \\Delta V_o(R_L\\ \\text{halved→doubled})=${fmt(loadReg * 1000, 0)}\\ \\text{mV}`}
      controls={
        <>
          <Slider
            label="V_{in}"
            name="unregulated input"
            def="Supply voltage ahead of the series resistor."
            value={v.Vin}
            min={0}
            max={30}
            step={0.5}
            unit=" V"
            onChange={(x) => set('Vin', x)}
          />
          <Slider
            label="R_S"
            name="series resistor"
            def="Resistor between the supply and the zener."
            value={v.Rs}
            min={50}
            max={1000}
            step={10}
            unit=" Ω"
            onChange={(x) => set('Rs', x)}
          />
          <Slider
            label="R_L"
            name="load resistance"
            def="Load connected across the zener."
            value={v.RL}
            min={50}
            max={5000}
            step={50}
            unit=" Ω"
            onChange={(x) => set('RL', x)}
          />
          <Slider
            label="V_Z"
            name="zener voltage"
            def="Breakdown voltage at the test current (5 mA)."
            value={v.Vz}
            min={3}
            max={12}
            step={0.1}
            unit=" V"
            onChange={(x) => set('Vz', x)}
          />
          <Slider
            label="r_z"
            name="zener resistance"
            def="Incremental resistance in breakdown."
            value={v.rz}
            min={1}
            max={50}
            step={1}
            unit=" Ω"
            onChange={(x) => set('rz', x)}
          />
          <Note>
            In breakdown the zener holds V_o ≈ V_Z + r_zI_Z, so changes in V_in or I_L divert into I_Z: line
            regulation ≈ r_z/(R_S + r_z), load regulation ≈ −(R_S ∥ r_z). Design rule: choose R_S so the zener
            keeps at least a few mA (I_Zmin) at the lowest V_in and highest load; if the load is too heavy or
            V_in too low the zener turns off and the output follows the divider R_L/(R_S+R_L) — regulation
            lost.
          </Note>
        </>
      }
    />
  )
}
