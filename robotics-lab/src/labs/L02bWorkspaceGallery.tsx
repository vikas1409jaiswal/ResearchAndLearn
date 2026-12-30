import { useMemo, useState } from 'react'
import { Btn, Choice, Note, Slider } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { PresetNote } from '../components/PresetNote'
import { Arm, Cloud } from '../components/three'
import { fkChain, num, pos, qFromUI, type JointRow } from '../lib/math'
import { PRESETS, type PresetKey } from '../lib/presets'

const KEYS: PresetKey[] = [
  'planar2R',
  'cartesian',
  'cylindrical',
  'spherical',
  'scara',
  'articulated',
  'arm6',
]
const SHAPE: Record<PresetKey, string> = {
  planar2R:
    'An annulus (ring) in the plane: inner radius |L₁−L₂|, outer radius L₁+L₂. It is flat — a 2D region, not a volume.',
  cartesian:
    'A rectangular box. Perfectly uniform, easy to program, but the machine is as big as the box it serves.',
  cylindrical:
    'A hollow cylinder (a thick-walled tube). The hole in the middle is where the arm cannot fold back to.',
  spherical:
    'A thick slice of a spherical shell: inner radius = shortest extension, outer = longest; the rotation limits cut it into a wedge.',
  scara:
    'A flat, thick annulus-like disc: reach in the plane, but only a short stroke up and down — hence “rigid in z”.',
  articulated:
    'A fat, almost spherical region with a hollow near the base and a cut-out under the shoulder (limited by joint ranges).',
  arm6: 'The 6R arm reaches the same sort of shape as the articulated arm — the wrist adds orientation, not much extra position range.',
}
type Mode = 'all' | 'xz' | 'xy'
type Colour = 'height' | 'radius' | 'plain'
const N = 14000

function sample(rows: JointRow[], lim: [number, number][]) {
  const P = new Float32Array(N * 3)
  for (let n = 0; n < N; n++) {
    const u = rows.map((_, i) => lim[i][0] + Math.random() * (lim[i][1] - lim[i][0]))
    P.set(pos(fkChain(rows, qFromUI(rows, u))[rows.length]), n * 3)
  }
  return P
}

