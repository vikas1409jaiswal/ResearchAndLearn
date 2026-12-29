import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

const areaRatio = (M: number, g: number) =>
  (1 / M) * Math.pow((2 / (g + 1)) * (1 + ((g - 1) / 2) * M * M), (g + 1) / (2 * (g - 1)))
const pRatio = (M: number, g: number) => Math.pow(1 + ((g - 1) / 2) * M * M, -g / (g - 1))
const Ff = (M: number, g: number) => M * Math.pow(1 + ((g - 1) / 2) * M * M, -(g + 1) / (2 * (g - 1)))
/** Mach number for a given A/A* on the subsonic (sup=false) or supersonic branch. */
function machFromArea(ar: number, g: number, sup: boolean) {
  let lo = sup ? 1 : 0.01,
    hi = sup ? 8 : 1
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2,
      f = areaRatio(m, g) - ar
    if (sup ? f < 0 : f > 0) lo = m
    else hi = m
  }
  return (lo + hi) / 2
}
export default function L11Nozzle() {
  const [v, set] = useVals({ ar: 2, pb: 0.3, g: 1.4 })
  const Ma = machFromArea(v.ar, v.g, false),
    Mc = machFromArea(v.ar, v.g, true)
  const pa = pRatio(Ma, v.g),
    pc = pRatio(Mc, v.g),
    pstar = pRatio(1, v.g)
  let regime: string, Me: number, mflow: number
  if (v.pb >= pa) {
    Me = Math.sqrt((2 / (v.g - 1)) * (Math.pow(v.pb, -(v.g - 1) / v.g) - 1))
    regime = 'subsonic everywhere'
    mflow = (v.ar * Ff(Me, v.g)) / Ff(1, v.g)
  } else if (v.pb > pc) {
    Me = NaN
    regime = 'choked, normal shock in the diverging part'
    mflow = 1
  } else {
    Me = Mc
    regime =
      v.pb < pc - 1e-3
        ? 'choked, supersonic exit (under-expanded: waves outside)'
        : 'choked, shock-free supersonic exit (design)'
    mflow = 1
  }
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const M = lin(0.05, 3, 150)
    const { X, Y } = plotBox(
      g,
      { x: 60, y: 24, w: W * 0.55, h: H - 80 },
      [
        { x: M, y: M.map((m) => Math.min(areaRatio(m, v.g), 5)), color: C.blue, label: 'A/A*' },
        { x: M, y: M.map((m) => pRatio(m, v.g) * 5), color: C.orange, label: 'p/p₀ (×5)' },
      ],
      { xlabel: 'Mach number M', yr: [0, 5], xr: [0, 3] },
    )
    g.strokeStyle = C.green
    g.setLineDash([4, 4])
    g.beginPath()
    g.moveTo(X(1), Y(0))
    g.lineTo(X(1), Y(5))
    g.stroke()
    g.setLineDash([])
    text(g, 'M = 1 at the throat', X(1) + 6, Y(4.6), C.green, 11)
    if (Number.isFinite(Me)) {
      g.fillStyle = C.red
      g.beginPath()
      g.arc(X(Me), Y(Math.min(areaRatio(Me, v.g), 5)), 6, 0, 7)
      g.fill()
    }
    // nozzle sketch
    const nx = 60 + W * 0.55 + 30,
      nw = W - nx - 20,
      cy = H / 2 - 20
    g.strokeStyle = C.axis
    g.lineWidth = 2
    const rad = (s: number) =>
      14 +
      22 * (s < 0.35 ? 1 - (s / 0.35) * 0.6 : 0.4 + ((s - 0.35) / 0.65) * (Math.sqrt(v.ar) - 0.4) * 0.9 + 0)
    g.beginPath()
    for (let i = 0; i <= 40; i++) {
      const s = i / 40
      g[i ? 'lineTo' : 'moveTo'](nx + s * nw, cy - rad(s))
    }
    g.stroke()
    g.beginPath()
    for (let i = 0; i <= 40; i++) {
      const s = i / 40
      g[i ? 'lineTo' : 'moveTo'](nx + s * nw, cy + rad(s))
    }
    g.stroke()
    text(g, 'inlet', nx, cy + 60, C.axis, 11)
    text(g, 'throat', nx + 0.35 * nw - 14, cy + 60, C.axis, 11)
    text(g, 'exit', nx + nw - 22, cy + 60, C.axis, 11)
    text(g, `p_a=${pa.toFixed(2)}  p_c=${pc.toFixed(3)}  p*=${pstar.toFixed(3)}`, nx, cy + 100, C.text, 12)
    text(g, 'p_b/p₀ = ' + v.pb.toFixed(2), nx, cy + 120, C.red, 12)
  }
  return (
    <Lab2D
      title="Converging–diverging nozzle"
      sub="area–velocity, choking and exit regimes"
      draw={draw}
      readout={`\\text{${regime}}\\quad ${Number.isFinite(Me) ? `M_e=${fmt(Me)}` : 'M_e\\text{ depends on shock position}'}\\quad \\dot m/\\dot m_{max}=${fmt(mflow, 3)}\\quad p^*/p_0=${fmt(pstar, 3)}`}
      controls={
        <>
          <Slider
            label="A_e/A_t"
            name="exit-to-throat area ratio"
            def="Geometry of the nozzle."
            value={v.ar}
            min={1.1}
            max={4}
            step={0.05}
            unit=""
            onChange={(x) => set('ar', x)}
          />
          <Slider
            label="p_b/p_0"
            name="back-pressure ratio"
            def="Ambient (back) pressure divided by stagnation pressure."
            value={v.pb}
            min={0.02}
            max={1}
            step={0.01}
            unit=""
            onChange={(x) => set('pb', x)}
          />
          <Slider
            label="\gamma"
            name="specific-heat ratio"
            def="cp/cv of the gas."
            value={v.g}
            min={1.1}
            max={1.67}
            step={0.01}
            unit=""
            onChange={(x) => set('g', x)}
          />
          <Note>
            Lower the back pressure: first the flow speeds up and the throat approaches M = 1 (p_a). Below p_a
            the nozzle is choked — the mass flow stops rising. Between p_a and the design value p_c a normal
            shock sits in the diverging part. At p_c the flow is smoothly supersonic; below it the jet is
            under-expanded. The blue curve has two branches (subsonic and supersonic) for every A/A* above 1.
          </Note>
        </>
      }
    />
  )
}
