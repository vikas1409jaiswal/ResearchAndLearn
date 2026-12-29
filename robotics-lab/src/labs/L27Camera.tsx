import { Note, Slider } from '@shared/components/Controls'
import { Canvas2D, Lab } from '@shared/components/Lab'
import { Axes, Box, Path, Pt } from '../components/three'
import { useVals } from '@shared/vals'
import { D2R, num, type Vec3 } from '../lib/math'
import { C, text } from '@shared/draw'

const IW = 640,
  IH = 480
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
const norm = (a: Vec3): Vec3 => {
  const l = Math.hypot(...a) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}

// cube corners (1×1×1 centred at (0,0,0.5)) and edges
const V: Vec3[] = [0, 1, 2, 3, 4, 5, 6, 7].map(
  (i) => [i & 1 ? 0.5 : -0.5, i & 2 ? 0.5 : -0.5, i & 4 ? 1 : 0] as Vec3,
)
const E: [number, number][] = [
  [0, 1],
  [2, 3],
  [4, 5],
  [6, 7],
  [0, 2],
  [1, 3],
  [4, 6],
  [5, 7],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
]

export default function L27Camera() {
  const [v, set] = useVals({ az: -50, el: 25, dist: 4, f: 500, yaw: 0, tilt: 0 })
  const cp: Vec3 = [
    v.dist * Math.cos(v.el * D2R) * Math.cos(v.az * D2R),
    v.dist * Math.cos(v.el * D2R) * Math.sin(v.az * D2R),
    0.5 + v.dist * Math.sin(v.el * D2R),
  ]
  // look-at the cube centre, then add a pan / tilt offset so the object can leave the frame
  const tgt: Vec3 = [0 + v.yaw * 0.03, 0, 0.5 + v.tilt * 0.03]
  const fw = norm(sub(tgt, cp)),
    rt = norm(cross(fw, [0, 0, 1])),
    up = cross(rt, fw)
  const proj = (p: Vec3): [number, number, number] => {
    const d = sub(p, cp),
      z = dot(d, fw)
    return [IW / 2 + v.f * (dot(d, rt) / z), IH / 2 - v.f * (dot(d, up) / z), z]
  }
  const pr = V.map(proj)
  // frustum (to depth 1.4 m)
  const dep = 1.4,
    hw = (IW / 2 / v.f) * dep,
    hh = (IH / 2 / v.f) * dep
  const corner = (sx: number, sy: number): Vec3 => [
    cp[0] + fw[0] * dep + rt[0] * sx * hw + up[0] * sy * hh,
    cp[1] + fw[1] * dep + rt[1] * sx * hw + up[1] * sy * hh,
    cp[2] + fw[2] * dep + rt[2] * sx * hw + up[2] * sy * hh,
  ]
  const fr = [corner(-1, 1), corner(1, 1), corner(1, -1), corner(-1, -1)]
  const fov = (2 * Math.atan(IW / 2 / v.f)) / D2R
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    g.fillStyle = '#0a0f1a'
    g.fillRect(0, 0, w, h)
    const k = Math.min(w / IW, h / IH) * 0.96,
      ox = (w - IW * k) / 2,
      oy = (h - IH * k) / 2
    g.fillStyle = C.bg
    g.fillRect(ox, oy, IW * k, IH * k)
    g.strokeStyle = C.axis
    g.strokeRect(ox, oy, IW * k, IH * k)
    g.save()
    g.beginPath()
    g.rect(ox, oy, IW * k, IH * k)
    g.clip()
    g.strokeStyle = C.grid
    for (let i = -4; i <= 4; i++)
      for (const ln of [
        [
          [i, -4, 0],
          [i, 4, 0],
        ],
        [
          [-4, i, 0],
          [4, i, 0],
        ],
      ] as Vec3[][]) {
        const a = proj(ln[0]),
          b = proj(ln[1])
        if (a[2] > 0.1 && b[2] > 0.1) {
          g.beginPath()
          g.moveTo(ox + a[0] * k, oy + a[1] * k)
          g.lineTo(ox + b[0] * k, oy + b[1] * k)
          g.stroke()
        }
      }
    g.strokeStyle = C.orange
    g.lineWidth = 2
    E.forEach(([a, b]) => {
      if (pr[a][2] > 0.05 && pr[b][2] > 0.05) {
        g.beginPath()
        g.moveTo(ox + pr[a][0] * k, oy + pr[a][1] * k)
        g.lineTo(ox + pr[b][0] * k, oy + pr[b][1] * k)
        g.stroke()
      }
    })
    g.fillStyle = C.yellow
    pr.forEach((p) => {
      if (p[2] > 0.05) {
        g.beginPath()
        g.arc(ox + p[0] * k, oy + p[1] * k, 3, 0, 2 * Math.PI)
        g.fill()
      }
    })
    g.restore()
    g.strokeStyle = C.red
    g.beginPath()
    g.moveTo(ox + (IW * k) / 2 - 6, oy + (IH * k) / 2)
    g.lineTo(ox + (IW * k) / 2 + 6, oy + (IH * k) / 2)
    g.moveTo(ox + (IW * k) / 2, oy + (IH * k) / 2 - 6)
    g.lineTo(ox + (IW * k) / 2, oy + (IH * k) / 2 + 6)
    g.stroke()
    text(g, `camera image  ${IW}×${IH} px   (principal point = red +)`, ox + 8, oy + 16, C.text, 12)
  }
  const vp = proj(V[7])
  return (
    <Lab
      title="Pinhole camera: from a 3D point to a pixel"
      sub="u = f·X/Z + c_x"
      cam={{ dist: 9, az: -60, el: 28, target: [0.5, 0, 0.5] }}
      readout={`K=\\begin{bmatrix}${v.f}&0&${IW / 2}\\\\0&${v.f}&${IH / 2}\\\\0&0&1\\end{bmatrix},\\quad Z\\begin{bmatrix}u\\\\v\\\\1\\end{bmatrix}=K\\,[R\\,|\\,t]\\begin{bmatrix}X\\\\Y\\\\Z\\\\1\\end{bmatrix}\\qquad \\text{FOV}_h=${num(fov, 1)}^\\circ,\\ \\text{corner}\\to(u,v)=(${num(vp[0], 0)},\\ ${num(vp[1], 0)})\\ \\text{at depth}\\ ${num(vp[2], 2)}\\,\\text{m}`}
      below={
        <div className="view" style={{ height: 320, minHeight: 320, marginTop: 8 }}>
          <Canvas2D draw={draw} />
        </div>
      }
      controls={
        <>
          <Slider
            label="\varphi_c"
            name="camera azimuth"
            def="Position of the camera around the cube (extrinsics: rotation part of [R|t])."
            value={v.az}
            min={-180}
            max={180}
            onChange={(x) => set('az', x)}
          />
          <Slider
            label="\vartheta_c"
            name="camera elevation"
            def="Camera height angle above the floor."
            value={v.el}
            min={-10}
            max={80}
            onChange={(x) => set('el', x)}
          />
          <Slider
            label="d"
            name="camera distance"
            def="Distance from the camera to the cube centre (translation part of the extrinsics)."
            value={v.dist}
            min={1.5}
            max={9}
            step={0.1}
            unit=" m"
            onChange={(x) => set('dist', x)}
          />
          <Slider
            label="f"
            name="focal length (px)"
            def="Focal length expressed in pixels. Larger f = narrower field of view = more zoom. Doubling f doubles the image size of the cube but not its shape — until perspective flattens."
            value={v.f}
            min={150}
            max={1500}
            step={10}
            unit=" px"
            onChange={(x) => set('f', x)}
          />
          <Slider
            label="p"
            name="aim offset (pan)"
            def="Aim the camera to the side of the cube, moving the image of the cube off-centre."
            value={v.yaw}
            min={-30}
            max={30}
            unit=""
            onChange={(x) => set('yaw', x)}
          />
          <Slider
            label="t"
            name="aim offset (tilt)"
            def="Aim the camera above/below the cube."
            value={v.tilt}
            min={-30}
            max={30}
            unit=""
            onChange={(x) => set('tilt', x)}
          />
          <Note>
            Try <b>d small + f small</b> (wide-angle, strong perspective: near edges loom) versus{' '}
            <b>d large + f large</b> (telephoto: nearly parallel edges, looks like an orthographic view). The
            yellow dots are the 8 projected corners.
          </Note>
        </>
      }
    >
      <Axes len={1.2} />
      <Box size={[1, 1, 1]} color="#f0b429" opacity={0.35} position={[0, 0, 0.5]} />
      <Pt p={cp} r={0.12} color="#ff7ad9" />
      <Path points={[fr[0], fr[1], fr[2], fr[3], fr[0]]} color="#ff7ad9" />
      {fr.map((c, i) => (
        <Path key={i} points={[cp, c]} color="#ff7ad9" dashed />
      ))}
    </Lab>
  )
}
