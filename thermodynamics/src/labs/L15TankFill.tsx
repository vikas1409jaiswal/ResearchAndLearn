import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

const cp = 1.005,
  cv = 0.718,
  g = cp / cv
export default function L15TankFill() {
  const [v, set] = useVals({ p1: 0.1, p2: 1, Tin: 300, T0: 300 })
  const pin = 1 // supply (MPa); tank filled until p2 (≤ supply)
  // Fixed volume, m = pV/(RT). Energy: m2 cv T2 = m1 cv T1 + (m2−m1) cp Tin  =>  T2 = p2 / (p1/T1 + cv (p2−p1)/(cp Tin))
  const T2 = (p1: number, p2: number) => p2 / (p1 / v.T0 + ((p2 - p1) * cv) / (cp * v.Tin))
  const T2f = T2(v.p1, v.p2),
    Tcool = v.T0,
    pCool = (v.p2 * Tcool) / T2f
  const mFrac = (p1: number, p2: number) => p2 / T2(p1, p2) / (p1 / v.T0)
  const ps = lin(Math.max(v.p1 + 0.02, 0.05), pin, 60)
  const draw = (gx: CanvasRenderingContext2D, W: number, H: number) => {
    gx.fillStyle = C.bg
    gx.fillRect(0, 0, W, H)
    const { X, Y } = plotBox(
      gx,
      { x: 60, y: 24, w: W * 0.58, h: H - 80 },
      [
        { x: ps, y: ps.map((p) => T2(v.p1, p)), color: C.red, label: 'T₂ right after filling' },
        { x: ps, y: ps.map(() => v.T0), color: C.axis, label: 'ambient T₀', dash: [4, 4] },
      ],
      {
        xlabel: 'final tank pressure p₂ [MPa]',
        ylabel: 'gas temperature [K]',
        xr: [Math.max(v.p1 + 0.02, 0.05), pin],
        yr: [v.T0 - 50, Math.max(v.T0 + 250, T2(v.p1, pin) + 20)],
      },
    )
    gx.fillStyle = C.orange
    gx.beginPath()
    gx.arc(X(v.p2), Y(T2f), 6, 0, 7)
    gx.fill()
    // tank cartoon: fill level ∝ mass ratio
    const tx = 60 + W * 0.58 + 50,
      tw = W - tx - 30,
      th = H - 160,
      ty = 50
    gx.strokeStyle = C.axis
    gx.lineWidth = 3
    gx.strokeRect(tx, ty, tw, th)
    const m1f = v.p1 / v.T0,
      m2f = v.p2 / T2f,
      mx = Math.max(m2f, m1f)
    gx.fillStyle = 'rgba(91,140,255,.35)'
    gx.fillRect(tx, ty + th * (1 - m2f / mx), tw, (th * m2f) / mx)
    gx.fillStyle = 'rgba(255,179,71,.6)'
    gx.fillRect(tx, ty + th * (1 - m1f / mx), tw, 3)
    text(gx, 'gas mass (final)', tx, ty - 8, C.text, 12)
    text(gx, `m₂/m₁ = ${mFrac(v.p1, v.p2).toFixed(1)}`, tx, ty + th + 20, C.text, 12)
    text(gx, `cooled to T₀: ${pCool.toFixed(2)} MPa`, tx, ty + th + 42, C.orange, 12)
  }
  return (
    <Lab2D
      title="Transient (uniform-state) filling of a rigid tank"
      sub="control-volume energy balance with a single inlet"
      draw={draw}
      readout={`m_2u_2=m_1u_1+(m_2-m_1)h_{in}\\Rightarrow T_2=${fmt(T2f, 1)}\\ \\text{K}\\quad (T_2=\\gamma T_{in}\\ \\text{if evacuated: }${fmt(g * v.Tin, 0)}\\ \\text{K})\\quad m_2/m_1=${fmt(mFrac(v.p1, v.p2), 2)}\\quad p_{cooled}=${fmt(pCool, 3)}\\ \\text{MPa}`}
      controls={
        <>
          <Slider
            label="p_1"
            name="initial tank pressure"
            def="Pressure in the tank before filling, at ambient temperature T₀."
            value={v.p1}
            min={0.001}
            max={0.5}
            step={0.005}
            unit=" MPa"
            onChange={(x) => set('p1', x)}
          />
          <Slider
            label="p_2"
            name="final tank pressure"
            def="Pressure at which the inlet valve is closed (supply is at 1 MPa)."
            value={v.p2}
            min={0.05}
            max={1}
            step={0.01}
            unit=" MPa"
            onChange={(x) => set('p2', Math.max(x, v.p1 + 0.01))}
          />
          <Slider
            label="T_{in}"
            name="supply temperature"
            def="Temperature of the supply line gas."
            value={v.Tin}
            min={250}
            max={400}
            step={5}
            unit=" K"
            onChange={(x) => set('Tin', x)}
          />
          <Slider
            label="T_0"
            name="initial temperature"
            def="Initial gas temperature in the tank."
            value={v.T0}
            min={250}
            max={350}
            step={5}
            unit=" K"
            onChange={(x) => set('T0', x)}
          />
          <Note>
            No mass leaves, so dm/dt = ṁ_in and d(mu)/dt = ṁ_in h_in. The flow work that pushes gas in becomes
            internal energy, so an adiabatic fill heats the gas above the supply temperature (up to γT_in for
            an initially empty tank). As the gas cools to ambient the pressure drops — a cylinder filled "to 1
            MPa" reads less once it cools.
          </Note>
        </>
      }
    />
  )
}
