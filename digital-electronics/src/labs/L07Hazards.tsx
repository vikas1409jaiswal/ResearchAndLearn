import { useState } from 'react'
import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'

/** f = AB + A'C with B = C = 1: the classic static-1 hazard, seen with real gate delays. */
export default function L07Hazards() {
  const [dN, setDN] = useState(1.5),
    [dA, setDA] = useState(1),
    [dO, setDO] = useState(1)
  const [fall, setFall] = useState(true),
    [cons, setCons] = useState(false)
  const t0 = 3,
    T = 12,
    N = 480
  const A0 = (t: number) => (fall ? (t < t0 ? 1 : 0) : t < t0 ? 0 : 1)
  const An = (t: number) => 1 - A0(t - dN)
  const T1 = (t: number) => A0(t - dA)
  const T2 = (t: number) => An(t - dA)
  const F = (t: number) => T1(t - dO) | T2(t - dO) | (cons ? 1 : 0)
  const ts = Array.from({ length: N }, (_, i) => (i / (N - 1)) * T)
  const fv = ts.map(F),
    glitch = fv.some((v, i) => v === 0 && ts[i] > t0)
  const gw = glitch ? fv.filter((v, i) => v === 0 && ts[i] > t0).length * (T / (N - 1)) : 0
  const draw = (g: CanvasRenderingContext2D, W: number) => {
    const x0 = 70,
      wv = Math.max(180, W - 70 - 270),
      sx = wv / T
    const rows: [string, (t: number) => number, string][] = [
      ['A', A0, C.yellow],
      ["A'", An, C.purple],
      ['AB', T1, C.blue],
      ["A'C", T2, C.cyan],
      ['f', F, C.green],
    ]
    rows.forEach(([nm, fn, col], r) => {
      const y = 36 + r * 64
      text(g, nm, 18, y + 6, col, 14)
      g.strokeStyle = col
      g.lineWidth = 2
      g.beginPath()
      ts.forEach((t, i) => {
        const yy = y + 10 - fn(t) * 28
        i ? g.lineTo(x0 + t * sx, y + 10 - fn(ts[i - 1]) * 28) : g.moveTo(x0, yy)
        g.lineTo(x0 + t * sx, yy)
      })
      g.stroke()
    })
    g.strokeStyle = 'rgba(255,255,255,.25)'
    g.setLineDash([4, 4])
    g.beginPath()
    g.moveTo(x0 + t0 * sx, 16)
    g.lineTo(x0 + t0 * sx, 36 + 5 * 64 - 30)
    g.stroke()
    g.setLineDash([])
    text(g, 'A changes', x0 + t0 * sx + 4, 22, C.axis, 11)
    if (glitch) {
      const i = fv.findIndex((v, k) => v === 0 && ts[k] > t0)
      g.fillStyle = 'rgba(255,85,96,.25)'
      g.fillRect(x0 + ts[i] * sx - 2, 36 + 4 * 64 - 22, gw * sx + 4, 60)
      text(g, `glitch ${gw.toFixed(1)} ns`, x0 + ts[i] * sx, 36 + 4 * 64 - 28, C.red, 13)
    }
    text(
      g,
      glitch ? 'static-1 hazard: f dips to 0 although it should stay 1' : 'output steady at 1 — no glitch',
      x0,
      36 + 5 * 64,
      glitch ? C.red : C.green,
      14,
    )
    // K-map (A rows, BC columns in Gray order)
    const kx = x0 + wv + 34,
      ky = 56,
      cs = 38,
      cols = ['00', '01', '11', '10'],
      ones = [
        [0, 1],
        [0, 2],
        [1, 2],
        [1, 3],
      ]
    text(g, "K-map  f = AB + A'C", kx, 28, C.text, 12)
    text(g, 'A\\BC', kx - 2, ky - 4, C.axis, 11)
    cols.forEach((c, j) => text(g, c, kx + 24 + j * cs + cs / 2, ky - 4, C.axis, 11, 'center'))
    ;[0, 1].forEach((a) => {
      text(g, String(a), kx + 8, ky + 22 + a * cs, C.axis, 11)
      cols.forEach((_, j) => {
        const on = ones.some(([r, c]) => r === a && c === j)
        g.fillStyle = on ? '#1e3a2a' : '#141c2b'
        g.fillRect(kx + 24 + j * cs + 1, ky + a * cs + 1, cs - 2, cs - 2)
        text(
          g,
          on ? '1' : '0',
          kx + 24 + j * cs + cs / 2,
          ky + a * cs + 25,
          on ? C.green : C.axis,
          14,
          'center',
        )
      })
    })
    g.lineWidth = 2.5
    g.strokeStyle = C.cyan
    g.strokeRect(kx + 24 + cs + 3, ky + 3, 2 * cs - 6, cs - 6)
    g.strokeStyle = C.blue
    g.strokeRect(kx + 24 + 2 * cs + 5, ky + cs + 5, 2 * cs - 10, cs - 10)
    if (cons) {
      g.strokeStyle = C.orange
      g.setLineDash([4, 3])
      g.strokeRect(kx + 24 + 2 * cs + 8, ky + 8, cs - 16, 2 * cs - 16)
      g.setLineDash([])
      text(g, 'BC bridges the two groups', kx, ky + 2 * cs + 22, C.orange, 11)
    } else text(g, 'two groups only touch: hazard', kx, ky + 2 * cs + 22, C.axis, 11)
  }
  return (
    <Lab2D
      title="Static hazard in f = AB + A′C (B = C = 1)"
      sub="unequal gate delays create a glitch; the consensus term removes it"
      draw={draw}
      readout={`f=AB+\\bar AC\\xrightarrow{B=C=1}A+\\bar A=1\\ \\text{(ideal)}\\qquad \\text{glitch width}\\approx t_{d,NOT}=${glitch ? gw.toFixed(1) : '0'}\\text{ ns}\\quad f'=AB+\\bar AC+BC`}
      controls={
        <>
          <Btn on={fall} onClick={() => setFall(true)}>
            A falls 1→0
          </Btn>
          <Btn on={!fall} onClick={() => setFall(false)}>
            A rises 0→1
          </Btn>
          <Btn on={cons} onClick={() => setCons(!cons)}>
            Add consensus term BC
          </Btn>
          <Slider
            label="t_{NOT}"
            value={dN}
            min={0}
            max={3}
            step={0.1}
            unit=" ns"
            name="inverter delay"
            def="Delay of the NOT gate producing A′ — the extra delay on the A′ path is what opens the gap."
            onChange={setDN}
          />
          <Slider
            label="t_{AND}"
            value={dA}
            min={0.2}
            max={3}
            step={0.1}
            unit=" ns"
            name="AND delay"
            def="Delay of each AND gate."
            onChange={setDA}
          />
          <Slider
            label="t_{OR}"
            value={dO}
            min={0.2}
            max={3}
            step={0.1}
            unit=" ns"
            name="OR delay"
            def="Delay of the OR gate."
            onChange={setDO}
          />
          <Note>
            With A falling, AB turns off one AND-delay after A, but A′C turns on a NOT-delay later: for that
            interval both product terms are 0 and f glitches low. A rising edge is safe (the new term turns on
            before the old one lets go). On the K-map a static-1 hazard exists exactly when two adjacent 1s
            are covered by different groups; adding the redundant group BC overlaps them. In synchronous
            design glitches are harmless if they settle before the clock edge — but never feed such a signal
            to an asynchronous input or clock.
          </Note>
        </>
      }
    />
  )
}
