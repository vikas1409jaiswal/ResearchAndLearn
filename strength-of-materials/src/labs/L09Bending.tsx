import { useState } from 'react'
import { Choice, Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { Arrow, Box, Label, Path } from '@shared/three/parts/basic'
import type { Vec3 } from '@shared/three/math/vec'
import { fmt, lin, useVals } from '@shared/vals'
import { skewBending } from '../lib/members.ts'

const tidy = (x: number) => (Math.abs(x) < 1e-6 ? 0 : x)

export default function L09Bending() {
  const [type, setType] = useState<'rect' | 'ibeam'>('rect')
  const [v, set] = useVals({ b: 80, h: 160, tf: 14, tw: 10, M: 20, a: 0 })
  const tf = Math.min(v.tf, v.h / 2 - 1),
    tw = Math.min(v.tw, v.b)
  const Iz =
    type === 'rect' ? (v.b * v.h ** 3) / 12 : (v.b * v.h ** 3 - (v.b - tw) * (v.h - 2 * tf) ** 3) / 12
  const Iy = type === 'rect' ? (v.h * v.b ** 3) / 12 : (2 * tf * v.b ** 3 + (v.h - 2 * tf) * tw ** 3) / 12
  const bend = skewBending(v.M * 1e6, (v.a * Math.PI) / 180, Iz, Iy)
  const width = (y: number) => (type === 'rect' || Math.abs(y) > v.h / 2 - tf ? v.b : tw)
  // Stress is linear over the section, so the largest is at a corner of a flange
  const most = Math.max(
    ...[-1, 1].flatMap((i) => [-1, 1].map((j) => Math.abs(bend.stress((i * v.h) / 2, (j * v.b) / 2)))),
  )
  const k = 2.6 / Math.max(v.h, v.b) // scene units per mm
  const points = lin(-v.h / 2 + 0.01, v.h / 2 - 0.01, 10).flatMap((y) =>
    lin(-width(y) / 2, width(y) / 2, 4).map((z) => [y, z] as const),
  )
  /** Ends of the neutral axis inside the section's bounding box */
  const t = Math.tan(bend.neutral)
  const zEnd = Math.abs(t) * (v.b / 2) <= v.h / 2 ? v.b / 2 : v.h / 2 / Math.abs(t)
  const yEnd = Math.abs(Math.cos(bend.neutral)) < 1e-9 ? v.h / 2 : zEnd * t
  const na: [number, number][] =
    Math.abs(Math.cos(bend.neutral)) < 1e-9
      ? [
          [-yEnd, 0],
          [yEnd, 0],
        ]
      : [
          [-yEnd, -zEnd],
          [yEnd, zEnd],
        ]
  // Scene: x along the beam, y across (section z), z up (section y)
  const P = (y: number, z: number, x = 0): Vec3 => [x, z * k, y * k]

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const sc = Math.min((W - 80) / v.b, (H - 100) / v.h)
    const X = (z: number) => W / 2 + z * sc,
      Y = (y: number) => H / 2 - y * sc
    const n = 40
    for (let i = 0; i < n; i++) {
      const y = -v.h / 2 + ((i + 0.5) * v.h) / n,
        w = width(y)
      for (let j = 0; j < n; j++) {
        const z = -w / 2 + ((j + 0.5) * w) / n,
          s = most > 0 ? bend.stress(y, z) / most : 0
        g.fillStyle = s >= 0 ? `rgba(255,85,96,${0.15 + 0.8 * s})` : `rgba(91,140,255,${0.15 - 0.8 * s})`
        g.fillRect(X(z - w / n / 2), Y(y + v.h / n / 2), (w / n) * sc + 0.6, (v.h / n) * sc + 0.6)
      }
    }
    if (v.M > 0) {
      g.strokeStyle = C.yellow
      g.lineWidth = 2.5
      g.beginPath()
      g.moveTo(X(na[0][1]), Y(na[0][0]))
      g.lineTo(X(na[1][1]), Y(na[1][0]))
      g.stroke()
    }
    text(g, 'red tension, blue compression, yellow neutral axis', W / 2, 20, C.text, 12, 'center')
    text(g, 'z →', X(v.b / 2) + 6, Y(0), C.axis, 12)
    text(g, 'y ↑', X(0), Y(v.h / 2) - 8, C.axis, 12, 'center')
  }
  return (
    <LabSplit
      title="Bending stress — the stress block and the neutral axis"
      sub="turn the moment away from the z axis and the neutral axis does not follow it"
      cam={{ dist: 7.5, az: -35, el: 18, target: [0, 0, 0] }}
      grid={false}
      draw={draw}
      readout={`\\sigma_{max}=${fmt(most, 1)}\\ \\text{MPa}\\quad I_z=${fmt(Iz / 1e6, 2)},\\ I_y=${fmt(Iy / 1e6, 2)}\\ (\\times10^6\\,\\text{mm}^4)\\quad \\beta=${fmt(tidy((bend.neutral * 180) / Math.PI), 1)}^\\circ`}
      controls={
        <>
          <Choice
            label="Cross-section"
            value={type}
            options={[
              ['rect', 'Rectangle'],
              ['ibeam', 'I-beam'],
            ]}
            onChange={setType}
          />
          <Sl
            v={v}
            set={set}
            k="M"
            label="M"
            name="bending moment"
            def="Size of the moment at the cut."
            min={0}
            max={60}
            step={1}
            unit=" kN·m"
          />
          <Sl
            v={v}
            set={set}
            k="a"
            label="\theta"
            name="direction of the moment"
            def="Angle of the moment vector from the z axis towards y."
            min={-90}
            max={90}
            step={5}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="b"
            label="b"
            name="width"
            def="Width of the section, or of each flange."
            min={40}
            max={150}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="h"
            label="h"
            name="depth"
            def="Overall depth of the section."
            min={60}
            max={250}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="tf"
            label="t_f"
            name="flange thickness"
            def="I-beam only."
            min={5}
            max={28}
            step={1}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="tw"
            label="t_w"
            name="web thickness"
            def="I-beam only."
            min={4}
            max={25}
            step={1}
            unit=" mm"
          />
          <Note>
            The arrows on the cut face are the stress: out of the face in tension, into it in compression.
            Their tips lie in one plane, which crosses the face along the neutral axis.
          </Note>
        </>
      }
    >
      <Box
        size={[2.2, v.b * k, type === 'rect' ? v.h * k : tf * k]}
        color="#8fa3c7"
        opacity={0.25}
        position={[-1.1, 0, type === 'rect' ? 0 : ((v.h - tf) / 2) * k]}
      />
      {type === 'ibeam' && (
        <>
          <Box
            size={[2.2, v.b * k, tf * k]}
            color="#8fa3c7"
            opacity={0.25}
            position={[-1.1, 0, -((v.h - tf) / 2) * k]}
          />
          <Box
            size={[2.2, tw * k, (v.h - 2 * tf) * k]}
            color="#8fa3c7"
            opacity={0.25}
            position={[-1.1, 0, 0]}
          />
        </>
      )}
      {points.map(([y, z], i) => {
        const s = most > 0 ? bend.stress(y, z) : 0
        const len = (1.2 * Math.abs(s)) / (most || 1)
        return (
          <group key={i} position={P(y, z, s < 0 ? len : 0)}>
            <Arrow
              dir={[s < 0 ? -1 : 1, 0, 0]}
              len={len}
              color={s < 0 ? '#5b8cff' : '#ff5560'}
              th={0.012}
              head={Math.min(0.1, len / 2)}
            />
          </group>
        )
      })}
      {v.M > 0 && <Path points={na.map(([y, z]) => P(y, z, 0.01))} color="#f0b429" width={4} />}
      <Label position={P(v.h / 2, 0, 0.3)}>cut face</Label>
      <Label position={P(na[1][0], na[1][1], 0.1)}>neutral axis</Label>
    </LabSplit>
  )
}
