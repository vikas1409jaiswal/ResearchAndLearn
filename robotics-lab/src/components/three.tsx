import { Edges, Html, Line } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { col, fkChain, I, pos, type JointRow, type Mat4, type Vec3 } from '../lib/math'

export const COL = { x: '#ff5560', y: '#3ddc84', z: '#5b8cff' }

/** Group whose local transform is a 4x4 row-major matrix. */
export function Frame({ T, children }: { T: Mat4; children?: ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  useLayoutEffect(() => {
    const g = ref.current
    if (!g) return
    g.matrixAutoUpdate = false
    g.matrix.set(
      ...(T as [
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
      ]),
    )
    g.matrixWorldNeedsUpdate = true
  })
  return <group ref={ref}>{children}</group>
}

const Y = new THREE.Vector3(0, 1, 0)
const quatTo = (d: THREE.Vector3) => new THREE.Quaternion().setFromUnitVectors(Y, d.clone().normalize())

/** Arrow from the origin along dir (unit) with given length. */
export function Arrow({
  dir,
  len,
  color,
  th = 0.02,
  head = 0.07,
}: {
  dir: Vec3
  len: number
  color: string
  th?: number
  head?: number
}) {
  const { q, sl } = useMemo(
    () => ({ q: quatTo(new THREE.Vector3(...dir)), sl: Math.max(len - head, 1e-4) }),
    [dir, len, head],
  )
  if (len < 1e-4) return null
  return (
    <group quaternion={q}>
      <mesh position={[0, sl / 2, 0]}>
        <cylinderGeometry args={[th, th, sl, 10]} />
        <meshLambertMaterial color={color} />
      </mesh>
      <mesh position={[0, len - head / 2, 0]}>
        <coneGeometry args={[th * 2.6, head, 14]} />
        <meshLambertMaterial color={color} />
      </mesh>
    </group>
  )
}

export function Label({ children, position }: { children: ReactNode; position: Vec3 }) {
  // Without a fixed place, Html moves to another one while the canvas closes. It then has two React roots in
  // one element, and removing the first one throws.
  const canvas = useThree((s) => s.gl.domElement)
  const place = useRef(canvas.parentElement!)
  return (
    <Html portal={place} position={position} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
      <span className="axlabel">{children}</span>
    </Html>
  )
}

/** x/y/z triad (red/green/blue). */
export function Axes({
  len = 1,
  sub = '',
  th,
  labels = true,
}: {
  len?: number
  sub?: string
  th?: number
  labels?: boolean
}) {
  const t = th ?? 0.02 * len
  const defs: [string, Vec3, string][] = [
    ['x', [1, 0, 0], COL.x],
    ['y', [0, 1, 0], COL.y],
    ['z', [0, 0, 1], COL.z],
  ]
  return (
    <group>
      {defs.map(([k, d, c]) => (
        <group key={k}>
          <Arrow dir={d} len={len} color={c} th={t} head={0.09 * len} />
          {labels && (
            <Label position={d.map((v) => v * (len + 0.14 * Math.max(len, 0.7))) as Vec3}>
              <span style={{ color: c }}>
                {k}
                {sub && <sub>{sub}</sub>}
              </span>
            </Label>
          )}
        </group>
      ))}
    </group>
  )
}

export function Pt({ p, r = 0.07, color = '#ffffff' }: { p: Vec3; r?: number; color?: string }) {
  return (
    <mesh position={p}>
      <sphereGeometry args={[r, 20, 14]} />
      <meshLambertMaterial color={color} />
    </mesh>
  )
}

export function Box({
  size,
  color,
  opacity,
  position,
}: {
  size: Vec3
  color: string
  opacity?: number
  position?: Vec3
}) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshLambertMaterial color={color} transparent={opacity !== undefined} opacity={opacity ?? 1} />
      <Edges color="#ffffff" transparent opacity={0.5} />
    </mesh>
  )
}

/** Cylinder from a to b. */
export function Seg({ a, b, r = 0.04, color = '#f0b429' }: { a: Vec3; b: Vec3; r?: number; color?: string }) {
  const g = useMemo(() => {
    const A = new THREE.Vector3(...a),
      d = new THREE.Vector3(...b).sub(A),
      L = d.length()
    return {
      L,
      mid: A.clone().addScaledVector(d, 0.5).toArray() as Vec3,
      q: L > 1e-6 ? quatTo(d) : new THREE.Quaternion(),
    }
  }, [a, b])
  if (g.L < 1e-4) return null
  return (
    <mesh position={g.mid} quaternion={g.q}>
      <cylinderGeometry args={[r, r, g.L, 16]} />
      <meshLambertMaterial color={color} />
    </mesh>
  )
}

export function Path({
  points,
  color = '#ffffff',
  dashed = false,
  width = 1.5,
}: {
  points: Vec3[]
  color?: string
  dashed?: boolean
  width?: number
}) {
  if (points.length < 2) return null
  return (
    <Line points={points} color={color} lineWidth={width} dashed={dashed} dashSize={0.1} gapSize={0.07} />
  )
}

export function arcPoints(r: number, a0: number, a1: number, plane: 'xy' | 'xz' = 'xy', n = 40): Vec3[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n
    return plane === 'xy' ? [r * Math.cos(a), r * Math.sin(a), 0] : [r * Math.cos(a), 0, r * Math.sin(a)]
  })
}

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

/** Point cloud (e.g. workspace). positions: flat xyz, colors: flat rgb 0..1 */
export function Cloud({
  positions,
  colors,
  size = 0.035,
}: {
  positions: Float32Array
  colors: Float32Array
  size?: number
}) {
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={size} vertexColors transparent opacity={0.6} />
    </points>
  )
}
