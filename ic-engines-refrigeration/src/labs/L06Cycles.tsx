import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L06Cycles() {
  const [v, set] = useVals({ r: 9, g: 1.4, rc: 2, rp: 1.5 })
  const Ot = (r: number, g: number) => 1 - r ** (1 - g),
    Di = (r: number, g: number, c: number) => 1 - (r ** (1 - g) * (c ** g - 1)) / (g * (c - 1)),
    Du = (r: number, g: number, c: number, p: number) =>
      1 - (r ** (1 - g) * (p * c ** g - 1)) / (p - 1 + g * p * (c - 1)),
    rs = lin(4, 24, 80)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: rs, y: rs.map((r) => Ot(r, v.g)), color: C.blue, label: 'Otto' },
          { x: rs, y: rs.map((r) => Di(r, v.g, v.rc)), color: C.orange, label: 'Diesel' },
          { x: rs, y: rs.map((r) => Du(r, v.g, v.rc, v.rp)), color: C.green, label: 'Dual' },
        ],
        opts: { xlabel: 'compression ratio r', ylabel: 'thermal efficiency', xr: [4, 24], yr: [0.2, 0.8] },
        mark: [v.r, Ot(v.r, v.g)],
      },
      {
        curves: [
          { x: rs, y: rs.map((r) => Ot(r, 1.4)), color: C.blue, label: 'Otto, γ = 1.4 (cold air)' },
          { x: rs, y: rs.map((r) => Ot(r, 1.3)), color: C.red, label: 'Otto, γ = 1.3 (hot gas)' },
        ],
        opts: { xlabel: 'compression ratio r', ylabel: 'thermal efficiency', xr: [4, 24], yr: [0.2, 0.8] },
      },
    ])
  }
  return (
    <Lab2D
      title="Air-standard Otto, Diesel and dual cycles"
      sub="efficiency against compression ratio, with the effect of the specific-heat ratio γ"
      draw={draw}
      readout={`\\eta_{Otto}=1-r^{1-\\gamma}=${fmt(Ot(v.r, v.g), 3)}\\quad \\eta_{Diesel}=1-\\dfrac{r^{1-\\gamma}(r_c^\\gamma-1)}{\\gamma(r_c-1)}=${fmt(Di(v.r, v.g, v.rc), 3)}\\quad \\eta_{dual}=${fmt(Du(v.r, v.g, v.rc, v.rp), 3)}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="r"
            label={'r'}
            name="compression ratio"
            def="Cylinder volume at bottom dead centre divided by that at top dead centre. Efficiency rises with it in all three cycles."
            min={4}
            max={24}
            step={0.5}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="g"
            label={'\\gamma'}
            name="specific-heat ratio"
            def="Specific heat at constant pressure divided by that at constant volume. It is 1.4 for cold air and lower for hot burned gas."
            min={1.25}
            max={1.4}
            step={0.01}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="rc"
            label={'r_c'}
            name="cutoff ratio (Diesel / dual)"
            def="Volume at the end of constant-pressure heat addition divided by the volume at its start. A longer heat addition lowers the efficiency."
            min={1.2}
            max={4}
            step={0.1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="rp"
            label={'r_p'}
            name="pressure ratio (dual)"
            def="Pressure after the constant-volume part of heat addition divided by the pressure before it. At 1 the dual cycle becomes a Diesel cycle."
            min={1}
            max={2.5}
            step={0.05}
            unit=""
          />
          <Note>
            {
              'Same compression ratio: the Otto cycle (constant-volume heat addition) is always the most efficient and the Diesel cycle (constant pressure) the least, because the heat is added later in the expansion. But a diesel engine runs at a much higher compression ratio (no knock limit), so it wins in practice. The dual cycle sits between them. Real working fluid has a lower γ at high temperature (second plot) and loses efficiency: Heywood’s fuel–air cycle gives about 85 % of the air-standard value, and the actual engine another 15–20 % lower due to finite burn time, heat loss and exhaust blowdown.'
            }
          </Note>
        </>
      }
    />
  )
}
