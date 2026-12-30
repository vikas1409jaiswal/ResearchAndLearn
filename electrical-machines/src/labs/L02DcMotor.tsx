import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'

type Kind = 'shunt' | 'series' | 'sep'
export default function L02DcMotor() {
  const [kind, setKind] = useState<Kind>('shunt')
  const Ra = 0.5
  const [V, setV] = useState(220),
    [Rext, setRext] = useState(0),
    [flux, setFlux] = useState(1),
    [TL, setTL] = useState(20)
  const K = 1.2 // V·s/rad at rated flux
  const Rs = 0.3 // series field
  const omega = (T: number): number => {
    if (kind === 'series') {
      const k = 0.06
      const I = Math.sqrt(Math.max(T, 0.01) / k)
      return (V - I * (Ra + Rext + Rs)) / (k * I)
    }
    const phi = kind === 'sep' ? flux : 1,
      Kp = K * phi
    return (V - (T / Kp) * (Ra + Rext)) / Kp
  }
  const Ts: number[] = [],
    ws: number[] = []
  for (let T = 2; T <= 90; T += 1) {
    Ts.push(T)
    ws.push(Math.max(0, Math.min(omega(T), 400)))
  }
  const wL = Math.max(0, Math.min(omega(TL), 400)),
    Ia = kind === 'series' ? Math.sqrt(TL / 0.06) : TL / (K * (kind === 'sep' ? flux : 1))
  const eff = ((TL * wL) / (TL * wL + Ia * Ia * (Ra + Rext) + 100)) * 100
  const draw = (g: CanvasRenderingContext2D, W: number, H: number, t: number) => {
    const { X, Y } = plotBox(g, { x: 60, y: 24, w: W - 300, h: H - 80 }, [{ x: Ts, y: ws, color: C.blue }], {
      xr: [0, 90],
      yr: [0, 400],
      xlabel: 'torque (N·m)',
      ylabel: 'speed ω (rad/s)',
    })
    g.fillStyle = C.red
    g.beginPath()
    g.arc(X(TL), Y(wL), 6, 0, 7)
    g.fill()
    const cx = W - 125,
      cy = H / 2 - 10,
      r = 62,
      ang = t * (wL / 60)
    g.strokeStyle = C.text
    g.lineWidth = 3
    g.beginPath()
    g.arc(cx, cy, r, 0, 7)
    g.stroke()
    g.strokeStyle = C.orange
    g.lineWidth = 5
    g.beginPath()
    g.moveTo(cx, cy)
    g.lineTo(cx + r * 0.85 * Math.cos(ang), cy + r * 0.85 * Math.sin(ang))
    g.stroke()
    g.fillStyle = C.axis
    g.font = '12px sans-serif'
    g.textAlign = 'center'
    g.fillText(`${((wL * 60) / (2 * Math.PI)).toFixed(0)} rpm`, cx, cy + r + 24)
    g.textAlign = 'left'
  }
  return (
    <Lab2D
      title="DC motor — speed–torque characteristics"
      sub="V, armature resistance and flux set the curve; the load torque picks the operating point"
      animate
      draw={draw}
      readout={`\\omega=\\dfrac{V-I_aR}{K\\phi}\\quad T=K\\phi I_a\\quad \\text{at load: }\\omega=${wL.toFixed(0)}\\ \\text{rad/s},\\ I_a=${Ia.toFixed(1)}\\ \\text{A},\\ \\eta\\approx${eff.toFixed(0)}\\%`}
      controls={
        <>
          <Choice
            label="Motor type"
            value={kind}
            options={[
              ['shunt', 'Shunt (constant flux)'],
              ['sep', 'Separately excited'],
              ['series', 'Series (flux ∝ Ia)'],
            ]}
            onChange={setKind}
          />
          <Slider
            label="V"
            value={V}
            min={100}
            max={250}
            step={5}
            unit=" V"
            name="armature voltage"
            def="Raising V shifts the whole speed–torque line upward: the basis of Ward–Leonard / chopper speed control."
            onChange={setV}
          />
          <Slider
            label="R_{ext}"
            value={Rext}
            min={0}
            max={3}
            step={0.1}
            unit=" Ω"
            name="series resistance"
            def="Resistance in the armature circuit makes the line steeper (poorer regulation), wasting power."
            onChange={setRext}
          />
          {kind === 'sep' && (
            <Slider
              label="\phi"
              value={flux}
              min={0.5}
              max={1.2}
              step={0.05}
              unit=" pu"
              name="field flux"
              def="Weakening the field raises no-load speed above base speed."
              onChange={setFlux}
            />
          )}
          <Slider
            label="T_L"
            value={TL}
            min={2}
            max={90}
            step={1}
            unit=" N·m"
            name="load torque"
            def="Torque demanded by the mechanical load; the motor settles where its torque equals it."
            onChange={setTL}
          />
          <Note>
            Shunt: nearly constant speed. Series: very high torque at low speed and a dangerous runaway at
            light load. Armature-voltage control gives constant-torque operation; field weakening gives
            constant-power operation above base speed.
          </Note>
        </>
      }
    />
  )
}
