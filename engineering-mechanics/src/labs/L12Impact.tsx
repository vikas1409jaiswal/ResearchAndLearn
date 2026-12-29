import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L12Impact() {
  const [v, set] = useVals({ m1: 2, m2: 1, u1: 4, u2: -1, e: 0.8 })
  const M = v.m1 + v.m2
  const w1 = ((v.m1 - v.e * v.m2) * v.u1 + (1 + v.e) * v.m2 * v.u2) / M,
    w2 = ((v.m2 - v.e * v.m1) * v.u2 + (1 + v.e) * v.m1 * v.u1) / M
  const KE0 = 0.5 * v.m1 * v.u1 ** 2 + 0.5 * v.m2 * v.u2 ** 2,
    KE1 = 0.5 * v.m1 * w1 ** 2 + 0.5 * v.m2 * w2 ** 2
  const p0 = v.m1 * v.u1 + v.m2 * v.u2,
    p1 = v.m1 * w1 + v.m2 * w2
  const draw = (g: CanvasRenderingContext2D, W: number, H: number, tm: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const T = 6,
      t = tm % T,
      tc = 2.5,
      x0 = W / 2,
      sc = 40,
      y = H * 0.35,
      s1 = 34 + v.m1 * 7,
      s2 = 34 + v.m2 * 7
    // positions: they meet (touching) at x0 at tc
    const g1 = (tt: number) => (tt < tc ? x0 + v.u1 * (tt - tc) * sc * 0.4 : x0 + w1 * (tt - tc) * sc * 0.4),
      g2 = (tt: number) => (tt < tc ? x0 + v.u2 * (tt - tc) * sc * 0.4 : x0 + w2 * (tt - tc) * sc * 0.4)
    const a = g1(t),
      b = g2(t)
    g.strokeStyle = C.axis
    g.beginPath()
    g.moveTo(20, y + 30)
    g.lineTo(W - 20, y + 30)
    g.stroke()
    g.fillStyle = C.blue
    g.fillRect(a - s1, y - s1 + 30, s1, s1)
    text(g, `m₁ = ${v.m1}`, a - s1 + 4, y + 20, '#fff', 12)
    g.fillStyle = C.orange
    g.fillRect(b, y - s2 + 30, s2, s2)
    text(g, `m₂ = ${v.m2}`, b + 4, y + 20, '#000', 12)
    text(g, t < tc ? 'before impact' : 'after impact', 30, 30, C.text, 14)
    const bars = [
      ['p before', p0, C.axis],
      ['p after', p1, C.green],
      ['KE before', KE0, C.axis],
      ['KE after', KE1, C.orange],
    ] as [string, number, string][]
    const by = H - 70,
      bh = H * 0.28,
      mx = Math.max(KE0, Math.abs(p0) * 3, 1)
    bars.forEach(([lab, val, col], i) => {
      const x = 60 + (i * (W - 120)) / 4,
        hh = (Math.abs(val) / (i < 2 ? mx / 3 : mx)) * bh
      g.fillStyle = col
      g.fillRect(x, by - hh, 50, hh)
      text(g, `${val.toFixed(1)}`, x, by - hh - 6, C.text, 12)
      text(g, lab, x - 4, by + 16, C.text, 11)
    })
  }
  return (
    <Lab2D
      title="Direct central impact"
      sub="momentum is conserved; kinetic energy is not — the coefficient of restitution e decides"
      animate
      draw={draw}
      readout={`v_1'=${fmt(w1, 2)},\\ v_2'=${fmt(w2, 2)}\\ \\text{m/s}\\quad \\Sigma p:\\ ${fmt(p0, 2)}\\to${fmt(p1, 2)}\\quad KE:\\ ${fmt(KE0, 2)}\\to${fmt(KE1, 2)}\\ \\text{J}\\ (\\text{lost }${fmt(KE0 - KE1, 2)}\\ \\text{J})\\quad e=\\dfrac{v_2'-v_1'}{u_1-u_2}=${fmt(v.e, 2)}`}
      controls={
        <>
          <Slider
            label="m_1"
            name="mass 1"
            def="Mass of the left body."
            value={v.m1}
            min={0.5}
            max={5}
            step={0.5}
            unit=" kg"
            onChange={(q) => set('m1', q)}
          />
          <Slider
            label="m_2"
            name="mass 2"
            def="Mass of the right body."
            value={v.m2}
            min={0.5}
            max={5}
            step={0.5}
            unit=" kg"
            onChange={(q) => set('m2', q)}
          />
          <Slider
            label="u_1"
            name="initial velocity 1"
            def="Velocity of body 1 before impact (positive to the right)."
            value={v.u1}
            min={0.5}
            max={8}
            step={0.5}
            unit=" m/s"
            onChange={(q) => set('u1', q)}
          />
          <Slider
            label="u_2"
            name="initial velocity 2"
            def="Velocity of body 2 before impact (negative to the left)."
            value={v.u2}
            min={-8}
            max={0}
            step={0.5}
            unit=" m/s"
            onChange={(q) => set('u2', q)}
          />
          <Slider
            label="e"
            name="coefficient of restitution"
            def="0 = perfectly plastic (bodies stick), 1 = perfectly elastic."
            value={v.e}
            min={0}
            max={1}
            step={0.05}
            unit=""
            onChange={(q) => set('e', q)}
          />
          <Note>
            During the short impact the internal forces are huge and equal and opposite, so total momentum is
            conserved: m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂. A second equation comes from the coefficient of restitution,
            the ratio of separation to approach speed. e = 1 conserves kinetic energy too (elastic); e = 0
            loses the maximum (bodies move together at the common velocity). The energy lost is
            ½·m₁m₂/(m₁+m₂)·(1−e²)(u₁−u₂)².
          </Note>
        </>
      }
    />
  )
}
