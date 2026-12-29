import { useMemo, useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

/** A/A* as a function of Mach number. */
const AR = (M: number, k: number) =>
  (1 / M) * ((2 / (k + 1)) * (1 + ((k - 1) / 2) * M * M)) ** ((k + 1) / (2 * (k - 1)))
const P0 = (M: number, k: number) => (1 + ((k - 1) / 2) * M * M) ** (-k / (k - 1)) // p/p0
/** Invert A/A* for the subsonic (sup=false) or supersonic branch. */
function mach(ar: number, k: number, sup: boolean) {
  let lo = sup ? 1 : 1e-4,
    hi = sup ? 12 : 1
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2,
      a = AR(m, k)
    if (sup ? a < ar : a > ar) lo = m
    else hi = m
  }
  return (lo + hi) / 2
}
const shockP0 = (M: number, k: number) =>
  (((k + 1) * M * M) / ((k - 1) * M * M + 2)) ** (k / (k - 1)) *
  ((k + 1) / (2 * k * M * M - (k - 1))) ** (1 / (k - 1))
const shockP = (M: number, k: number) => 1 + ((2 * k) / (k + 1)) * (M * M - 1) // p2/p1

export default function L12Nozzle() {
  const [k, setK] = useState(1.4),
    [Ae, setAe] = useState(2),
    [pb, setPb] = useState(0.7)
  const area = (x: number) =>
    x <= 0.5 ? 1 + 2 * ((0.5 - x) / 0.5) ** 2 : 1 + (Ae - 1) * ((x - 0.5) / 0.5) ** 2 // A/A*, throat at x=0.5
  const sol = useMemo(() => {
    const Mi = mach(Ae, k, false),
      Me = mach(Ae, k, true)
    const P1 = P0(Mi, k),
      P3 = P0(Me, k),
      P2 = P3 * shockP(Me, k)
    const xs = Array.from({ length: 201 }, (_, i) => i / 200)
    let M: number[] = [],
      p: number[] = [],
      regime = '',
      xsh: number | null = null
    if (pb >= P1) {
      // not choked
      const Mexit = Math.sqrt((2 / (k - 1)) * (pb ** (-(k - 1) / k) - 1)),
        As = Ae / AR(Mexit, k)
      M = xs.map((x) => mach(Math.max(1.00001, area(x) / As), k, false))
      p = M.map((m) => P0(m, k))
      regime = pb > P1 * 0.9999 && pb < P1 * 1.0001 ? 'choked, subsonic exit (P₁)' : 'subsonic — not choked'
    } else if (pb > P2) {
      // shock inside the diverging part
      let lo = 0.5001,
        hi = 0.9999
      const pe = (x: number) => {
        const m1 = mach(area(x), k, true),
          pr = shockP0(m1, k)
        return pr * P0(mach(Ae * pr, k, false), k)
      }
      for (let i = 0; i < 50; i++) {
        const mid = (lo + hi) / 2
        pe(mid) > pb ? (lo = mid) : (hi = mid)
      }
      xsh = (lo + hi) / 2
      const m1 = mach(area(xsh), k, true),
        pr = shockP0(m1, k)
      M = xs.map((x) =>
        x < xsh!
          ? mach(Math.max(1.00001, area(x)), k, x > 0.5)
          : mach(Math.max(1.00001, area(x) * pr), k, false),
      )
      p = xs.map((x, i) => (x < xsh! ? P0(M[i], k) : pr * P0(M[i], k)))
      regime = 'normal shock inside the nozzle'
    } else {
      // fully supersonic inside
      M = xs.map((x) => mach(Math.max(1.00001, area(x)), k, x > 0.5))
      p = M.map((m) => P0(m, k))
      regime =
        pb > P3 * 1.001
          ? 'over-expanded (oblique shocks at exit)'
          : pb < P3 * 0.999
            ? 'under-expanded (expansion fans at exit)'
            : 'design condition — shock-free'
    }
    return { xs, M, p, P1, P2, P3, regime, xsh, Me }
  }, [k, Ae, pb])
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const nx = 24,
      nw = W * 0.5,
      ny = H * 0.2,
      nh = H * 0.28,
      amax = Math.max(3, Ae)
    g.fillStyle = '#233152'
    g.beginPath()
    sol.xs.forEach((x, i) => {
      const hgt = (area(x) / amax) * nh
      i ? g.lineTo(nx + x * nw, ny + nh / 2 - hgt / 2) : g.moveTo(nx + x * nw, ny + nh / 2 - hgt / 2)
    })
    for (let i = sol.xs.length - 1; i >= 0; i--) {
      const x = sol.xs[i],
        hgt = (area(x) / amax) * nh
      g.lineTo(nx + x * nw, ny + nh / 2 + hgt / 2)
    }
    g.closePath()
    g.fillStyle = '#16213a'
    g.fill()
    g.strokeStyle = C.axis
    g.lineWidth = 2
    g.stroke()
    // Mach-coloured flow
    sol.xs.forEach((x, i) => {
      if (i === 0) return
      const hgt = (area(x) / amax) * nh * 0.9,
        m = sol.M[i],
        t = Math.min(1, m / 3)
      g.fillStyle = `hsl(${220 - t * 200},80%,${35 + t * 15}%)`
      g.fillRect(nx + sol.xs[i - 1] * nw, ny + nh / 2 - hgt / 2, nw / 200 + 1, hgt)
    })
    if (sol.xsh !== null) {
      const X = nx + sol.xsh * nw,
        hh = (area(sol.xsh) / amax) * nh
      g.strokeStyle = '#fff'
      g.lineWidth = 3
      g.beginPath()
      g.moveTo(X, ny + nh / 2 - hh / 2)
      g.lineTo(X, ny + nh / 2 + hh / 2)
      g.stroke()
      text(g, 'normal shock', X - 30, ny - 6, '#fff', 12)
    }
    text(g, 'throat', nx + 0.5 * nw - 14, ny + nh + 16, C.text, 11)
    text(g, 'colour = Mach (blue subsonic → red M≥3)', nx, H - 12, C.axis, 11)
    text(g, sol.regime, nx, 22, C.yellow, 13)
    const bx = W * 0.6,
      bw = W * 0.37
    plotBox(
      g,
      { x: bx, y: 30, w: bw, h: (H - 130) / 2 },
      [
        { x: sol.xs, y: sol.p, color: C.blue, label: 'p/p₀' },
        { x: [0, 1], y: [pb, pb], color: C.red, dash: [4, 4], label: 'back pressure' },
      ],
      { xr: [0, 1], yr: [0, 1] },
    )
    plotBox(
      g,
      { x: bx, y: 30 + (H - 130) / 2 + 40, w: bw, h: (H - 130) / 2 },
      [
        { x: sol.xs, y: sol.M, color: C.orange, label: 'Mach' },
        { x: [0, 1], y: [1, 1], color: C.grid },
      ],
      { xlabel: 'x / L', xr: [0, 1] },
    )
  }
  return (
    <Lab2D
      title="Converging–diverging nozzle: choking, shocks and back pressure"
      sub="isentropic flow + normal shock, 1-D"
      draw={draw}
      readout={`\\frac{A}{A^*}=\\frac1M\\Big[\\tfrac{2}{\\gamma+1}\\big(1+\\tfrac{\\gamma-1}{2}M^2\\big)\\Big]^{\\frac{\\gamma+1}{2(\\gamma-1)}}\\qquad P_1=${sol.P1.toFixed(3)},\\ P_2=${sol.P2.toFixed(3)},\\ P_3=${sol.P3.toFixed(3)}\\ (M_{e,design}=${sol.Me.toFixed(2)})\\qquad p_b/p_0=${pb.toFixed(3)}`}
      controls={
        <>
          <Slider
            label="p_b/p_0"
            name="back-pressure ratio"
            def="Pressure downstream of the exit divided by the reservoir pressure. Lowering it speeds the flow until the throat chokes (M = 1), then moves the shock to the exit and finally pushes it out."
            value={pb}
            min={0.02}
            max={1}
            step={0.005}
            unit=""
            onChange={setPb}
          />
          <Slider
            label="A_e/A^*"
            name="exit area ratio"
            def="Exit area divided by throat area. It fixes the design exit Mach number."
            value={Ae}
            min={1.2}
            max={6}
            step={0.1}
            unit=""
            onChange={setAe}
          />
          <Slider
            label="\gamma"
            name="specific-heat ratio"
            def="Cp/Cv of the gas: 1.4 for air, 1.3 for hot combustion products, 1.67 for helium."
            value={k}
            min={1.1}
            max={1.67}
            step={0.01}
            unit=""
            onChange={setK}
          />
          <Note>
            Start at p<sub>b</sub>/p<sub>0</sub> = 1 and decrease it: the flow accelerates until P₁ (throat
            chokes — the mass flow can no longer increase). Between P₁ and P₂ a normal shock stands in the
            diverging section and moves toward the exit as p<sub>b</sub> drops. Below P₂ the nozzle is fully
            supersonic inside; at P₃ the exit pressure matches the back pressure exactly.
          </Note>
        </>
      }
    />
  )
}
