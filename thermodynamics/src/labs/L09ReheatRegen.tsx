import { useState } from 'react'
import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { Tsat, cpSteam, hf, hfg, sf, sfg, sg, superheat } from '../lib/steam'

/** State at (p MPa, s): wet or superheated. */
function atS(p: number, s: number) {
  const Ts = Tsat(p)
  if (s <= sg(Ts)) {
    const x = (s - sf(Ts)) / sfg(Ts)
    return { h: hf(Ts) + x * hfg(Ts), T: Ts, s, x }
  }
  const cp = cpSteam(p),
    T = (Ts + 273.15) * Math.exp((s - sg(Ts)) / cp) - 273.15
  return { h: hf(Ts) + hfg(Ts) + cp * (T - Ts), T, s, x: 1 }
}
export default function L09ReheatRegen() {
  const [pb, setPb] = useState(12),
    [Tt, setTt] = useState(520),
    [pm, setPm] = useState(2),
    [pc, setPc] = useState(0.01),
    [rh, setRh] = useState(true),
    [rg, setRg] = useState(true),
    [et, setEt] = useState(0.88)
  const Tc = Tsat(pc),
    Tm = Tsat(pm)
  const s1 = superheat(pb, Tt),
    expand = (p: number, h0: number, s0: number) => {
      const i = atS(p, s0)
      return { ...i, h: h0 - et * (h0 - i.h) }
    }
  const st2 = expand(pm, s1.h, s1.s) // HP turbine exit (after losses)
  // real exit state at pm : find T/quality from h2 (approx by interpolating along the isobar)
  const h2 = st2.h,
    hg_m = hf(Tm) + hfg(Tm)
  const x2 = h2 < hg_m ? (h2 - hf(Tm)) / hfg(Tm) : 1,
    T2r = h2 < hg_m ? Tm : Tm + (h2 - hg_m) / cpSteam(pm),
    s2 = h2 < hg_m ? sf(Tm) + x2 * sfg(Tm) : sg(Tm) + cpSteam(pm) * Math.log((T2r + 273.15) / (Tm + 273.15))
  const h3in = rh ? superheat(pm, Tt) : { h: h2, s: s2 } // after reheat (state 3)
  const e3 = atS(pc, h3in.s),
    h4 = h3in.h - et * (h3in.h - e3.h),
    x4 = Math.min(1, Math.max(0, (h4 - hf(Tc)) / hfg(Tc)))
  const h5 = hf(Tc),
    wp1 = 0.001 * (rg ? pm - pc : pb - pc) * 1000,
    h6 = h5 + wp1
  const h7 = hf(Tm),
    y = rg ? (h7 - h6) / (h2 - h6) : 0,
    wp2 = rg ? 0.001 * (pb - pm) * 1000 : 0,
    h8 = rg ? h7 + wp2 : h6
  const qin = s1.h - h8 + (rh ? (1 - y) * (h3in.h - h2) : 0)
  const wt = s1.h - h2 + (1 - y) * (h3in.h - h4),
    wnet = wt - (1 - y) * wp1 - wp2,
    eta = wnet / qin
  // baseline: simple Rankine at same pb, Tt, pc
  const b2 = atS(pc, s1.s),
    bh2 = s1.h - et * (s1.h - b2.h),
    bwp = 0.001 * (pb - pc) * 1000,
    beta = (s1.h - bh2 - bwp) / (s1.h - (hf(Tc) + bwp)),
    xPlain = Math.min(1, (bh2 - hf(Tc)) / hfg(Tc))
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const L = 70,
      T = 24,
      w = W * 0.55 - 70,
      h = H - 80,
      sMax = 10,
      TmX = 700,
      X = (s: number) => L + (s / sMax) * w,
      Y = (t: number) => T + h - (t / TmX) * h
    g.strokeStyle = '#26324a'
    g.fillStyle = C.axis
    g.font = '11px sans-serif'
    for (let t = 0; t <= 700; t += 100) {
      g.beginPath()
      g.moveTo(L, Y(t))
      g.lineTo(L + w, Y(t))
      g.stroke()
      g.fillText(String(t), 36, Y(t) + 4)
    }
    for (let s = 0; s <= 10; s += 2) g.fillText(String(s), X(s) - 4, T + h + 14)
    g.fillText('s (kJ/kg·K)', L + w / 2 - 25, T + h + 32)
    g.fillText('T (°C)', 8, T - 6)
    g.strokeStyle = C.axis
    g.lineWidth = 2
    g.beginPath()
    for (let t = 0; t <= 373; t += 4) g[t ? 'lineTo' : 'moveTo'](X(sf(t)), Y(t))
    g.stroke()
    g.beginPath()
    for (let t = 373; t >= 0; t -= 4) g.lineTo(X(sg(t)), Y(t))
    g.stroke()
    const Tb = Tsat(pb),
      path: [number, number][] = [[sf(Tc), Tc]]
    for (let k = 0; k <= 12; k++)
      path.push([sf(Tc) + (sf(Tb) - sf(Tc)) * (k / 12), Tc + (Tb - Tc) * (k / 12)])
    path.push([sg(Tb), Tb])
    for (let k = 1; k <= 12; k++) {
      const T_ = Tb + ((Tt - Tb) * k) / 12
      path.push([superheat(pb, T_).s, T_])
    }
    path.push([s2, T2r])
    if (rh) {
      for (let k = 1; k <= 8; k++) {
        const T_ = T2r + ((Tt - T2r) * k) / 8
        path.push([s2 + (h3in.s - s2) * (k / 8), T_])
      }
    }
    path.push([sf(Tc) + x4 * sfg(Tc), Tc])
    path.push([sf(Tc), Tc])
    g.fillStyle = 'rgba(91,140,255,.18)'
    g.strokeStyle = C.blue
    g.lineWidth = 3
    g.beginPath()
    path.forEach(([s, t], i) => (i ? g.lineTo(X(s), Y(t)) : g.moveTo(X(s), Y(t))))
    g.fill()
    g.stroke()
    text(g, rg ? `bleed fraction y = ${y.toFixed(3)}` : 'no regeneration', L + 12, T + 20, C.text, 12)
    const bx = W * 0.62,
      bw = W - bx - 24,
      mk = (i: number, v: number, col: string, lab: string) => {
        g.fillStyle = col
        g.fillRect(bx + 10 + i * (bw / 2.2), 60 + (1 - v / 0.5) * (H - 160), bw / 3, (v / 0.5) * (H - 160))
        text(g, lab, bx + 4 + i * (bw / 2.2), H - 80, C.text, 11)
        text(
          g,
          (v * 100).toFixed(1) + '%',
          bx + 10 + i * (bw / 2.2),
          54 + (1 - v / 0.5) * (H - 160),
          C.text,
          12,
        )
      }
    mk(0, beta, C.axis, 'plain Rankine')
    mk(1, eta, C.green, 'this cycle')
    text(g, 'thermal efficiency', bx, 24, C.text, 12)
    text(
      g,
      `exit quality: plain ${xPlain.toFixed(2)} → ${x4.toFixed(2)}`,
      bx,
      H - 44,
      x4 < 0.88 ? C.red : C.green,
      12,
    )
  }
  return (
    <Lab2D
      title="Reheat and regenerative (open feed-water heater) Rankine cycle"
      sub="how real power plants raise η and dry the exhaust"
      draw={draw}
      readout={`w_{net}=${wnet.toFixed(0)},\\ q_{in}=${qin.toFixed(0)}\\ \\text{kJ/kg}\\qquad \\eta=${(eta * 100).toFixed(1)}\\%\\ (\\text{plain: }${(beta * 100).toFixed(1)}\\%)\\qquad x_{exit}=${x4.toFixed(2)}${rg ? `\\qquad y=\\dfrac{h_7-h_6}{h_2-h_6}=${y.toFixed(3)}` : ''}`}
      controls={
        <>
          <Slider
            label="p_b"
            name="boiler pressure"
            def="Boiler (HP turbine inlet) pressure."
            value={pb}
            min={4}
            max={20}
            step={0.5}
            unit=" MPa"
            onChange={setPb}
          />
          <Slider
            label="T_t"
            name="turbine inlet temperature"
            def="Temperature of the steam entering the HP turbine and, if reheating, the LP turbine."
            value={Tt}
            min={400}
            max={620}
            step={10}
            unit=" °C"
            onChange={setTt}
          />
          <Slider
            label="p_m"
            name="intermediate pressure"
            def="Pressure at which the steam leaves the HP turbine: reheat and bleed (feed-water heating) both happen here. A good value is about 15–25 % of the boiler pressure."
            value={pm}
            min={0.3}
            max={8}
            step={0.1}
            unit=" MPa"
            onChange={setPm}
          />
          <Slider
            label="p_c"
            name="condenser pressure"
            def="Condenser pressure."
            value={pc}
            min={0.005}
            max={0.05}
            step={0.005}
            unit=" MPa"
            onChange={setPc}
          />
          <Slider
            label="\eta_t"
            name="turbine efficiency"
            def="Isentropic efficiency of both turbine stages."
            value={et}
            min={0.7}
            max={1}
            step={0.01}
            unit=""
            onChange={setEt}
          />
          <div style={{ display: 'flex', gap: 6 }}>
            <Btn on={rh} onClick={() => setRh(!rh)}>
              Reheat {rh ? 'ON' : 'OFF'}
            </Btn>
            <Btn on={rg} onClick={() => setRg(!rg)}>
              Regen {rg ? 'ON' : 'OFF'}
            </Btn>
          </div>
          <Note>
            Reheat sends the partly-expanded steam back to the boiler: it adds heat at high temperature and
            keeps the final steam dry (blue loop reaches the dome edge further right). Regeneration bleeds a
            fraction y of steam to warm the feed-water, so less heat is added at low temperature — raising the
            average temperature of heat addition and η. Compare with the plain cycle bar.
          </Note>
        </>
      }
    />
  )
}
