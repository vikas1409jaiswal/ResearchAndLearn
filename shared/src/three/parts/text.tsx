// Readable text: labels and dimensions always face the camera, the colour bar stays on top of the view
import { cssColor } from '../math/color.ts'
import { between } from '../math/layout.ts'
import { add, sub, unit, scale, type Vec3 } from '../math/vec.ts'
import { Label, Path } from './basic.tsx'

export { Label }

/** A line from `a` to `b` with end marks and its length or name in the middle. */
export function Dimension({ a, b, text }: { a: Vec3; b: Vec3; text: string }) {
  const [x, , z] = unit(sub(b, a))
  // A mark across the line, in the x–z plane
  const tick: Vec3 = x || z ? scale([-z, 0, x], 0.1) : [0.1, 0, 0]
  return (
    <group>
      <Path points={[a, b]} color="#e6e8ec" />
      {[a, b].map((p, i) => (
        <Path key={i} points={[add(p, tick), sub(p, tick)]} color="#e6e8ec" />
      ))}
      {/* Beside the line, on its upper side, so that the line does not run through the words */}
      <Label position={add(between(a, b, 0.5), scale(tick, tick[2] < 0 ? -1.8 : 1.8))}>{text}</Label>
    </group>
  )
}

/** The colour bar of a colour map with its end values. Give it to a lab as `overlay`. */
export function Legend({
  title,
  min,
  max,
  unit: u,
}: {
  title: string
  min: number
  max: number
  unit: string
}) {
  const stops = [0, 0.25, 0.5, 0.75, 1].map(cssColor).join(',')
  const show = (v: number) => `${Math.abs(v) >= 1000 ? v.toExponential(1) : Number(v.toPrecision(3))} ${u}`
  return (
    <div className="legend">
      {title}
      <i style={{ background: `linear-gradient(90deg,${stops})` }} />
      <div>
        <span>{show(min)}</span>
        <span>{show(max)}</span>
      </div>
    </div>
  )
}
