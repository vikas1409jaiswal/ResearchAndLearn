import { useState } from 'react'
import { Btn, Choice, Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { Box, Label, Path, arcPoints } from '@shared/three/parts/basic'
import { GridSurface } from '@shared/three/parts/GridSurface'
import type { Vec3 } from '@shared/three/math/vec'
import { useClock } from '@shared/three/useClock'
import { fmt, lin, useVals } from '@shared/vals'
import { spinning, surfaceSlope } from '../lib/statics.ts'
import { Vector } from './Vector.tsx'

type Mode = 'spin' | 'push'
const S = 5 // picture units for one metre

export default function L24RigidBody() {
  const [mode, setMode] = useState<Mode>('spin')
  const [v, set] = useVals({ w: 7, R: 0.25, h: 0.25, ax: 3, az: 0 })
  const clock = useClock(3600)
  const p = spinning(v.w, v.R, v.h)
  const slope = surfaceSlope(v.ax, v.az)
  // With the floor bare the paraboloid is cut off at z = 0
  const z = (r: number) => Math.max(0, p.height(r))
  const turn = mode === 'spin' ? clock.t * v.w : 0
  const half = 0.45 // half length of the tank in metres
  const bowl: Vec3[][] = lin(0, v.R, 14).map((r) =>
    lin(0, 2 * Math.PI, 36).map((a): Vec3 => [r * Math.cos(a) * S, r * Math.sin(a) * S, z(r) * S]),
  )
  const tilted: Vec3[][] = lin(-half, half, 12).map((x) =>
    [-0.15, 0.15].map((y): Vec3 => [x * S, y * S, Math.max(0, v.h - slope * x) * S]),
  )

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const a = mode === 'spin' ? v.R : half
    const x = lin(-a, a, 60)
    const y = x.map((s) => (mode === 'spin' ? z(Math.abs(s)) : Math.max(0, v.h - slope * s)))
    plotBox(
      g,
      { x: 52, y: 30, w: W - 72, h: H - 80 },
      [
        { x, y, color: C.blue, label: 'surface' },
        { x: [-a, a], y: [v.h, v.h], color: C.axis, label: 'at rest', dash: [4, 4] },
      ],
      {
        xr: [-a, a],
        yr: [0, Math.max(...y, v.h) * 1.2],
        xlabel: mode === 'spin' ? 'radius r [m]' : 'x [m]',
        ylabel: 'height [m]',
      },
    )
  }

  const readout =
    mode === 'spin'
      ? `z(r)=h_0-\\dfrac{\\omega^2R^2}{4g}+\\dfrac{\\omega^2r^2}{2g}\\qquad z_{centre}=${fmt(Math.max(0, p.centre), 3)}\\ \\text{m}\\quad z_{wall}=${fmt(p.rim, 3)}\\ \\text{m}${p.dry ? '\\quad\\text{floor bare: formula no longer holds}' : ''}`
      : `\\tan\\theta=\\dfrac{a_x}{g+a_z}=${fmt(slope, 3)}\\qquad \\theta=${fmt((Math.atan(slope) * 180) / Math.PI, 1)}^\\circ${v.h < Math.abs(slope) * half ? '\\quad\\text{floor bare: the surface is clipped}' : ''}`

  return (
    <LabSplit
      title="Liquid moving as a rigid body"
      sub="a spinning bucket, or a tank being pushed"
      cam={{ dist: 9, az: -70, el: 22, target: [0, 0, 1.3] }}
      grid={false}
      draw={draw}
      readout={readout}
      controls={
        <>
          <Choice
            label="Motion"
            value={mode}
            options={[
              ['spin', 'Rotating bucket'],
              ['push', 'Accelerating tank'],
            ]}
            onChange={setMode}
          />
          {mode === 'spin' ? (
            <>
              <Sl
                v={v}
                set={set}
                k="w"
                label="\omega"
                name="angular speed"
                def="Speed of rotation about the vertical axis, in radians per second."
                min={0}
                max={15}
                step={0.5}
                unit=" rad/s"
              />
              <Sl
                v={v}
                set={set}
                k="R"
                label="R"
                name="bucket radius"
                def="Inside radius of the bucket."
                min={0.1}
                max={0.4}
                step={0.01}
                unit=" m"
              />
            </>
          ) : (
            <>
              <Sl
                v={v}
                set={set}
                k="ax"
                label="a_x"
                name="horizontal acceleration"
                def="Acceleration of the tank forwards, along x."
                min={-6}
                max={6}
                step={0.5}
                unit=" m/s²"
              />
              <Sl
                v={v}
                set={set}
                k="az"
                label="a_z"
                name="upward acceleration"
                def="Acceleration of the tank upwards. −9.81 would be free fall."
                min={-5}
                max={5}
                step={0.5}
                unit=" m/s²"
              />
            </>
          )}
          <Sl
            v={v}
            set={set}
            k="h"
            label="h_0"
            name="depth at rest"
            def="Depth of the liquid before the motion starts."
            min={0.1}
            max={0.4}
            step={0.01}
            unit=" m"
          />
          {mode === 'spin' && (
            <Btn on={clock.playing} onClick={clock.toggle}>
              {clock.playing ? 'Pause' : 'Play'}
            </Btn>
          )}
          <Note>
            Once the liquid turns or accelerates as one solid piece there is no shear, so pressure balances
            gravity and acceleration together, and the surface stands at right angles to their sum.
          </Note>
        </>
      }
    >
      {mode === 'spin' ? (
        <group rotation={[0, 0, turn]}>
          <GridSurface rows={bowl} color={(_, i) => (i % 9 === 0 ? '#bfe8ff' : '#3f8fe0')} opacity={0.9} />
          {[0, 3.6].map((h) => (
            <Path
              key={h}
              points={arcPoints(v.R * S, 0, 2 * Math.PI).map(([x, y]): Vec3 => [x, y, h])}
              color="#c7d2ea"
              width={2}
            />
          ))}
          {[0, 1, 2, 3].map((k) => {
            const a = (k * Math.PI) / 2,
              x = v.R * S * Math.cos(a),
              y = v.R * S * Math.sin(a)
            return (
              <Path
                key={k}
                points={[
                  [x, y, 0],
                  [x, y, 3.6],
                ]}
                color="#8fa3c7"
              />
            )
          })}
        </group>
      ) : (
        <>
          <GridSurface rows={tilted} color={() => '#3f8fe0'} opacity={0.9} />
          <Box size={[half * 2 * S, 0.3 * S, 3.6]} position={[0, 0, 1.8]} color="#8fa3c7" opacity={0.08} />
          <Vector at={[-1, 0, 3.9]} v={[v.ax * 0.3, 0, v.az * 0.3]} color="#ffb347" th={0.04} />
        </>
      )}
      <Label position={[0, 0, 4.2]}>{mode === 'spin' ? 'axis of rotation' : 'acceleration'}</Label>
      {mode === 'spin' && (
        <Path
          points={[
            [0, 0, 0],
            [0, 0, 4],
          ]}
          color="#ffb347"
          dashed
        />
      )}
    </LabSplit>
  )
}
