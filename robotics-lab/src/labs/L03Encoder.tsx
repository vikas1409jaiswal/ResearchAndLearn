import { useEffect, useRef, useState } from 'react'
import { Slider } from '@shared/components/Controls'
import { Tex } from '@shared/components/Tex'

export default function L03Encoder() {
  const [ppr, setPpr] = useState(1000),
    [N, setN] = useState(50),
    [th, setTh] = useState(40)
  const cv = useRef<HTMLCanvasElement>(null)
  const counts = ppr * 4 * N,
    res = 360 / counts
  useEffect(() => {
    const c = cv.current
    if (!c) return
    const dpr = Math.min(devicePixelRatio, 2),
      W = c.clientWidth,
      H = c.clientHeight
    c.width = W * dpr
    c.height = H * dpr
    const g = c.getContext('2d')!
    g.scale(dpr, dpr)
    const period = 360 / N / ppr,
      a0 = th - 3 * period
    const sq = (x: number, ph: number) => ((((x / period - ph) % 1) + 1) % 1 < 0.5 ? 1 : 0)
    g.font = '12px system-ui'
    ;(['A', 'B'] as const).forEach((n, k) => {
      g.strokeStyle = k ? '#ffb347' : '#5b8cff'
      g.fillStyle = g.strokeStyle
      g.lineWidth = 2
      g.beginPath()
      for (let i = 0; i <= 600; i++) {
        const x = a0 + (6 * period * i) / 600,
          y = (k ? 95 : 35) - sq(x, k ? 0.25 : 0) * 22
        if (i) g.lineTo((i * W) / 600, y)
        else g.moveTo(0, y)
      }
      g.stroke()
      g.fillText(n, 6, k ? 112 : 52)
    })
    g.strokeStyle = '#ffffff88'
    g.beginPath()
    g.moveTo(W / 2, 5)
    g.lineTo(W / 2, H - 5)
    g.stroke()
    g.fillStyle = '#9db0d4'
    g.fillText('one count = 1/4 signal period at the joint', W - 250, H - 8)
  })
  return (
    <div className="calc">
      <Slider
        label="\text{Encoder lines per revolution (PPR)}"
        value={ppr}
        min={100}
        max={5000}
        step={100}
        unit=""
        onChange={setPpr}
      />
      <Slider
        label="\text{Gear ratio } N\ (\text{motor : joint})"
        value={N}
        min={1}
        max={160}
        unit=""
        onChange={setN}
      />
      <Slider label="\text{Joint angle } \theta" value={th} min={0} max={360} onChange={setTh} />
      <Tex>{`\\text{counts per joint rev}=4\\cdot${ppr}\\cdot${N}=${counts.toLocaleString()}\\quad\\Rightarrow\\quad \\text{resolution}=${res.toPrecision(3)}^\\circ\\ (${(res * 3600).toPrecision(3)}\\text{ arc-sec})`}</Tex>
      <canvas ref={cv} />
    </div>
  )
}