export default function L02bWorkspaceGallery() {
  const [key, setKey] = useState<PresetKey>('scara')
  const P = PRESETS[key]
  const [lim, setLim] = useState<[number, number][]>(() => P.rows.map((r) => [r.lo, r.hi]))
  const [u, setU] = useState<number[]>(P.q0)
  const [mode, setMode] = useState<Mode>('all')
  const [col, setCol] = useState<Colour>('height')
  const [thick, setThick] = useState(0.15)
  const [cut, setCut] = useState(0)
  const [seed, setSeed] = useState(0)

  const choose = (k: PresetKey) => {
    setKey(k)
    setLim(PRESETS[k].rows.map((r) => [r.lo, r.hi]))
    setU(PRESETS[k].q0)
  }
  const setLimit = (i: number, which: 0 | 1, v: number) =>
    setLim((L) =>
      L.map((l, j) =>
        j === i
          ? ((which === 0 ? [Math.min(v, l[1]), l[1]] : [l[0], Math.max(v, l[0])]) as [number, number])
          : l,
      ),
    )

  const raw = useMemo(() => sample(P.rows, lim), [P, lim, seed]) // eslint-disable-line react-hooks/exhaustive-deps
  const { positions, colors, count, bb, vol } = useMemo(() => {
    const keep: number[] = []
    for (let n = 0; n < N; n++) {
      const y = raw[3 * n + 1],
        z = raw[3 * n + 2]
      if (mode === 'xz' && Math.abs(y - cut) > thick) continue
      if (mode === 'xy' && Math.abs(z - cut) > thick) continue
      keep.push(n)
    }
    const pp = new Float32Array(keep.length * 3),
      cc = new Float32Array(keep.length * 3)
    const mn = [1e9, 1e9, 1e9],
      mx = [-1e9, -1e9, -1e9]
    keep.forEach((n, j) => {
      const x = raw[3 * n],
        y = raw[3 * n + 1],
        z = raw[3 * n + 2]
      pp.set([x, y, z], j * 3)
      const h =
        col === 'height'
          ? Math.min(1, Math.max(0, z / 3))
          : col === 'radius'
            ? Math.min(1, Math.hypot(x, y, z - 0.5) / 3.2)
            : 0.5
      cc.set(col === 'plain' ? [0.35, 0.7, 1] : [0.25 + 0.7 * h, 0.55 - 0.15 * h, 1 - 0.85 * h], j * 3)
      ;[x, y, z].forEach((v, i) => {
        mn[i] = Math.min(mn[i], v)
        mx[i] = Math.max(mx[i], v)
      })
    })
    // occupied-voxel volume estimate (0.2 m voxels, all samples)
    const vox = new Set<string>(),
      s = 0.2
    for (let n = 0; n < N; n++)
      vox.add(
        `${Math.floor(raw[3 * n] / s)},${Math.floor(raw[3 * n + 1] / s)},${Math.floor(raw[3 * n + 2] / s)}`,
      )
    return {
      positions: pp,
      colors: cc,
      count: keep.length,
      bb: keep.length
        ? [mn, mx]
        : [
            [0, 0, 0],
            [0, 0, 0],
          ],
      vol: vox.size * s ** 3,
    }
  }, [raw, mode, cut, thick, col])

  const f = (x: number) => num(x, 2)
  return (
    <>
      <Lab
        title="Workspace gallery — compare robot types"
        sub={`${count} of ${N} sampled tip positions shown`}
        cam={{ dist: 9, az: -55, el: 22, target: [0, 0, 1] }}
        readout={`\\text{${P.title}}\\quad \\text{approx. volume}\\approx${f(vol)}\\ \\text{m}^3\\quad x\\in[${f(bb[0][0])},${f(bb[1][0])}],\\ y\\in[${f(bb[0][1])},${f(bb[1][1])}],\\ z\\in[${f(bb[0][2])},${f(bb[1][2])}]\\ \\text{m}`}
        controls={
          <>
            <Choice
              label="Robot"
              value={key}
              options={KEYS.map((k) => [k, PRESETS[k].title] as [PresetKey, string])}
              onChange={choose}
            />
            {P.rows.map((r, i) => (
              <Slider
                key={key + i}
                label={r.t === 'R' ? `\\theta_${i + 1}` : `d_${i + 1}`}
                value={u[i]}
                min={lim[i][0]}
                max={lim[i][1]}
                {...(r.t === 'R' ? {} : { step: 0.05, unit: ' m' })}
                onChange={(x) => setU((s) => s.map((y, j) => (j === i ? x : y)))}
              />
            ))}
            <PresetNote preset={P} />
          </>
        }
      >
        <Cloud positions={positions} colors={colors} size={mode === 'all' ? 0.035 : 0.05} />
        <Arm
          rows={P.rows}
          q={qFromUI(
            P.rows,
            u.map((v, i) => Math.min(lim[i][1], Math.max(lim[i][0], v))),
          )}
          frameLen={0.25}
          linkR={0.05}
        />
      </Lab>
      <Lab
        title="Workspace playground — limits, slices, colours"
        sub="edit the joint ranges and watch the shape change"
        cam={{ dist: 9, az: -55, el: 22, target: [0, 0, 1] }}
        controls={
          <>
            <Choice
              label="View"
              value={mode}
              options={[
                ['all', 'Full 3D cloud'],
                ['xz', 'Cross-section (slice y≈c)'],
                ['xy', 'Top-view slice (z≈c)'],
              ]}
              onChange={setMode}
            />
            <Choice
              label="Point colouring"
              value={col}
              options={[
                ['height', 'Colour by height'],
                ['radius', 'Colour by distance from centre'],
                ['plain', 'Single colour'],
              ]}
              onChange={setCol}
            />
            {mode !== 'all' && (
              <>
                <Slider
                  label="c"
                  value={cut}
                  min={-2}
                  max={3}
                  step={0.05}
                  unit=" m"
                  name="slice position"
                  def="Where the cutting plane sits (y for the cross-section, z for the top view)."
                  onChange={setCut}
                />
                <Slider
                  label="t"
                  value={thick}
                  min={0.03}
                  max={0.5}
                  step={0.01}
                  unit=" m"
                  name="slice thickness"
                  def="Half-thickness of the slab of points kept around the plane."
                  onChange={setThick}
                />
              </>
            )}
            {P.rows.map((r, i) => (
              <div key={key + 'L' + i}>
                <Slider
                  label={`${r.t === 'R' ? '\\theta' : 'd'}_${i + 1}^{min}`}
                  value={lim[i][0]}
                  min={r.lo}
                  max={r.hi}
                  {...(r.t === 'R' ? {} : { step: 0.05, unit: ' m' })}
                  name={`joint ${i + 1} lower limit`}
                  def="Lowest value the joint may take; the workspace is recomputed with this limit."
                  onChange={(x) => setLimit(i, 0, x)}
                />
                <Slider
                  label={`${r.t === 'R' ? '\\theta' : 'd'}_${i + 1}^{max}`}
                  value={lim[i][1]}
                  min={r.lo}
                  max={r.hi}
                  {...(r.t === 'R' ? {} : { step: 0.05, unit: ' m' })}
                  name={`joint ${i + 1} upper limit`}
                  def="Highest value the joint may take; the workspace is recomputed with this limit."
                  onChange={(x) => setLimit(i, 1, x)}
                />
              </div>
            ))}
            <Btn onClick={() => setSeed((s) => s + 1)}>Resample points</Btn>
            <Btn onClick={() => choose(key)}>Reset limits</Btn>
            <Note>
              Both views show the robot picked in the gallery above (or click a row in the table). Try: slice
              the SCARA at z≈0.5 to see its flat ring; shrink θ₂ of the articulated arm to see the cut-out
              under the shoulder appear.
            </Note>
          </>
        }
      >
        <Cloud positions={positions} colors={colors} size={mode === 'all' ? 0.035 : 0.05} />
        <Arm
          rows={P.rows}
          q={qFromUI(
            P.rows,
            u.map((v, i) => Math.min(lim[i][1], Math.max(lim[i][0], v))),
          )}
          frameLen={0.2}
          linkR={0.04}
        />
      </Lab>
      <h3>What shape does each type reach?</h3>
      <table className="dhtab">
        <thead>
          <tr>
            <th>Robot</th>
            <th>Joints</th>
            <th>Workspace shape</th>
          </tr>
        </thead>
        <tbody>
          {KEYS.map((k) => (
            <tr key={k}>
              <td>
                <a
                  href="#/02b"
                  onClick={(e) => {
                    e.preventDefault()
                    choose(k)
                  }}
                >
                  {PRESETS[k].title}
                </a>
              </td>
              <td>{PRESETS[k].cfg}</td>
              <td style={{ textAlign: 'left' }}>{SHAPE[k]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
