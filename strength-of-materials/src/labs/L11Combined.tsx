import { Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C } from '@shared/draw'
import { Arrow, Box, Label, Pt, Seg } from '@shared/three/parts/basic'
import { fmt, useVals } from '@shared/vals'
import { roundBar } from '../lib/failure.ts'
import { drawMohr } from './mohrDraw.ts'

export default function L11Combined() {
  const [v, set] = useVals({ P: 30, F: 3, L: 0.4, a: 0.3, D: 50, sy: 300 })
  const N = v.P * 1000,
    M = v.F * v.L * 1e6, // N·mm
    T = v.F * v.a * 1e6
  const s = roundBar(N, M, T, v.D)
  const safety = (stress: number) => (stress > 1e-9 ? v.sy / stress : null)
  const nT = safety(s.tresca),
    nM = safety(s.mises)
  const half = v.L * 2.5,
    arm = v.a * 4,
    r = v.D / 250

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) =>
    drawMohr(g, W, H, [s.s1, 0, s.s2], [{ s: s.sx, t: -s.txy, color: C.orange, label: 'point A' }])

  return (
    <LabSplit
      title="Combined loading — a bracket"
      sub="one load along the bar and one at the end of the arm: tension, bending and torsion together"
      cam={{ dist: 8, az: -55, el: 24, target: [0, 0.4, 0] }}
      grid={false}
      draw={draw}
      readout={`\\sigma_x=${fmt(s.sx, 0)},\\ \\tau=${fmt(s.txy, 0)}\\ \\text{MPa}\\quad \\sigma_{1,2}=${fmt(s.s1, 0)},\\ ${fmt(s.s2, 0)}\\quad \\sigma_{vM}=${fmt(s.mises, 0)}\\quad n_{Tresca}=${nT === null ? '\\text{--}' : fmt(nT, 2)},\\ n_{vM}=${nM === null ? '\\text{--}' : fmt(nM, 2)}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="P"
            label="P"
            name="axial load"
            def="Pull along the axis of the bar."
            min={-100}
            max={150}
            step={5}
            unit=" kN"
          />
          <Sl
            v={v}
            set={set}
            k="F"
            label="F"
            name="transverse load"
            def="Downward load at the end of the arm."
            min={0}
            max={10}
            step={0.2}
            unit=" kN"
          />
          <Sl
            v={v}
            set={set}
            k="L"
            label="L"
            name="bar length"
            def="From the wall to the arm: the lever arm of the bending moment."
            min={0.2}
            max={1}
            step={0.05}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="a"
            label="a"
            name="arm length"
            def="The lever arm of the torque."
            min={0}
            max={0.6}
            step={0.05}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="D"
            label="D"
            name="bar diameter"
            def="Solid round bar."
            min={25}
            max={100}
            step={1}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="sy"
            label="\sigma_y"
            name="yield strength"
            def="Yield stress of the ductile material."
            min={150}
            max={600}
            step={10}
            unit=" MPa"
          />
          <Note>
            Point A, on top of the bar at the wall, carries the axial and bending stresses together with the
            torsion shear. The circles show its principal stresses; the third one is zero.
          </Note>
        </>
      }
    >
      <Box size={[0.25, 2, 2]} color="#5b8cff" position={[-half - 0.125, 0, 0]} />
      <Seg a={[-half, 0, 0]} b={[half, 0, 0]} r={r} color="#8fa3c7" />
      {v.a > 0 && <Seg a={[half, 0, 0]} b={[half, arm, 0]} r={r} color="#8fa3c7" />}
      <Pt p={[-half + 0.05, 0, r]} r={0.08} color="#ff5560" />
      <Label position={[-half + 0.1, 0, r + 0.3]}>A</Label>
      {v.F > 0 && (
        <group position={[half, arm, r + 0.9]}>
          <Arrow dir={[0, 0, -1]} len={0.9} color="#ffb347" th={0.035} head={0.2} />
          <Label position={[0, 0, 0.2]}>F = {v.F} kN</Label>
        </group>
      )}
      {v.P !== 0 && (
        <group position={[v.P > 0 ? half + r : half + r + 0.9, 0, 0]}>
          <Arrow dir={[Math.sign(v.P), 0, 0]} len={0.9} color="#3ddc84" th={0.035} head={0.2} />
          <Label position={[Math.sign(v.P) * 1.1, 0, 0]}>P = {v.P} kN</Label>
        </group>
      )}
      <Label position={[-half - 0.2, 0, -1.2]}>wall</Label>
    </LabSplit>
  )
}
