import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L07Autotransformer() {
  const [v, set] = useVals({ S: 100, a: 2, VH: 480 })
  const a = v.a,
    adv = a / (a - 1),
    Sw = v.S / adv
  const IH = (v.S * 1000) / v.VH,
    VL = v.VH / a,
    IL = (v.S * 1000) / VL
  const Isc = IL - IH,
    Iser = IH
  const as = lin(1.05, 8, 100)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const { X, Y } = plotBox(
      g,
      { x: 60, y: 24, w: W * 0.5, h: H - 80 },
      [{ x: as, y: as.map((q) => q / (q - 1)), color: C.blue, label: 'S_io / S_W' }],
      { xlabel: 'turns ratio a = V_H / V_L', xr: [1, 8], yr: [1, 12] },
    )
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(X(a), Y(Math.min(adv, 12)), 6, 0, 7)
    g.fill()
    const bx = 60 + W * 0.5 + 60,
      bw = W - bx - 30,
      bh = H - 160,
      mk = (i: number, val: number, col: string, lab: string) => {
        const h = (val / v.S) * bh
        g.fillStyle = col
        g.fillRect(bx + i * (bw / 2.4), 50 + bh - h, bw / 3, h)
        text(g, `${val.toFixed(0)} kVA`, bx + i * (bw / 2.4), 44 + bh - h, C.text, 12)
        text(g, lab, bx + i * (bw / 2.4), 50 + bh + 16, C.text, 11)
      }
    mk(0, v.S, C.axis, 'delivered S_io')
    mk(1, Sw, C.green, 'winding S_W (transformed)')
    text(g, 'power through windings vs delivered', bx, 28, C.text, 12)
  }
  return (
    <Lab2D
      title="Autotransformer"
      sub="one winding, partly shared: why the rating advantage is a/(a−1)"
      draw={draw}
      readout={`\\dfrac{S_{IO}}{S_W}=\\dfrac{a}{a-1}=${fmt(adv, 2)}\\quad S_W=${fmt(Sw, 1)}\\ \\text{kVA}\\quad I_H=${fmt(IH, 0)}\\ \\text{A},\\ I_L=${fmt(IL, 0)}\\ \\text{A}\\quad I_{common}=${fmt(Isc, 0)}\\ \\text{A},\\ I_{series}=${fmt(Iser, 0)}\\ \\text{A}\\quad V_L=${fmt(VL, 0)}\\ \\text{V}`}
      controls={
        <>
          <Slider
            label="S_{IO}"
            name="delivered power"
            def="Apparent power delivered to the load."
            value={v.S}
            min={20}
            max={500}
            step={10}
            unit=" kVA"
            onChange={(x) => set('S', x)}
          />
          <Slider
            label="a"
            name="turns ratio"
            def="V_H / V_L of the autotransformer."
            value={v.a}
            min={1.1}
            max={8}
            step={0.05}
            unit=""
            onChange={(x) => set('a', x)}
          />
          <Slider
            label="V_H"
            name="high-side voltage"
            def="Voltage on the high-voltage side."
            value={v.VH}
            min={110}
            max={2400}
            step={10}
            unit=" V"
            onChange={(x) => set('VH', x)}
          />
          <Note>
            In an autotransformer part of the power passes straight through by conduction; only a fraction 1 −
            1/a is transformed magnetically, so the windings (and core) need only S_W = S_IO (a−1)/a. At a =
            1.1 the advantage is 11:1; at a = 2, 2:1. The price: no electrical isolation, and the low side
            sees full high-side voltage if the common winding opens. Ideal losses-free model.
          </Note>
        </>
      }
    />
  )
}
