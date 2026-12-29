import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

/** Square-law CMOS inverter. k in mA/V². Returns Vout for a given Vin by bisection of In(Vout) = Ip(Vout). */
function vout(vin: number, V: number, vt: number, kn: number, kp: number) {
  const In = (vo: number) => {
    const vg = vin - vt
    if (vg <= 0) return 0
    return vo < vg ? kn * (vg * vo - (vo * vo) / 2) : (kn * vg * vg) / 2
  }
  const Ip = (vo: number) => {
    const vg = V - vin - vt,
      vsd = V - vo
    if (vg <= 0) return 0
    return vsd < vg ? kp * (vg * vsd - (vsd * vsd) / 2) : (kp * vg * vg) / 2
  }
  let lo = 0,
    hi = V
  for (let i = 0; i < 50; i++) {
    const m = (lo + hi) / 2
    if (In(m) - Ip(m) < 0) lo = m
    else hi = m
  }
  return (lo + hi) / 2
}
const timing = (V: number, vt: number, kn: number, kp: number, CL: number) => {
  const In = (kn * Math.max(V - vt, 1e-3) ** 2) / 2,
    Ip = (kp * Math.max(V - vt, 1e-3) ** 2) / 2
  return 0.5 * ((CL * V) / (2 * In) + (CL * V) / (2 * Ip)) // fF·V/mA = ps
}
export default function L05Families() {
  const [V, setV] = useState(3.3),
    [vt, setVt] = useState(0.7),
    [r, setR] = useState(1),
    [CL, setCL] = useState(50),
    [f, setF] = useState(100),
    [al, setAl] = useState(0.2)
  const kn = 0.5,
    kp = kn / r
  const N = 300,
    vin = Array.from({ length: N + 1 }, (_, i) => (i / N) * V),
    vo = vin.map((x) => vout(x, V, vt, kn, kp))
  const slope = vo.map((y, i) => (i ? (y - vo[i - 1]) / (vin[i] - vin[i - 1]) : 0))
  let iL = slope.findIndex((s) => s <= -1),
    iH = slope.length - 1 - [...slope].reverse().findIndex((s) => s <= -1)
  if (iL < 0) {
    iL = 0
    iH = 0
  }
  const VIL = vin[iL],
    VIH = vin[iH],
    VOH = vo[0],
    VOL = vo[N]
  const NMH = VOH - VIH,
    NML = VIL - VOL
  const VM = vin[vo.findIndex((y, i) => y <= vin[i])] ?? V / 2
  const tpd = timing(V, vt, kn, kp, CL),
    P = al * CL * V * V * f * 1e-3 // µW (fF·V²·MHz = nW)
  const vs = Array.from({ length: 40 }, (_, i) => vt * 1.4 + (i / 39) * (5 - vt * 1.4))
  const pn = vs.map((v) => (v / 5) ** 2),
    tn = vs.map((v) => timing(v, vt, kn, kp, CL) / timing(5, vt, kn, kp, CL))
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const lw = W * 0.5,
      bh = H - 70
    const { X, Y } = plotBox(
      g,
      { x: 54, y: 22, w: lw - 70, h: bh },
      [
        { x: vin, y: vo, color: C.blue, label: 'Vout' },
        { x: [0, V], y: [0, V], color: C.grid, dash: [4, 4] },
      ],
      { xlabel: 'Vin [V]', ylabel: 'Vout [V]', xr: [0, V], yr: [0, V] },
    )
    g.fillStyle = C.green
    for (const [a, b] of [
      [VIL, vo[iL]],
      [VIH, vo[iH]],
    ]) {
      g.beginPath()
      g.arc(X(a), Y(b), 4, 0, 7)
      g.fill()
    }
    text(g, 'VIL', X(VIL) - 8, Y(vo[iL]) - 8, C.green, 11)
    text(g, 'VIH', X(VIH) + 6, Y(vo[iH]) - 8, C.green, 11)
    g.fillStyle = C.yellow
    g.beginPath()
    g.arc(X(VM), Y(VM), 4, 0, 7)
    g.fill()
    text(g, 'VM', X(VM) + 6, Y(VM) + 14, C.yellow, 11)
    const px = lw + 40,
      pw = W - px - 20
    const { X: X2, Y: Y2 } = plotBox(
      g,
      { x: px, y: 22, w: pw, h: bh },
      [
        { x: vs, y: pn, color: C.orange, label: 'P ∝ V²' },
        { x: vs, y: tn, color: C.red, label: 't_pd' },
      ],
      { xlabel: 'VDD [V]', ylabel: 'relative to 5 V', yr: [0, 3] },
    )
    g.fillStyle = C.yellow
    g.beginPath()
    g.arc(X2(Math.max(vs[0], Math.min(5, V))), Y2((Math.max(vs[0], Math.min(5, V)) / 5) ** 2), 4, 0, 7)
    g.fill()
  }
  return (
    <Lab2D
      title="CMOS inverter: transfer curve, noise margins, power and delay"
      sub="square-law MOSFETs, bisection solve for each Vin"
      draw={draw}
      readout={`V_M=${VM.toFixed(2)}\\ \\quad NM_H=${NMH.toFixed(2)}\\text{ V}\\ NM_L=${NML.toFixed(2)}\\ \\quad P_{dyn}=${P.toFixed(1)}\\,\\mu W\\quad t_{pd}\\approx${tpd.toFixed(0)}\\,ps`}
      controls={
        <>
          <Slider
            label="VDD"
            value={V}
            min={1.2}
            max={5}
            step={0.1}
            unit=" V"
            name="supply voltage"
            def="CMOS supply. Dynamic power falls as V² when VDD is lowered, but delay rises."
            onChange={setV}
          />
          <Slider
            label="Vt"
            value={vt}
            min={0.3}
            max={1.2}
            step={0.05}
            unit=" V"
            name="threshold voltage"
            def="|Vt| of both transistors. Must stay well below VDD/2 for a usable noise margin and fast switching."
            onChange={setVt}
          />
          <Slider
            label="kn/kp"
            value={r}
            min={0.25}
            max={4}
            step={0.05}
            unit=""
            name="drive ratio"
            def="Ratio of NMOS to PMOS strength. A ratio of 1 centres the switching threshold at VDD/2; a weaker PMOS pulls VM down."
            onChange={setR}
          />
          <Slider
            label="CL"
            value={CL}
            min={5}
            max={200}
            step={5}
            unit=" fF"
            name="load capacitance"
            def="Capacitance on the output (wiring + fan-out gates)."
            onChange={setCL}
          />
          <Slider
            label="f"
            value={f}
            min={1}
            max={1000}
            step={1}
            unit=" MHz"
            name="switching frequency"
            def="Clock frequency."
            onChange={setF}
          />
          <Slider
            label="α"
            value={al}
            min={0.01}
            max={1}
            step={0.01}
            unit=""
            name="activity factor"
            def="Probability that the node switches in a cycle."
            onChange={setAl}
          />
          <Note>
            Left: the voltage-transfer curve. VIL and VIH are the points of slope −1 — the guaranteed input
            levels; the gap to VOL = 0 and VOH = VDD gives the noise margins. Make the PMOS weaker (kn/kp &gt;
            1) and VM moves down: the margins become unequal. Right: lowering VDD cuts power as V² but delay ∝
            V/(V−Vt)² climbs steeply near threshold — the central speed/power trade-off of logic families.
          </Note>
        </>
      }
    />
  )
}
