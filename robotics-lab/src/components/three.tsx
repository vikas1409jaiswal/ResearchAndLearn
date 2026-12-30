// The robot arm. The other parts are shared by all courses and passed on from here.
import { useMemo } from 'react'
import { Axes, Frame, Pt, Seg } from '@shared/three/parts/basic'
import { col, fkChain, I, pos, type JointRow, type Mat4, type Vec3 } from '../lib/math'

export * from '@shared/three/parts/basic'

/** Serial arm drawn from DH rows (revolute cylinders, prismatic boxes, link segments, tool sphere). */
export function Arm({
  rows,
  q,
  base = I(),
  frameLen = 0.3,
  linkR = 0.05,
  color = '#f0b429',
  frames = true,
  ghost = false,
}: {
  rows: JointRow[]
  q: number[]
  base?: Mat4
  frameLen?: number
  linkR?: number
  color?: string
  frames?: boolean
  ghost?: boolean
}) {
  const Ts = useMemo(() => fkChain(rows, q, base), [rows, q, base])
  const n = rows.length
  return (
    <group>
      {Ts.map((T, i) => (
        <Frame key={'f' + i} T={T}>
          {frames && i > 0 && <Axes len={frameLen} th={0.012} labels={false} />}
          {frames && i === 0 && <Axes len={frameLen} th={0.012} labels={false} />}
        </Frame>
      ))}
      {rows.map((r, i) => {
        const P = r.t === 'P',
          A = pos(Ts[i]),
          z = col(Ts[i], 2)
        const d = P ? (q[i] ?? 0) + (r.off ?? 0) : r.d
        const mid: Vec3 = [A[0] + d * z[0], A[1] + d * z[1], A[2] + d * z[2]]
        return (
          <group key={i}>
            {!ghost && (
              <Frame T={Ts[i]}>
                {P ? (
                  <mesh>
                    <boxGeometry args={[linkR * 2.6, linkR * 2.6, linkR * 2.6]} />
                    <meshLambertMaterial color="#e5484d" />
                  </mesh>
                ) : (
                  <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[linkR * 1.7, linkR * 1.7, linkR * 3.4, 18]} />
                    <meshLambertMaterial color="#e5484d" />
                  </mesh>
                )}
              </Frame>
            )}
            <Seg a={A} b={mid} r={linkR * (P ? 1.15 : 1)} color={P ? '#ff9a3c' : color} />
            <Seg a={mid} b={pos(Ts[i + 1])} r={linkR} color={color} />
          </group>
        )
      })}
      {!ghost && <Pt p={pos(Ts[n])} r={linkR * 1.3} />}
    </group>
  )
}
