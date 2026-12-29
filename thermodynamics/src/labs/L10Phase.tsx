import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { Tsat, hf, hfg } from '../lib/steam'
import { fmt, lin, useVals } from '@shared/vals'

/** Temperature of water/steam at pressure p (MPa) and enthalpy h (kJ/kg): liquid cp≈4.2, dome plateau, vapour cp from steam model. */
function state(p: number, h: number) {
  const Ts = Tsat(p),
    hl = hf(Ts),
    hv = hl + hfg(Ts),
    cpv = 2.1 + 0.14 * p
  if (h <= hl) return { T: Math.min(Ts, (h / hl) * Ts), x: 0, phase: 'compressed liquid' }
  if (h >= hv) return { T: Ts + (h - hv) / cpv, x: 1, phase: 'superheated vapour' }
  return { T: Ts, x: (h - hl) / hfg(Ts), phase: 'saturated mixture' }
}
export default function L10Phase() {
  const [v, set] = useVals({ p: 1, hh: 0.45 })
  const Ts = Tsat(v.p),
    hl = hf(Ts),
    hv = hl + hfg(Ts),
    hmax = hv + 700
  const h = v.hh * hmax,
    st = state(v.p, h)
  const vf = 0.001,
    vg = ((0.4615 * (Ts + 273.15)) / (v.p * 1000)) * 0.93,
    vmix =
      st.phase === 'saturated mixture'
        ? vf + st.x * (vg - vf)
        : st.phase === 'superheated vapour'
          ? (vg * (st.T + 273.15)) / (Ts + 273.15)
          : vf
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const hs = lin(0, hmax, 120)
    const { X, Y } = plotBox(
      g,
      { x: 60, y: 24, w: W - 90, h: H - 80 },
      [{ x: hs, y: hs.map((q) => state(v.p, q).T), color: C.blue, label: `heating at p = ${v.p} MPa` }],
      {
        xlabel: 'h  [kJ/kg]  (heat added at constant pressure)',
        ylabel: 'T [°C]',
        xr: [0, hmax],
        yr: [0, 500],
      },
    )
    g.fillStyle = 'rgba(91,140,255,.12)'
    g.fillRect(X(hl), Y(500), X(hv) - X(hl), Y(0) - Y(500))
    text(g, 'wet region: T stays at Tsat', X(hl) + 8, Y(Ts) - 10, C.text, 12)
    text(g, 'liquid', X(hl) / 2 - 16, Y(Ts) + 22, C.axis, 12)
    text(g, 'vapour', X(hv) + 30, Y(Ts) + 40, C.axis, 12)
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(X(h), Y(st.T), 7, 0, 7)
    g.fill()
    text(g, `x = ${st.x.toFixed(2)}`, X(h) + 10, Y(st.T) + 22, C.orange, 12)
  }
  return (
    <Lab2D
      title="Phase change at constant pressure"
      sub="liquid → wet mixture → superheated vapour; quality x"
      draw={draw}
      readout={`T_{sat}=${fmt(Ts, 1)}^\\circ\\text{C}\\quad h_f=${fmt(hl, 0)},\\ h_{fg}=${fmt(hv - hl, 0)}\\quad \\text{${st.phase}}\\quad T=${fmt(st.T, 1)}^\\circ\\text{C}\\quad x=${st.x.toFixed(2)}\\quad v\\approx${fmt(vmix, 4)}\\ \\text{m}^3/\\text{kg}`}
      controls={
        <>
          <Slider
            label="p"
            name="pressure"
            def="Constant pressure at which heat is added."
            value={v.p}
            min={0.01}
            max={10}
            step={0.01}
            unit=" MPa"
            onChange={(x) => set('p', x)}
          />
          <Slider
            label="h"
            name="heat added (position)"
            def="Position along the heating path from cold liquid to hot vapour."
            value={v.hh}
            min={0.02}
            max={1}
            step={0.01}
            unit=""
            onChange={(x) => set('hh', x)}
          />
          <Note>
            Heating at constant pressure raises T until the liquid reaches saturation (h = h_f). Then T stays
            fixed at T_sat while h grows by h_fg: the mixture quality x = (h − h_f)/h_fg is the mass fraction
            of vapour. After h_g only the vapour heats up. Higher pressure raises T_sat and shrinks h_fg; at
            22 MPa the plateau vanishes (critical point). Steam properties here are fitted approximations.
          </Note>
        </>
      }
    />
  )
}
