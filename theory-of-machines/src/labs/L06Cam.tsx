import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'

export default function L06Cam() {
  const [h, setH] = useState(20),
    [rise, setRise] = useState(90),
    [dwell, setDwell] = useState(60),
    [ret, setRet] = useState(90),
    [rpm, setRpm] = useState(600)
  const om = (rpm * 2 * Math.PI) / 60,
    Rb = 30
  // sequence: rise (SHM) – dwell – return (SHM) – dwell
  const d2 = rise + dwell,
    d3 = d2 + ret
  const lift = (deg: number) => {
    if (deg < rise) return (h / 2) * (1 - Math.cos((Math.PI * deg) / rise))
    if (deg < d2) return h
    if (deg < d3) return (h / 2) * (1 + Math.cos((Math.PI * (deg - d2)) / ret))
    return 0
  }
  const vel = (deg: number) => {
    if (deg < rise)
      return (((Math.PI * h * om) / (2 * rise * (Math.PI / 180))) * Math.sin((Math.PI * deg) / rise)) / 1000
    if (deg >= d2 && deg < d3)
      return (
        ((-(Math.PI * h * om) / (2 * ret * (Math.PI / 180))) * Math.sin((Math.PI * (deg - d2)) / ret)) / 1000
      )
    return 0
  }
  const acc = (deg: number) => {
    if (deg < rise)
      return (
        ((((Math.PI * om) ** 2 * h) / (2 * (rise * (Math.PI / 180)) ** 2)) *
          Math.cos((Math.PI * deg) / rise)) /
        1000
      )
    if (deg >= d2 && deg < d3)
      return (
        ((-((Math.PI * om) ** 2 * h) / (2 * (ret * (Math.PI / 180)) ** 2)) *
          Math.cos((Math.PI * (deg - d2)) / ret)) /
        1000
      )
    return 0
  }
  const th: number[] = [],
    s: number[] = [],
    v: number[] = [],
    a: number[] = []
  for (let d = 0; d <= 360; d += 2) {
    th.push(d)
    s.push(lift(d))
    v.push(vel(d))
    a.push(acc(d))
  }
  const amax = Math.max(...a.map(Math.abs))
  const bad = rise + dwell + ret > 360
  const draw = (g: CanvasRenderingContext2D, w: number, hh: number, t: number) => {
    const deg = (t * 60) % 360
    // cam profile (knife-edge follower), rotating
    const cx = 110,
      cy = hh * 0.35,
      k = Math.min(1.6, (hh * 0.3) / (Rb + h))
    g.save()
    g.translate(cx, cy)
    g.rotate((deg * Math.PI) / 180)
    g.beginPath()
    for (let d = 0; d <= 360; d += 3) {
      const r = (Rb + lift(d)) * k,
        ang = (-d * Math.PI) / 180 - Math.PI / 2 + 0
      const x = r * Math.cos(ang),
        y = r * Math.sin(ang)
      d ? g.lineTo(x, y) : g.moveTo(x, y)
    }
    g.closePath()
    g.fillStyle = C.blue + '55'
    g.fill()
    g.strokeStyle = C.blue
    g.lineWidth = 2
    g.stroke()
    g.restore()
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(cx, cy, 3, 0, 7)
    g.fill()
    const fy = cy - (Rb + lift(deg)) * k
    g.strokeStyle = C.orange
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(cx, fy)
    g.lineTo(cx, fy - 40)
    g.stroke()
    g.fillStyle = C.orange
    g.beginPath()
    g.moveTo(cx, fy)
    g.lineTo(cx - 6, fy - 10)
    g.lineTo(cx + 6, fy - 10)
    g.fill()
    const bx = 240,
      bw = w - bx - 30,
      ph = (hh - 120) / 3 - 4
    const mk = (i: number, curve: number[], col: string, lab: string) => {
      const { X, Y } = plotBox(
        g,
        { x: bx, y: 20 + i * (ph + 26), w: bw, h: ph },
        [{ x: th, y: curve, color: col, label: lab }],
        { xr: [0, 360] },
      )
      g.fillStyle = '#fff'
      g.beginPath()
      g.arc(X(deg), Y(curve[Math.round(deg / 2)]), 5, 0, 7)
      g.fill()
    }
    mk(0, s, C.orange, 'follower lift (mm)')
    mk(1, v, C.green, 'velocity (m/s)')
    mk(2, a, C.red, 'acceleration (m/s²)')
  }
  return (
    <Lab2D
      title="Cam and follower — SHM rise, dwell, return"
      sub="knife-edge follower on a disc cam; displacement, velocity and acceleration against cam angle"
      animate
      draw={draw}
      readout={
        bad
          ? '\\text{angles exceed } 360^\\circ \\text{— shorten rise/dwell/return}'
          : `s=\\frac h2\\left(1-\\cos\\frac{\\pi\\theta}{\\beta}\\right)\\quad v_{max}=\\frac{\\pi h\\omega}{2\\beta}\\quad a_{max}=\\frac{\\pi^2h\\omega^2}{2\\beta^2}=${amax.toFixed(1)}\\text{ m/s}^2`
      }
      controls={
        <>
          <Slider
            label="h"
            value={h}
            min={5}
            max={40}
            step={1}
            unit=" mm"
            name="follower lift"
            def="Total rise of the follower."
            onChange={setH}
          />
          <Slider
            label="β_{r}"
            value={rise}
            min={30}
            max={180}
            step={5}
            unit="°"
            name="rise angle"
            def="Cam rotation during the outward stroke."
            onChange={setRise}
          />
          <Slider
            label="β_{d}"
            value={dwell}
            min={0}
            max={120}
            step={5}
            unit="°"
            name="dwell at the top"
            def="Cam rotation during which the follower stays at maximum lift."
            onChange={setDwell}
          />
          <Slider
            label="β_{ret}"
            value={ret}
            min={30}
            max={180}
            step={5}
            unit="°"
            name="return angle"
            def="Cam rotation during the return stroke."
            onChange={setRet}
          />
          <Slider
            label="N"
            value={rpm}
            min={100}
            max={2000}
            step={50}
            unit=" rpm"
            name="cam speed"
            def="Rotational speed of the cam."
            onChange={setRpm}
          />
          <Note>
            SHM motion is smooth in velocity but the acceleration jumps abruptly at the start and end of the
            stroke (and at a dwell), giving a finite jerk spike that causes vibration at high speed. A short
            rise angle makes it worse: a_max ∝ ω²/β². Cycloidal motion removes the jump at the cost of a
            higher peak.
          </Note>
        </>
      }
    />
  )
}
