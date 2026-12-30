import { Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C } from '@shared/draw'
import { Axes, Box } from '@shared/three/parts/basic'
import { scale, type Vec3 } from '@shared/three/math/vec'
import { fmt, useVals } from '@shared/vals'
import { transformPlane } from '../lib/stress.ts'
import { FaceArrow } from './FaceArrow.tsx'
import { drawMohr } from './mohrDraw.ts'

const tidy = (x: number) => (Math.abs(x) < 1e-6 ? 0 : x)

export default function L01Mohr() {
  const [v, set] = useVals({ sx: 80, sy: -20, txy: 40, sz: 0, th: 25 })
  const a = (v.th * Math.PI) / 180
  const here = transformPlane(v.sx, v.sy, v.txy, a)
  const across = transformPlane(v.sx, v.sy, v.txy, a + Math.PI / 2)
  const principal = [here.s1, here.s2, v.sz].sort((p, q) => q - p) as [number, number, number]
  const maxShear = (principal[0] - principal[2]) / 2
  const big = Math.max(...principal.map(Math.abs), 1)
  const len = (s: number) => (1.1 * Math.abs(s)) / big
  const n: Vec3 = [Math.cos(a), Math.sin(a), 0]
  const m: Vec3 = [-Math.sin(a), Math.cos(a), 0]

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) =>
    drawMohr(g, W, H, principal, [
      { s: here.sn, t: -here.tn, color: C.green, label: 'x′' },
      { s: across.sn, t: -across.tn, color: C.orange, label: 'y′' },
    ])

  return (
    <LabSplit
      title="Mohr's circles — rotate the element"
      sub="the point x′ turns through 2θ while the element turns through θ"
      cam={{ dist: 6.5, az: -90, el: 60, target: [0, 0, 0] }}
      grid={false}
      draw={draw}
      readout={`\\sigma_{x'}=${fmt(tidy(here.sn), 1)},\\ \\tau_{x'y'}=${fmt(tidy(here.tn), 1)}\\quad \\sigma_{1,2,3}=${principal.map((s) => fmt(tidy(s), 0)).join(',\\ ')}\\quad \\tau_{abs\\,max}=${fmt(tidy(maxShear), 1)}\\ \\text{MPa}\\quad \\theta_p=${fmt(tidy((here.thetaP * 180) / Math.PI), 1)}^\\circ`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="th"
            label="\theta"
            name="rotation of the element"
            def="Anticlockwise angle from the x axis to the normal x′ of the face."
            min={0}
            max={180}
            step={1}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="sx"
            label="\sigma_x"
            name="normal stress x"
            def="Normal stress on the x-face."
            min={-100}
            max={100}
            step={5}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="sy"
            label="\sigma_y"
            name="normal stress y"
            def="Normal stress on the y-face."
            min={-100}
            max={100}
            step={5}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="txy"
            label="\tau_{xy}"
            name="shear stress"
            def="Shear stress on the x-face towards +y."
            min={-80}
            max={80}
            step={5}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="sz"
            label="\sigma_z"
            name="third principal stress"
            def="Normal stress on the z-face, which carries no shear here."
            min={-100}
            max={100}
            step={5}
            unit=" MPa"
          />
          <Note>
            On the circle τ is plotted with the sign that makes it turn the same way as the element: a shear
            that turns the element clockwise is plotted upwards. The point y′ is opposite x′.
          </Note>
        </>
      }
    >
      <group rotation={[0, 0, a]}>
        <Box size={[1.6, 1.6, 0.5]} color="#5b8cff" opacity={0.35} />
      </group>
      {[1, -1].map((s) => (
        <group key={s}>
          <FaceArrow
            at={scale(n, 0.8 * s)}
            along={scale(n, s)}
            value={here.sn}
            len={len(here.sn)}
            color="#3ddc84"
            normal
            label={s > 0 ? 'σx′' : undefined}
          />
          <FaceArrow
            at={scale(n, 0.88 * s)}
            along={scale(m, s)}
            value={here.tn}
            len={len(here.tn)}
            color="#ff5560"
            label={s > 0 ? 'τ' : undefined}
          />
          <FaceArrow
            at={scale(m, 0.8 * s)}
            along={scale(m, s)}
            value={across.sn}
            len={len(across.sn)}
            color="#ffb347"
            normal
            label={s > 0 ? 'σy′' : undefined}
          />
          <FaceArrow
            at={scale(m, 0.88 * s)}
            along={scale(n, s)}
            value={here.tn}
            len={len(here.tn)}
            color="#ff5560"
          />
        </group>
      ))}
      <group position={[-1.9, -1.9, 0]}>
        <Axes len={0.6} />
      </group>
    </LabSplit>
  )
}
