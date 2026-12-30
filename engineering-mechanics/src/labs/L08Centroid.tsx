import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Axes, Box, Pt, Seg } from '@shared/three/parts/basic'
import { add, scale, type Vec3 } from '@shared/three/math/vec'
import { fmt, useVals } from '@shared/vals'
import { composite, principal, type Part } from '../lib/statics'

const COLORS = ['#ff5560', '#3ddc84', '#ffd166']
const DENSITY = 1 // mass per unit volume

export default function L08Centroid() {
  const [v, set] = useVals({ h: 2, w: 0.8, x: 1.2, y: 0 })
  const base: Part = { mass: DENSITY * 4 * 2 * 0.6, at: [0, 0, 0.3], size: [4, 2, 0.6] }
  const post: Part = {
    mass: DENSITY * v.w * v.w * v.h,
    at: [v.x, v.y, 0.6 + v.h / 2],
    size: [v.w, v.w, v.h],
  }
  const body = composite([base, post])
  const axes = principal(body.I)
  // Semi-axes of the inertia ellipsoid are 1/sqrt(I), scaled to suit the picture
  const reach = (value: number) => 2.2 / Math.sqrt(value)
  return (
    <Lab
      title="A composite body, its centroid and principal axes"
      sub="a plate with a post standing on it"
      cam={{ az: -55, el: 22, dist: 11, target: [0, 0, 1] }}
      readout={`m=${fmt(body.mass)}\\quad G=(${body.centre.map((x) => fmt(x)).join(',\\ ')})\\quad I_1,I_2,I_3=${axes.map((a) => fmt(a.value)).join(',\\ ')}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="h"
            label="h"
            name="height of the post"
            def="The post stands on the plate."
            min={0.2}
            max={3}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="w"
            label="a"
            name="side of the post"
            def="The post has a square section."
            min={0.2}
            max={1.6}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="x"
            label="x"
            name="position of the post, x"
            def="Off the middle, the principal axes tilt."
            min={-1.6}
            max={1.6}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="y"
            label="y"
            name="position of the post, y"
            def="The other coordinate of the post."
            min={-0.6}
            max={0.6}
            step={0.1}
            unit=" m"
          />
          <Note>
            Density 1 kg/m³. White point: the centroid G. The three lines are the principal axes through G,
            each as long as 1/√I: longest about the axis where the body is easiest to turn.
          </Note>
        </>
      }
    >
      <Box size={base.size as Vec3} position={base.at} color="#5b8cff" opacity={0.35} />
      <Box size={post.size as Vec3} position={post.at} color="#5b8cff" opacity={0.35} />
      {axes.map((a, i) => (
        <Seg
          key={i}
          a={add(body.centre, scale(a.axis, -reach(a.value)))}
          b={add(body.centre, scale(a.axis, reach(a.value)))}
          r={0.03}
          color={COLORS[i]}
        />
      ))}
      <Pt p={body.centre} r={0.13} />
      <Axes len={2.6} th={0.01} />
    </Lab>
  )
}
