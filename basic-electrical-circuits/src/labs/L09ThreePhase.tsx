import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { arrow, C, plotBox, text } from '@shared/draw'

type Conn = 'star' | 'delta'
export default function L09ThreePhase() {
  const [Vp, setVp] = useState(230),
    [phi, setPhi] = useState(30),
    [Z, setZ] = useState(20),
    [conn, setConn] = useState<Conn>('star')
  const VL = Math.sqrt(3) * Vp // supply is line-line VL; star load sees Vp, delta load sees VL
  const Vph = conn === 'star' ? Vp : VL,
    Iph = Vph / Z,
    IL = conn === 'star' ? Iph : Math.sqrt(3) * Iph
  const P = Math.sqrt(3) * VL * IL * Math.cos((phi * Math.PI) / 180),
    S = Math.sqrt(3) * VL * IL
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const th: number[] = [],
      va: number[] = [],
      vb: number[] = [],
      vc: number[] = [],
      pt: number[] = []
    const ph = (phi * Math.PI) / 180
    for (let d = 0; d <= 720; d += 4) {
      const a = (d * Math.PI) / 180
      th.push(d)
      const A = Math.sin(a),
        B = Math.sin(a - (2 * Math.PI) / 3),
        Cc = Math.sin(a + (2 * Math.PI) / 3)
      va.push(A)
      vb.push(B)
      vc.push(Cc)
      pt.push(
        (A * Math.sin(a - ph) +
          B * Math.sin(a - (2 * Math.PI) / 3 - ph) +
          Cc * Math.sin(a + (2 * Math.PI) / 3 - ph)) /
          1.5,
      )
    }
    const pw = (w - 130) * 0.62
    plotBox(
      g,
      { x: 60, y: 24, w: pw, h: (h - 110) * 0.55 },
      [
        { x: th, y: va, color: C.red, label: 'a' },
        { x: th, y: vb, color: C.green, label: 'b' },
        { x: th, y: vc, color: C.blue, label: 'c' },
      ],
      { xr: [0, 720], yr: [-1.2, 1.2], ylabel: 'phase voltages (pu)' },
    )
    plotBox(
      g,
      { x: 60, y: 24 + (h - 110) * 0.55 + 40, w: pw, h: (h - 110) * 0.32 },
      [{ x: th, y: pt, color: C.orange, label: 'total instantaneous power p(t) (pu of 1.5VI)' }],
      { xr: [0, 720], yr: [0, 1.2], xlabel: 'ωt (°)' },
    )
    const cx = 60 + pw + 80,
      cy = h * 0.4,
      R = Math.min(70, w - cx - 20)
    ;(
      [
        [0, C.red, 'Va'],
        [-120, C.green, 'Vb'],
        [120, C.blue, 'Vc'],
      ] as const
    ).forEach(([a, c, n]) => {
      const r = (a * Math.PI) / 180
      arrow(g, cx, cy, cx + R * Math.cos(r), cy - R * Math.sin(r), c, 3)
      text(g, n, cx + (R + 12) * Math.cos(r), cy - (R + 12) * Math.sin(r) + 4, c, 12, 'center')
    })
    arrow(g, cx, cy, cx + R * 0.85 * Math.cos(-ph), cy - R * 0.85 * Math.sin(-ph), C.orange, 2)
    text(g, 'Ia', cx + R * 0.95 * Math.cos(-ph), cy - R * 0.95 * Math.sin(-ph) + 12, C.orange, 12)
    text(g, `lines lead/lag by 120°`, cx, cy + R + 28, C.axis, 11, 'center')
  }
  return (
    <Lab2D
      title="Three-phase systems — star and delta"
      sub="balanced 3-phase supply; total instantaneous power is constant"
      draw={draw}
      readout={`V_L=\\sqrt3V_p=${VL.toFixed(0)}\\text{ V}\\quad I_L=${IL.toFixed(1)}\\text{ A}\\quad P=\\sqrt3V_LI_L\\cos\\phi=${(P / 1000).toFixed(2)}\\text{ kW}\\quad S=${(S / 1000).toFixed(2)}\\text{ kVA}\\quad ${conn === 'star' ? 'I_L=I_{ph}' : 'I_L=\\sqrt3I_{ph}'}`}
      controls={
        <>
          <Choice
            label="Load connection"
            value={conn}
            options={[
              ['star', 'Star (Y) load'],
              ['delta', 'Delta (Δ) load'],
            ]}
            onChange={setConn}
          />
          <Slider
            label="V_p"
            value={Vp}
            min={100}
            max={415}
            step={5}
            unit=" V"
            name="phase voltage of the supply"
            def="Line-to-neutral rms voltage; line-to-line is √3 times larger."
            onChange={setVp}
          />
          <Slider
            label="φ"
            value={phi}
            min={0}
            max={80}
            step={5}
            unit="°"
            name="load power-factor angle"
            def="Angle by which the phase current lags the phase voltage."
            onChange={setPhi}
          />
          <Slider
            label="Z"
            value={Z}
            min={5}
            max={60}
            step={1}
            unit=" Ω"
            name="load impedance per phase"
            def="Magnitude of each phase's impedance."
            onChange={setZ}
          />
          <Note>
            The three phases are 120° apart, and for a balanced load the three pulsating powers sum to a
            constant (flat orange line at cos φ) — a big reason three-phase machines run smoothly. Connecting
            the same load in delta puts √3 times the voltage across each phase, so it draws 3× the power of
            the star connection.
          </Note>
        </>
      }
    />
  )
}
