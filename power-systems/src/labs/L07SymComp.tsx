import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text, arrow } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L07SymComp() {
  const [v, set] = useVals({ Vb: 1, tb: 240, Vc: 1, tc: 120 })
  const rad = (d: number) => (d * Math.PI) / 180,
    cx = (m: number, d: number) => [m * Math.cos(rad(d)), m * Math.sin(rad(d))] as [number, number]
  const A = cx(1, 0),
    B = cx(v.Vb, v.tb),
    Cc = cx(v.Vc, v.tc),
    mul = (u: [number, number], w: [number, number]): [number, number] => [
      u[0] * w[0] - u[1] * w[1],
      u[0] * w[1] + u[1] * w[0],
    ]
  const a1 = cx(1, 120),
    a2 = cx(1, 240),
    add3 = (p: [number, number], q: [number, number], r: [number, number]): [number, number] => [
      (p[0] + q[0] + r[0]) / 3,
      (p[1] + q[1] + r[1]) / 3,
    ]
  const V0 = add3(A, B, Cc),
    V1 = add3(A, mul(a1, B), mul(a2, Cc)),
    V2 = add3(A, mul(a2, B), mul(a1, Cc)),
    mg = (z: [number, number]) => Math.hypot(z[0], z[1]),
    UF = mg(V1) > 1e-9 ? (mg(V2) / mg(V1)) * 100 : 0
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const sc = Math.min(W * 0.18, H * 0.3),
      cxl = W * 0.22,
      cyl = H * 0.5
    g.strokeStyle = C.axis
    g.beginPath()
    g.arc(cxl, cyl, sc, 0, 7)
    g.stroke()
    text(g, 'unbalanced phasors (Va = 1 at 0°)', cxl - 90, 30, C.text, 12)
    const P = [
      [A, C.red, 'a'],
      [B, C.green, 'b'],
      [Cc, C.blue, 'c'],
    ] as [[number, number], string, string][]
    P.forEach(([z, col, nm]) => {
      arrow(g, cxl, cyl, cxl + z[0] * sc, cyl - z[1] * sc, col, 3, 9)
      text(g, nm, cxl + z[0] * sc + 6, cyl - z[1] * sc, col, 13)
    })
    const bx = W * 0.5,
      bw = W * 0.12
    text(g, 'sequence components |V| [pu]', bx, 30, C.text, 12)
    const bars = [
      ['V0', mg(V0), C.orange],
      ['V1', mg(V1), C.green],
      ['V2', mg(V2), C.red],
    ] as [string, number, string][]
    bars.forEach(([nm, m, col], i) => {
      const hh = (m / 1.5) * (H * 0.6),
        x = bx + i * (bw + 20)
      g.fillStyle = col
      g.fillRect(x, H * 0.85 - hh, bw, hh)
      text(g, nm, x + 8, H * 0.85 + 18, col, 13)
      text(g, m.toFixed(3), x + 4, H * 0.85 - hh - 6, C.text, 11)
    })
  }
  return (
    <Lab2D
      title="Symmetrical components of an unbalanced set"
      sub="Fortescue: any three-phase set splits into positive, negative and zero sequence"
      draw={draw}
      readout={`V_0=\\tfrac13(V_a+V_b+V_c)=${fmt(mg(V0), 3)}\\quad V_1=\\tfrac13(V_a+aV_b+a^2V_c)=${fmt(mg(V1), 3)}\\quad V_2=\\tfrac13(V_a+a^2V_b+aV_c)=${fmt(mg(V2), 3)}\\quad \\dfrac{|V_2|}{|V_1|}=${fmt(UF, 1)}\\%`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="Vb"
            label={'|V_b|'}
            name="magnitude of phase b"
            def="Size of the phase b voltage. Phase a is fixed at 1 pu, and a balanced set also has 1 here."
            min={0.3}
            max={1.5}
            step={0.05}
            unit=" pu"
          />
          <Sl
            v={v}
            set={set}
            k="tb"
            label={'\\angle V_b'}
            name="angle of phase b"
            def="Angle of the phase b voltage measured from phase a. It is 240° in a balanced set."
            min={180}
            max={300}
            step={5}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="Vc"
            label={'|V_c|'}
            name="magnitude of phase c"
            def="Size of the phase c voltage. Phase a is fixed at 1 pu, and a balanced set also has 1 here."
            min={0.3}
            max={1.5}
            step={0.05}
            unit=" pu"
          />
          <Sl
            v={v}
            set={set}
            k="tc"
            label={'\\angle V_c'}
            name="angle of phase c"
            def="Angle of the phase c voltage measured from phase a. It is 120° in a balanced set."
            min={60}
            max={180}
            step={5}
            unit="°"
          />
          <Note>
            {
              'With the operator a = 1 at 120 degrees, a balanced positive-sequence set (b lagging a by 120°, c by 240°) has only V1 = 1. Change the magnitude or angle of any phase and negative (V2) and zero (V0) sequences appear. Unbalance is measured by |V2|/|V1|; a few percent can overheat induction motors. The method is useful because the three sequence networks are decoupled in a balanced system: each can be solved on its own and the results combined at the fault. Defaults give a balanced set.'
            }
          </Note>
        </>
      }
    />
  )
}
