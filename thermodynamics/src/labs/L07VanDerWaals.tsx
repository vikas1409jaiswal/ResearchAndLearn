import { Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { Path, Pt } from '@shared/three/parts/basic'
import { Surface } from '@shared/three/parts/Surface'
import type { Vec3 } from '@shared/three/math/vec'
import { fmt, lin, useVals } from '@shared/vals'
import { AxisFrame } from '@shared/three/parts/AxisFrame'
import { compressibility, maxwell, pVdw, pressure } from '../lib/vdw.ts'

// The box of the picture: v_r from 0.5 to 4, T_r from 0.85 to 1.2, p_r up to 2
const X = (v: number) => ((v - 0.5) / 3.5) * 4 - 2
const Y = (T: number) => ((T - 0.85) / 0.35) * 3 - 1.5
const Z = (p: number) => Math.min(p, 2) * 1.2
const vOf = (x: number) => 0.5 + ((x + 2) / 4) * 3.5
const tOf = (y: number) => 0.85 + ((y + 1.5) / 3) * 0.35
const sheet = (x: number, y: number) => Z(pressure(vOf(x), tOf(y)))

export default function L07VanDerWaals() {
  const [v, set] = useVals({ T: 0.9, vr: 1.5 })
  const sat = maxwell(v.T)
  const p = pressure(v.vr, v.T)
  const Zc = compressibility(v.vr, v.T)
  const inside = sat !== null && v.vr > sat.vf && v.vr < sat.vg
  const isotherm: Vec3[] = lin(0.5, 4, 120).map((q) => [X(q), Y(v.T), Z(pressure(q, v.T)) + 0.02])
  const temps = [...lin(0.85, 0.99, 14), 0.999, 1]
  const side = (k: 'vf' | 'vg'): Vec3[] =>
    temps.flatMap((t) => {
      const s = maxwell(t)
      const at = s ?? { p: 1, vf: 1, vg: 1 }
      return at[k] >= 0.5 && at[k] <= 4 ? [[X(at[k]), Y(t), Z(at.p) + 0.02] as Vec3] : []
    })
  const dome = [...side('vf'), ...side('vg').reverse()]

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const vs = lin(0.45, 5, 260)
    const box = plotBox(
      g,
      { x: 50, y: 24, w: W - 70, h: H - 74 },
      [{ x: vs, y: vs.map((q) => pVdw(q, v.T)), color: C.blue, label: `Tᵣ = ${v.T.toFixed(2)}` }],
      { xr: [0.4, 5], yr: [0, 1.8], xlabel: 'vᵣ', ylabel: 'pᵣ' },
    )
    if (sat) {
      g.strokeStyle = C.green
      g.lineWidth = 3
      g.beginPath()
      g.moveTo(box.X(sat.vf), box.Y(sat.p))
      g.lineTo(box.X(sat.vg), box.Y(sat.p))
      g.stroke()
      text(g, 'equal areas', box.X(sat.vg) - 40, box.Y(sat.p) - 8, C.green, 11)
    }
    g.fillStyle = '#ffffff'
    g.beginPath()
    g.arc(box.X(v.vr), box.Y(Math.min(p, 1.8)), 5, 0, 7)
    g.fill()
    text(
      g,
      inside ? `two phases, x = ${((v.vr - sat.vf) / (sat.vg - sat.vf)).toFixed(2)}` : 'one phase',
      box.X(2.2),
      box.Y(1.6),
      inside ? C.orange : C.text,
      12,
    )
  }

  return (
    <LabSplit
      title="Van der Waals p–v–T surface"
      sub="reduced variables; inside the dome the surface is ruled by flat Maxwell lines"
      cam={{ dist: 8, az: -55, el: 24, target: [0, 0, 1] }}
      grid={false}
      draw={draw}
      readout={`p_r=${fmt(p, 3)}\\quad Z=\\dfrac{3\\,p_rv_r}{8T_r}=${fmt(Zc, 3)}\\qquad ${sat ? `p_{sat}=${fmt(sat.p, 3)},\\ v_f=${fmt(sat.vf, 2)},\\ v_g=${fmt(sat.vg, 2)}` : '\\text{at or above the critical temperature: one phase}'}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="T"
            label="T_r"
            name="reduced temperature"
            def="T/Tc. Below 1 there is a flat two-phase line; at 1 an inflection; above 1 no phase change."
            min={0.85}
            max={1.2}
            step={0.01}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="vr"
            label="v_r"
            name="reduced volume"
            def="v/vc, the specific volume of the state."
            min={0.55}
            max={4}
            step={0.01}
            unit=""
          />
          <Note>
            Colour shows height (pressure). The red curve is the isotherm, the white curve the saturation
            dome. The blue curve on the right is the bare equation, whose loop the green Maxwell line
            replaces. Pressures above 2 are cut off.
          </Note>
        </>
      }
    >
      <Surface f={sheet} x={[-2, 2]} y={[-1.5, 1.5]} n={60} />
      <Path points={dome} color="#ffffff" width={2} />
      <Path points={isotherm} color="#ff5560" width={3} />
      <Pt p={[X(v.vr), Y(v.T), Z(p) + 0.04]} r={0.08} color="#ffffff" />
      <AxisFrame from={[-2, -1.5, 0]} to={[2.2, 1.7, 2.5]} names={['vᵣ', 'Tᵣ', 'pᵣ']} />
    </LabSplit>
  )
}
