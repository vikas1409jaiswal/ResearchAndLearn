import { useState } from 'react'
import { Choice, Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'
import { holeKt, kirsch } from '../lib/failure.ts'

type Part = 'sx' | 'sy' | 'st'
const NAMES: Record<Part, string> = {
  sx: 'σx, along the pull',
  sy: 'σy, across the pull',
  st: 'hoop stress σθ',
}

export default function L13StressConc() {
  const [part, setPart] = useState<Part>('sx')
  const [v, set] = useVals({ ratio: 0.2, s: 80, sy: 250 })
  const net = v.s / (1 - v.ratio),
    peak = holeKt(v.ratio) * net

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const narrow = W < 500, // the curve goes under the picture
      size = narrow ? Math.min(W - 60, H / 2 - 50) : Math.min(W * 0.45, H - 70),
      n = 90,
      reach = 4, // half-width of the picture in hole radii
      cell = size / n,
      x0 = narrow ? (W - size) / 2 : 20,
      y0 = 30
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const x = -reach + ((i + 0.5) * 2 * reach) / n,
          y = reach - ((j + 0.5) * 2 * reach) / n,
          r = Math.hypot(x, y)
        if (r < 1) continue
        const value = kirsch(1, 1, r, Math.atan2(y, x))[part]
        const t = Math.max(-1, Math.min(1, value / 3))
        g.fillStyle =
          t >= 0
            ? `rgb(${40 + 215 * t},${60 + 40 * t},${90 - 40 * t})`
            : `rgb(40,${60 - 40 * t},${90 - 165 * t})`
        g.fillRect(x0 + i * cell, y0 + j * cell, cell + 0.6, cell + 0.6)
      }
    text(g, NAMES[part], x0 + size / 2, 20, C.text, 12, 'center')
    text(g, '← pull →', x0 + size / 2, y0 + size + 18, C.axis, 12, 'center')
    text(g, 'red tension, blue compression', x0 + size / 2, y0 + size + 34, C.axis, 11, 'center')
    const ys = lin(1, reach, 100)
    plotBox(
      g,
      narrow
        ? { x: 50, y: size + 90, w: W - 70, h: H - size - 130 }
        : { x: x0 + size + 56, y: 30, w: W - size - 100, h: H - 90 },
      [
        {
          x: ys,
          y: ys.map((y) => kirsch(1, 1, y, Math.PI / 2).st),
          color: C.orange,
          label: 'σx/σ above the hole',
        },
      ],
      { xlabel: 'distance from centre / hole radius', xr: [1, reach], yr: [0, 3.2] },
    )
  }
  return (
    <Lab2D
      title="Stress round a hole (Kirsch)"
      sub="field of a small hole in a wide plate; the readout adds the finite-width correction"
      draw={draw}
      readout={`\\sigma_{max,\\,wide}=3\\sigma=${fmt(3 * v.s, 0)}\\ \\text{MPa}\\quad K_t=${fmt(holeKt(v.ratio), 2)}\\quad \\sigma_{net}=${fmt(net, 0)}\\quad \\sigma_{max}=K_t\\sigma_{net}=${fmt(peak, 0)}\\ \\text{MPa}\\quad \\text{${peak > v.sy ? 'yield at the hole edge' : 'elastic'}}`}
      controls={
        <>
          <Choice
            label="Stress shown"
            value={part}
            options={(Object.keys(NAMES) as Part[]).map((k) => [k, NAMES[k]] as [Part, string])}
            onChange={setPart}
          />
          <Sl
            v={v}
            set={set}
            k="ratio"
            label="d/w"
            name="hole over width"
            def="Hole diameter over plate width, for the readout."
            min={0.02}
            max={0.6}
            step={0.01}
          />
          <Sl
            v={v}
            set={set}
            k="s"
            label="\sigma"
            name="gross stress"
            def="Load over the full cross-section."
            min={10}
            max={200}
            step={5}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="sy"
            label="\sigma_y"
            name="yield strength"
            def="Yield strength of the plate."
            min={150}
            max={450}
            step={10}
            unit=" MPa"
          />
          <Note>
            The pull is left to right. Above and below the hole the stress along the pull is three times the
            remote value; at the two ends of the horizontal diameter the hoop stress is compressive, equal to
            minus the remote value.
          </Note>
        </>
      }
    />
  )
}
