import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, arrow, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

/** Per-unit non-salient synchronous generator: E_A = V + (Ra + jXs) I. Current angle φ > 0 lagging. */
const Vof = (E: number, I: number, phi: number, Ra: number, Xs: number) => {
  const d = I * (Xs * Math.cos(phi) - Ra * Math.sin(phi))
  return E * E < d * d ? NaN : -I * (Ra * Math.cos(phi) + Xs * Math.sin(phi)) + Math.sqrt(E * E - d * d)
}
export default function L09SyncGen() {
  const [v, set] = useVals({ Xs: 1.2, Ra: 0.03, I: 1, phi: 36.87 })
  const ph = (v.phi * Math.PI) / 180
  // E_A phasor with V = 1∠0, I = I∠−φ
  const Ir = [v.I * Math.cos(ph), -v.I * Math.sin(ph)]
  const jX = [-v.Xs * Ir[1], v.Xs * Ir[0]],
    RI = [v.Ra * Ir[0], v.Ra * Ir[1]]
  const E = [1 + RI[0] + jX[0], RI[1] + jX[1]],
    EA = Math.hypot(E[0], E[1]),
    delta = Math.atan2(E[1], E[0])
  const VR = (EA - 1) * 100
  const Is = lin(0, 1.5, 60)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const ox = 50,
      oy = H - 90,
      sc = Math.min((W * 0.4) / Math.max(EA, 1.4), (H - 140) / 1.4)
    const P = (p: number[]) => [ox + p[0] * sc, oy - p[1] * sc]
    const o = P([0, 0]),
      pV = P([1, 0]),
      pR = P([1 + RI[0], RI[1]]),
      pE = P(E),
      pI = P([Ir[0] * 0.8, Ir[1] * 0.8])
    arrow(g, o[0], o[1], pV[0], pV[1], C.green, 3, 9)
    arrow(g, pV[0], pV[1], pR[0], pR[1], C.orange, 2, 7)
    arrow(g, pR[0], pR[1], pE[0], pE[1], C.purple, 2, 7)
    arrow(g, o[0], o[1], pE[0], pE[1], C.red, 3, 9)
    arrow(g, o[0], o[1], pI[0], pI[1], C.cyan, 2, 8)
    text(g, 'V_φ', pV[0] - 10, pV[1] + 18, C.green, 13)
    text(g, 'E_A', pE[0] + 6, pE[1] - 4, C.red, 13)
    text(g, 'I', pI[0] + 6, pI[1] + 14, C.cyan, 13)
    text(g, 'jX_s I', (pR[0] + pE[0]) / 2 + 6, (pR[1] + pE[1]) / 2, C.purple, 12)
    text(g, `δ = ${((delta * 180) / Math.PI).toFixed(1)}°`, ox + 50, oy - 28, C.text, 12)
    plotBox(
      g,
      { x: W * 0.5, y: 24, w: W * 0.45, h: H - 80 },
      [
        { x: Is, y: Is.map((i) => Vof(EA, i, -0.6435, v.Ra, v.Xs)), color: C.green, label: '0.8 lead' },
        { x: Is, y: Is.map((i) => Vof(EA, i, 0, v.Ra, v.Xs)), color: C.blue, label: 'unity' },
        { x: Is, y: Is.map((i) => Vof(EA, i, 0.6435, v.Ra, v.Xs)), color: C.red, label: '0.8 lag' },
      ],
      {
        xlabel: 'load current (pu), E_A held at the value shown',
        ylabel: 'terminal V (pu)',
        xr: [0, 1.5],
        yr: [0, Math.max(1.2, Math.ceil(EA * 5) / 5)],
      },
    )
  }
  return (
    <Lab2D
      title="Synchronous generator: phasor diagram and voltage regulation"
      sub="E_A = V + (R_A + jX_S) I_A — terminal voltage depends on load power factor"
      draw={draw}
      readout={`E_A=${fmt(EA, 3)}\\ \\text{pu}\\quad \\delta=${fmt((delta * 180) / Math.PI, 1)}^\\circ\\quad VR=\\dfrac{E_A-V}{V}=${fmt(VR, 1)}\\%\\quad P=${fmt(v.I * Math.cos(ph), 2)}\\ \\text{pu},\\ Q=${fmt(v.I * Math.sin(ph), 2)}\\ \\text{pu}`}
      controls={
        <>
          <Slider
            label="X_s"
            name="synchronous reactance"
            def="Synchronous reactance in per unit."
            value={v.Xs}
            min={0.5}
            max={2}
            step={0.05}
            unit=" pu"
            onChange={(x) => set('Xs', x)}
          />
          <Slider
            label="R_A"
            name="armature resistance"
            def="Armature resistance in per unit."
            value={v.Ra}
            min={0}
            max={0.15}
            step={0.01}
            unit=" pu"
            onChange={(x) => set('Ra', x)}
          />
          <Slider
            label="I_A"
            name="load current"
            def="Load current in per unit (1 = rated)."
            value={v.I}
            min={0.1}
            max={1.5}
            step={0.05}
            unit=" pu"
            onChange={(x) => set('I', x)}
          />
          <Slider
            label="\varphi"
            name="power-factor angle"
            def="Load power-factor angle: positive = lagging, negative = leading."
            value={v.phi}
            min={-60}
            max={60}
            step={1}
            unit="°"
            onChange={(x) => set('phi', x)}
          />
          <Note>
            With V = 1 pu at the terminals, the generator’s internal voltage E_A (set by field current) must
            exceed V for lagging loads — the armature reaction demagnetises — but can be smaller than V for
            leading loads (negative regulation). On the right, E_A is held fixed and the load grows: the
            terminal voltage droops fastest for lagging power factor and may even rise for leading. Real
            generators correct this with the field current (AVR).
          </Note>
        </>
      }
    />
  )
}
