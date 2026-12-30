import { useMemo } from 'react'
import { Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { Path, Pt } from '@shared/three/parts/basic'
import type { Vec3 } from '@shared/three/math/vec'
import { fmt, lin, useVals } from '@shared/vals'
import { isotherm, saturatedVolumes, waterState } from '../lib/phase.ts'
import { Psat, TCRIT, Tsat, hf, hg } from '../lib/steam.ts'
import { AxisFrame } from '@shared/three/parts/AxisFrame'
import { GridSurface } from '@shared/three/parts/GridSurface'

// The box of the picture: v and p on logarithmic scales, T linear
const X = (v: number) => (Math.log10(v) + 3) * 0.8 - 2
const Y = (T: number) => ((T - 20) / 500) * 3.2 - 1.6
const Z = (p: number) => (Math.log10(Math.max(p, 0.002)) + 2.7) * 0.6
const at = (v: number, T: number, p: number): Vec3 => [X(v), Y(T), Z(p)]

const TEMPS = lin(20, 520, 25)
const COLORS = ['#3f6fd8', '#e0902f', '#38a877']

export default function L10Phase() {
  const [v, set] = useVals({ p: 1, along: 0.45 })
  const Ts = Tsat(v.p),
    low = hf(Ts),
    high = hg(Ts),
    h = v.along * (high + 700)
  const st = waterState(v.p, h)

  const rows = useMemo(() => TEMPS.map((T) => isotherm(T).map(([vv, p]) => at(vv, T, p))), [])
  const dome = useMemo(() => {
    const temps = [...lin(20, 350, 22), 360, 370, TCRIT]
    const side = (k: 0 | 1) => temps.map((T) => at(saturatedVolumes(T)[k], T, Psat(T)))
    return [...side(0), ...side(1).reverse()]
  }, [])
  const here = isotherm(st.T).map(([vv, p]) => at(vv, st.T, p))
  const point = at(st.v, st.T, v.p)

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const hmax = high + 700
    const hs = lin(0.02 * hmax, hmax, 80)
    const ts = hs.map((q) => waterState(v.p, q).T)
    const top = Math.max(500, ...ts) * 1.05
    const box = plotBox(
      g,
      { x: 52, y: 24, w: W - 70, h: H - 70 },
      [{ x: hs.map((q) => q / 1000), y: ts, color: C.blue, label: `p = ${v.p} MPa` }],
      { xlabel: 'h [MJ/kg]', ylabel: 'T [°C]', xr: [0, hmax / 1000], yr: [0, top] },
    )
    g.fillStyle = 'rgba(91,140,255,.12)'
    g.fillRect(box.X(low / 1000), box.Y(top), box.X(high / 1000) - box.X(low / 1000), box.Y(0) - box.Y(top))
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(box.X(h / 1000), box.Y(st.T), 6, 0, 7)
    g.fill()
    text(g, 'wet region', box.X(low / 1000) + 6, box.Y(Ts) - 10, C.text, 11)
  }

  return (
    <LabSplit
      title="Phase change on the p–v–T surface"
      sub="blue liquid, orange mixture, green vapour; p and v are on logarithmic scales"
      cam={{ dist: 8, az: -60, el: 24, target: [0, 0, 1] }}
      grid={false}
      draw={draw}
      readout={`T=${fmt(st.T, 1)}^\\circ\\text{C}\\quad v=${fmt(st.v, 4)}\\ \\text{m}^3/\\text{kg}\\quad x=${fmt(st.x, 2)}\\quad \\text{${st.phase}}\\quad h_f=${fmt(low, 0)},\\ h_g=${fmt(high, 0)}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="p"
            label="p"
            name="pressure"
            def="Constant pressure at which heat is added."
            min={0.01}
            max={10}
            step={0.01}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="along"
            label="h/h_{max}"
            name="heat added"
            def="Position along the heating path, from cold liquid to superheated vapour."
            min={0.02}
            max={1}
            step={0.01}
            unit=""
          />
          <Note>
            The red curve is the isotherm through the state; the white dot is the state. Across the orange
            region p and T stay fixed while v grows. The white line is the saturation dome, and its top is the
            critical point. Properties are IAPWS-IF97; the surface near the critical point is drawn from table
            values.
          </Note>
        </>
      }
    >
      <GridSurface
        rows={rows}
        color={(j, i) => COLORS[TEMPS[j] >= TCRIT ? 2 : Math.floor(i / 16)]}
        opacity={0.85}
      />
      <Path points={dome} color="#ffffff" width={2} />
      <Path points={here} color="#ff5560" width={3} />
      <Pt p={point} r={0.08} color="#ffffff" />
      <AxisFrame from={[-2, -1.6, 0]} to={[2.2, 1.7, 2.5]} names={['log v', 'T', 'log p']} />
    </LabSplit>
  )
}
