import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

const ENDS = {
  pp: ['Pinned–pinned', 1],
  fp: ['Fixed–pinned', 0.7],
  ff: ['Fixed–fixed', 0.5],
  fc: ['Fixed–free (flagpole)', 2],
} as const
type E = keyof typeof ENDS
export default function L03Column() {
  const [end, setEnd] = useState<E>('pp')
  const [L, setL] = useState(2),
    [d, setD] = useState(40),
    [Pl, setP] = useState(0.5)
  const E_ = 200e3,
    sy = 250,
    K = ENDS[end][1]
  const I = (Math.PI * d ** 4) / 64,
    A = (Math.PI * d * d) / 4,
    r = d / 4
  const Pcr = (Math.PI ** 2 * E_ * I) / (K * L * 1000) ** 2 / 1000
  const Py = (sy * A) / 1000,
    lam = (K * L * 1000) / r
  const Pcap = Math.min(Pcr, Py),
    P = Pl * Pcap
  const draw = (g: CanvasRenderingContext2D, W: number, H: number, t: number) => {
    const ls: number[] = [],
      pc: number[] = [],
      py: number[] = []
    for (let l = 20; l <= 250; l += 5) {
      ls.push(l)
      pc.push(Math.min((Math.PI ** 2 * E_ * A) / (l * l) / 1000, Py * 1.6))
      py.push(Py)
    }
    const pw = W - 300
    const { X, Y } = plotBox(
      g,
      { x: 60, y: 24, w: pw, h: H - 80 },
      [
        { x: ls, y: pc, color: C.blue, label: 'Euler' },
        { x: ls, y: py, color: C.orange, label: 'yield' },
      ],
      { xr: [20, 250], yr: [0, Py * 1.6], xlabel: 'slenderness KL/r', ylabel: 'P (kN)' },
    )
    const px = X(Math.min(250, Math.max(20, lam))),
      py2 = Y(Math.min(Py * 1.6, Pcr))
    g.fillStyle = C.red
    g.beginPath()
    g.arc(px, py2, 6, 0, 7)
    g.fill()
    text(g, `this column  ${lam.toFixed(0)}`, px + 8, py2 - 8, C.red, 12)
    const cx = W - 140,
      top = 60,
      h = H - 160,
      ratio = P / Pcr
    const amp = Math.min(40, 8 + 60 * Math.max(0, ratio - 0.6)) * Math.sin(t * 2) * (ratio > 0.6 ? 1 : 0.15)
    g.strokeStyle = C.text
    g.lineWidth = 6
    g.beginPath()
    for (let i = 0; i <= 40; i++) {
      const s = i / 40
      const shape =
        end === 'pp'
          ? Math.sin(Math.PI * s)
          : end === 'ff'
            ? (1 - Math.cos(2 * Math.PI * s)) / 2
            : end === 'fc'
              ? 1 - Math.cos((Math.PI / 2) * s)
              : Math.sin(Math.PI * s * 1.2) * (1 - s * 0.5) * 1.2
      const x = cx + amp * shape,
        y = top + s * h
      if (i) g.lineTo(x, y)
      else g.moveTo(x, y)
    }
    g.stroke()
    g.strokeStyle = C.orange
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(cx, top - 38)
    g.lineTo(cx, top - 4)
    g.stroke()
    text(g, `P = ${P.toFixed(0)} kN`, cx - 30, top - 44, C.orange, 12)
    text(
      g,
      Pl >= 0.999 ? 'AT CAPACITY' : `P/Pcap = ${(Pl * 100).toFixed(0)} %`,
      cx - 40,
      top + h + 30,
      Pl >= 0.999 ? C.red : C.green,
      13,
    )
  }
  return (
    <Lab2D
      title="Euler buckling of a column"
      sub="solid circular steel column, E = 200 GPa, σy = 250 MPa"
      animate
      draw={draw}
      readout={`P_{cr}=\\dfrac{\\pi^2EI}{(KL)^2}=${Pcr.toFixed(1)}\\ \\text{kN}\\quad \\lambda=\\dfrac{KL}{r}=${lam.toFixed(0)}\\quad P_{yield}=${Py.toFixed(0)}\\ \\text{kN}\\quad ${Pcr > Py ? '\\text{crushes (short)}' : '\\text{buckles (slender)}'}`}
      controls={
        <>
          <Choice
            label="End conditions"
            value={end}
            options={(Object.keys(ENDS) as E[]).map(
              (k) => [k, `${ENDS[k][0]} (K = ${ENDS[k][1]})`] as [E, string],
            )}
            onChange={setEnd}
          />
          <Slider
            label="L"
            value={L}
            min={0.3}
            max={5}
            step={0.1}
            unit=" m"
            name="column length"
            def="Critical load falls with the square of the effective length."
            onChange={setL}
          />
          <Slider
            label="d"
            value={d}
            min={15}
            max={100}
            step={1}
            unit=" mm"
            name="diameter"
            def="I grows with d⁴, so slimmer columns buckle far sooner."
            onChange={setD}
          />
          <Slider
            label="P/P_{cap}"
            value={Pl}
            min={0}
            max={1}
            step={0.02}
            unit=""
            name="applied load fraction"
            def="Fraction of the governing capacity (min of buckling and yield). Near 1 the column wobbles toward buckling."
            onChange={setP}
          />
          <Note>
            Euler's formula only applies to slender columns (large KL/r). Below that the column simply crushes
            at σy·A. End fixity matters hugely: a fixed–free flagpole carries a quarter of the load of a
            pinned–pinned column.
          </Note>
        </>
      }
    />
  )
}
