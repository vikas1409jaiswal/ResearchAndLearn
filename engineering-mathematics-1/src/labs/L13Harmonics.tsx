import { useMemo } from 'react'
import * as THREE from 'three'
import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Axes } from '@shared/three/parts/basic'
import { useDispose } from '@shared/three/useDispose'
import { useVals } from '@shared/vals'
import { spherical } from '../lib/coordinates'
import { harmonic } from '../lib/special'

const ROWS = 90,
  COLS = 120
const SCALE = 3
const PLUS = [1, 0.55, 0.36],
  MINUS = [0.36, 0.55, 1]

/** The surface whose distance from the centre is |Y|, coloured by the sign of Y. */
function shape(l: number, m: number): THREE.BufferGeometry {
  const positions: number[] = [],
    colours: number[] = [],
    index: number[] = []
  for (let i = 0; i <= ROWS; i++) {
    const phi = (Math.PI * i) / ROWS
    for (let j = 0; j <= COLS; j++) {
      const theta = (2 * Math.PI * j) / COLS
      const value = harmonic(l, m, phi, theta)
      positions.push(...spherical(SCALE * Math.abs(value), phi, theta))
      colours.push(...(value >= 0 ? PLUS : MINUS))
      if (i < ROWS && j < COLS) {
        const a = i * (COLS + 1) + j,
          b = a + COLS + 1
        index.push(a, b, a + 1, b, b + 1, a + 1)
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

export default function L13Harmonics() {
  const [v, set] = useVals({ l: 3, m: 1 })
  const m = Math.max(-v.l, Math.min(v.l, v.m))
  const geometry = useMemo(() => shape(v.l, m), [v.l, m])
  useDispose(geometry)
  return (
    <Lab
      title="Spherical harmonics"
      sub="distance from the centre is |Y|; orange positive, blue negative"
      grid={false}
      cam={{ az: -55, el: 22, dist: 7.5, target: [0, 0, 0] }}
      readout={`l=${v.l}\\quad m=${m}\\quad\\text{node circles of latitude: }${v.l - Math.abs(m)}\\quad\\text{node planes through the axis: }${Math.abs(m)}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="l"
            label="l"
            name="degree"
            def="The total number of node lines on the sphere."
            min={0}
            max={6}
            step={1}
          />
          <Sl
            v={v}
            set={set}
            k="m"
            label="m"
            name="order"
            def="How many of the node lines pass through the axis. It cannot exceed the degree; positive takes cos mθ, negative sin |m|θ."
            min={-6}
            max={6}
            step={1}
          />
          <Note>The order is held between −l and l.</Note>
        </>
      }
    >
      <mesh geometry={geometry}>
        <meshLambertMaterial vertexColors side={THREE.DoubleSide} />
      </mesh>
      <Axes len={2.4} th={0.012} />
    </Lab>
  )
}
