import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L12Bridge() {
  const [v, set] = useVals({
    mode: 'bridge',
    Vs: 10,
    R1: 100,
    R2: 100,
    R3: 200,
    Rx: 220,
    Rg: 50,
    Rab: 30,
    Rbc: 20,
    Rca: 50,
  })
  // Wheatstone: nodes a (R1/R2 junction) and b (R3/Rx junction)
  const g1 = 1 / v.R1 + 1 / v.R2 + 1 / v.Rg,
    g2 = 1 / v.R3 + 1 / v.Rx + 1 / v.Rg,
    gg = 1 / v.Rg
  const solve = (rx: number) => {
    const G2 = 1 / v.R3 + 1 / rx + gg,
      det = g1 * G2 - gg * gg,
      b1 = v.Vs / v.R1,
      b2 = v.Vs / v.R3
    const va = (b1 * G2 + gg * b2) / det,
      vb = (g1 * b2 + gg * b1) / det
    return { va, vb, ig: (va - vb) / v.Rg }
  }
  void g2
  const s = solve(v.Rx),
    bal = v.R1 / v.R2 === v.R3 / v.Rx || Math.abs(v.R1 * v.Rx - v.R2 * v.R3) < 1e-9
  const sum = v.Rab + v.Rbc + v.Rca,
    Ra = (v.Rab * v.Rca) / sum,
    Rb = (v.Rab * v.Rbc) / sum,
    Rc = (v.Rbc * v.Rca) / sum
  const xs = Array.from({ length: 80 }, (_, i) => 20 + (i / 79) * 600)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    if (v.mode === 'bridge') {
      plotBox(
        g,
        { x: 70, y: 30, w: W - 90, h: H - 80 },
        [
          {
            x: xs,
            y: xs.map((x) => solve(x).ig * 1000),
            color: C.blue,
            label: 'galvanometer current I_g [mA] vs R_x',
          },
          { x: [v.Rx], y: [s.ig * 1000], color: C.orange, label: 'your R_x' },
          { x: [(v.R2 * v.R3) / v.R1], y: [0], color: C.green, label: 'balance R_x = R₂R₃/R₁' },
        ],
        { xlabel: 'R_x [Ω]', ylabel: 'I_g [mA]' },
      )
    } else {
      const cx = W / 2,
        cy = H / 2 + 10,
        r = Math.min(W, H) * 0.3
      const A: [number, number] = [cx, cy - r],
        B: [number, number] = [cx - r * 0.87, cy + r * 0.5],
        Cc: [number, number] = [cx + r * 0.87, cy + r * 0.5]
      g.strokeStyle = C.blue
      g.lineWidth = 3
      g.beginPath()
      g.moveTo(...A)
      g.lineTo(...B)
      g.lineTo(...Cc)
      g.closePath()
      g.stroke()
      text(g, `R_ab=${v.Rab}`, (A[0] + B[0]) / 2 - 80, (A[1] + B[1]) / 2, C.blue, 13)
      text(g, `R_bc=${v.Rbc}`, cx - 30, B[1] + 22, C.blue, 13)
      text(g, `R_ca=${v.Rca}`, (A[0] + Cc[0]) / 2 + 10, (A[1] + Cc[1]) / 2, C.blue, 13)
      const Y: [number, number] = [cx, cy + r * 0.1]
      g.strokeStyle = C.orange
      g.beginPath()
      for (const p of [A, B, Cc]) {
        g.moveTo(...Y)
        g.lineTo(...p)
      }
      g.stroke()
      text(g, `R_a=${fmt(Ra)}`, cx + 8, cy - r * 0.45, C.orange, 13)
      text(g, `R_b=${fmt(Rb)}`, cx - r * 0.6, cy + r * 0.45, C.orange, 13)
      text(g, `R_c=${fmt(Rc)}`, cx + r * 0.3, cy + r * 0.45, C.orange, 13)
      for (const [p, t] of [
        [A, 'a'],
        [B, 'b'],
        [Cc, 'c'],
      ] as [[number, number], string][]) {
        g.fillStyle = C.text
        g.beginPath()
        g.arc(p[0], p[1], 5, 0, 7)
        g.fill()
        text(g, t, p[0] + 8, p[1] - 6, C.text, 14)
      }
    }
  }
  return (
    <Lab2D
      title={v.mode === 'bridge' ? 'Wheatstone bridge and balance' : 'Delta–Wye (Δ–Y) transformation'}
      sub={v.mode === 'bridge' ? 'balanced when R₁/R₂ = R₃/R_x' : 'R_a = R_ab R_ca / (R_ab + R_bc + R_ca)'}
      draw={draw}
      readout={
        v.mode === 'bridge'
          ? `v_a=${fmt(s.va)},\\ v_b=${fmt(s.vb)}\\ \\text{V}\\quad I_g=${fmt(s.ig * 1000, 3)}\\ \\text{mA}\\quad ${bal ? '\\text{balanced}' : '\\text{unbalanced}'}`
          : `R_a=${fmt(Ra)},\\ R_b=${fmt(Rb)},\\ R_c=${fmt(Rc)}\\ \\Omega\\quad \\text{Y}\\to\\Delta:\\ R_{ab}=\\tfrac{R_aR_b+R_bR_c+R_cR_a}{R_c}=${fmt((Ra * Rb + Rb * Rc + Rc * Ra) / Rc)}`
      }
      controls={
        <>
          <Choice
            label="Network"
            value={v.mode}
            options={[
              ['bridge', 'Wheatstone bridge'],
              ['dy', 'Δ–Y transform'],
            ]}
            onChange={(x) => set('mode', x)}
          />
          {v.mode === 'bridge' ? (
            <>
              <Slider
                label="V_s"
                name="supply"
                def="Bridge supply voltage."
                value={v.Vs}
                min={1}
                max={24}
                step={0.5}
                unit=" V"
                onChange={(x) => set('Vs', x)}
              />
              <Slider
                label="R_1"
                name="top-left arm"
                def="Known resistor in the top-left arm."
                value={v.R1}
                min={10}
                max={500}
                step={5}
                unit=" Ω"
                onChange={(x) => set('R1', x)}
              />
              <Slider
                label="R_2"
                name="bottom-left arm"
                def="Known resistor in the bottom-left arm."
                value={v.R2}
                min={10}
                max={500}
                step={5}
                unit=" Ω"
                onChange={(x) => set('R2', x)}
              />
              <Slider
                label="R_3"
                name="top-right arm"
                def="Known resistor in the top-right arm."
                value={v.R3}
                min={10}
                max={500}
                step={5}
                unit=" Ω"
                onChange={(x) => set('R3', x)}
              />
              <Slider
                label="R_x"
                name="unknown"
                def="Unknown resistor in the bottom-right arm; adjust until the galvanometer reads zero."
                value={v.Rx}
                min={20}
                max={620}
                step={1}
                unit=" Ω"
                onChange={(x) => set('Rx', x)}
              />
              <Slider
                label="R_g"
                name="galvanometer"
                def="Resistance of the detector between the two midpoints."
                value={v.Rg}
                min={10}
                max={500}
                step={5}
                unit=" Ω"
                onChange={(x) => set('Rg', x)}
              />
            </>
          ) : (
            <>
              <Slider
                label="R_{ab}"
                name="delta arm ab"
                def="Resistor between terminals a and b of the delta."
                value={v.Rab}
                min={5}
                max={100}
                step={1}
                unit=" Ω"
                onChange={(x) => set('Rab', x)}
              />
              <Slider
                label="R_{bc}"
                name="delta arm bc"
                def="Resistor between terminals b and c of the delta."
                value={v.Rbc}
                min={5}
                max={100}
                step={1}
                unit=" Ω"
                onChange={(x) => set('Rbc', x)}
              />
              <Slider
                label="R_{ca}"
                name="delta arm ca"
                def="Resistor between terminals c and a of the delta."
                value={v.Rca}
                min={5}
                max={100}
                step={1}
                unit=" Ω"
                onChange={(x) => set('Rca', x)}
              />
            </>
          )}
          <Note>
            The bridge is balanced when the two dividers give the same voltage at a and b, so no current flows
            in R_g (R₁R_x = R₂R₃) and the unknown is found from three known resistors. The Δ–Y formulas let
            you collapse an unbalanced bridge into series/parallel form: a delta of equal R equals a wye of
            R/3.
          </Note>
        </>
      }
    />
  )
}
