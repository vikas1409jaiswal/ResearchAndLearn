import { useMemo, useState } from 'react'
import * as THREE from 'three'
import { Choice, Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { Arrow, Box, Label, Path, Pt } from '@shared/three/parts/basic'
import type { Vec3 } from '@shared/three/math/vec'
import { useDispose } from '@shared/three/useDispose'
import { fmt, lin, useVals } from '@shared/vals'
import { channel } from '../lib/members.ts'
import { makeSection } from '../lib/section.ts'

const K = 1 / 90 // scene units per mm
const LENGTH = 3.6

type Kind = 'channel' | 'ibeam' | 'rect'

export default function L10BeamShear() {
  const [kind, setKind] = useState<Kind>('channel')
  const [v, set] = useVals({ b: 90, h: 160, tf: 12, tw: 8, V: 20, z: 0 })
  // Channel: z is measured from the web's centreline towards the flanges. The others are centred on z = 0.
  const c = channel(v.b - v.tw / 2, v.h - v.tf, v.tf, v.tw)
  const e = kind === 'channel' ? c.e : 0
  const arm = v.z + e // distance of the load from the shear centre
  const T = v.V * arm // N·m
  const S = makeSection(kind === 'rect' ? 'rect' : 'ibeam', v.b, v.h, v.tf, v.tw)
  const V = v.V * 1000
  const tau = (y: number) => (S.w(y) > 0 ? (V * S.Q(y)) / (S.I * S.w(y)) : 0)
  // Twist of the free end of an open thin section, J = Σ b t³/3 (only roughly right for a stocky rectangle)
  const J =
    kind === 'rect'
      ? (Math.max(v.b, v.h) * Math.min(v.b, v.h) ** 3) / 3
      : (2 * v.b * v.tf ** 3 + (v.h - v.tf) * v.tw ** 3) / 3
  const twist = (T * 1000 * 1000) / (80e3 * J) // radians over 1 m
  const shown = Math.max(-0.5, Math.min(0.5, twist * 2))

  const geometry = useMemo(() => {
    const w = v.b * K,
      h = v.h * K,
      tf = v.tf * K,
      tw = v.tw * K
    const shape = new THREE.Shape()
    const pts: [number, number][] =
      kind === 'rect'
        ? [
            [-w / 2, -h / 2],
            [w / 2, -h / 2],
            [w / 2, h / 2],
            [-w / 2, h / 2],
          ]
        : kind === 'ibeam'
          ? [
              [-w / 2, -h / 2],
              [w / 2, -h / 2],
              [w / 2, -h / 2 + tf],
              [tw / 2, -h / 2 + tf],
              [tw / 2, h / 2 - tf],
              [w / 2, h / 2 - tf],
              [w / 2, h / 2],
              [-w / 2, h / 2],
              [-w / 2, h / 2 - tf],
              [-tw / 2, h / 2 - tf],
              [-tw / 2, -h / 2 + tf],
              [-w / 2, -h / 2 + tf],
            ]
          : [
              [-tw / 2, -h / 2],
              [w - tw / 2, -h / 2],
              [w - tw / 2, -h / 2 + tf],
              [tw / 2, -h / 2 + tf],
              [tw / 2, h / 2 - tf],
              [w - tw / 2, h / 2 - tf],
              [w - tw / 2, h / 2],
              [-tw / 2, h / 2],
            ]
    pts.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)))
    const g = new THREE.ExtrudeGeometry(shape, { depth: LENGTH, bevelEnabled: false, steps: 30 })
    // Shape x is the section's z (scene y), shape y is up (scene z), depth runs along the beam (scene x)
    const p = g.getAttribute('position')
    for (let i = 0; i < p.count; i++) {
      const across = p.getX(i),
        up = p.getY(i),
        along = p.getZ(i)
      const a = (-shown * along) / LENGTH
      const dy = across + e * K
      p.setXYZ(
        i,
        along - LENGTH / 2,
        -e * K + dy * Math.cos(a) - up * Math.sin(a),
        dy * Math.sin(a) + up * Math.cos(a),
      )
    }
    g.computeVertexNormals()
    return g
  }, [kind, v.b, v.h, v.tf, v.tw, e, shown])
  useDispose(geometry)

  const load: Vec3 = [LENGTH / 2 + 0.05, v.z * K, (v.h / 2) * K + 0.9]

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const ys = lin(-v.h / 2 + 0.05, v.h / 2 - 0.05, 120),
      ts = ys.map(tau)
    plotBox(
      g,
      { x: 58, y: 24, w: W - 80, h: H - 80 },
      [{ x: ts, y: ys, color: C.green, label: 'τ = V Q / (I t)' }],
      {
        xlabel: 'shear stress (MPa)',
        ylabel: 'height y (mm)',
        xr: [0, Math.max(...ts) * 1.2],
        yr: [-v.h / 2, v.h / 2],
      },
    )
  }
  return (
    <LabSplit
      title="Shear in a beam — and the shear centre"
      sub="move the load sideways until the free end stops twisting"
      cam={{ dist: 8, az: -20, el: 18, target: [0, 0, 0] }}
      grid={false}
      draw={draw}
      overlay={<div className="legend">twist exaggerated</div>}
      readout={`\\tau_{max}=${fmt(tau(0), 1)}\\ \\text{MPa}\\quad e=${fmt(e, 1)}\\ \\text{mm}\\quad T=${fmt(Math.abs(T) < 1e-6 ? 0 : T, 1)}\\ \\text{N·m}\\quad \\text{${Math.abs(arm) < 1.5 ? 'bending without twist' : 'bending and twisting'}}`}
      controls={
        <>
          <Choice
            label="Cross-section"
            value={kind}
            options={[
              ['channel', 'Channel'],
              ['ibeam', 'I-beam'],
              ['rect', 'Rectangle'],
            ]}
            onChange={setKind}
          />
          <Sl
            v={v}
            set={set}
            k="z"
            label="z_P"
            name="load position"
            def="Sideways position of the load line: from the web centreline for the channel, from the centre otherwise. Positive towards the channel's flanges."
            min={-60}
            max={60}
            step={1}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="V"
            label="V"
            name="shear force"
            def="Downward load at the free end."
            min={0}
            max={60}
            step={2}
            unit=" kN"
          />
          <Sl
            v={v}
            set={set}
            k="b"
            label="b"
            name="width"
            def="Overall flange width, or width of the rectangle."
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
            def="Overall depth."
            min={80}
            max={220}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="tf"
            label="t_f"
            name="flange thickness"
            def="Channel and I-beam."
            min={5}
            max={20}
            step={1}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="tw"
            label="t_w"
            name="web thickness"
            def="Channel and I-beam."
            min={4}
            max={20}
            step={1}
            unit=" mm"
          />
          <Note>
            Cantilever, steel, fixed at the far end of the picture. A channel loaded through its web twists,
            because the flange shear forces form a couple. The yellow dot is the shear centre.
          </Note>
        </>
      }
    >
      <mesh geometry={geometry}>
        <meshLambertMaterial color="#8fa3c7" side={THREE.DoubleSide} />
      </mesh>
      <Box size={[0.2, 3, 3]} color="#5b8cff" position={[-LENGTH / 2 - 0.1, 0, 0]} />
      <Pt p={[LENGTH / 2 + 0.05, -e * K, 0]} r={0.08} color="#f0b429" />
      <Label position={[LENGTH / 2 + 0.1, -e * K, -0.3]}>shear centre</Label>
      <group position={load}>
        <Arrow dir={[0, 0, -1]} len={0.9} color="#ffb347" th={0.035} head={0.2} />
      </group>
      <Path
        points={[
          [load[0], load[1], load[2] - 0.9],
          [load[0], load[1], -(v.h / 2) * K - 0.3],
        ]}
        color="#ffb347"
        dashed
      />
      <Label position={[load[0], load[1], load[2] + 0.2]}>V</Label>
      <Label position={[-LENGTH / 2, 0, -1.8]}>fixed end</Label>
    </LabSplit>
  )
}
