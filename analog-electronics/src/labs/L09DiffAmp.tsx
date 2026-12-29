import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

const VT = 0.025
export default function L09DiffAmp() {
  const [v, set] = useVals({ Iee: 1, Rc: 10, Ree: 20, mis: 1 })
  const Iee = v.Iee / 1000,
    Rc = v.Rc * 1000,
    Ree = v.Ree * 1000
  const gm = Iee / 2 / VT,
    Ad = gm * Rc,
    Acm = (Rc / (2 * Ree)) * (v.mis / 100),
    cmrr = Acm > 0 ? 20 * Math.log10(Ad / Acm) : Infinity
  const vid = lin(-0.15, 0.15, 200),
    ic1 = vid.map((x) => Iee / (1 + Math.exp(-x / VT))),
    ic2 = vid.map((x) => Iee / (1 + Math.exp(x / VT)))
  const vod = ic1.map((a, i) => (ic2[i] - a) * Rc)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    plotBox(
      g,
      { x: 70, y: 24, w: W * 0.45, h: H - 80 },
      [
        { x: vid.map((x) => x * 1000), y: ic1.map((x) => x * 1000), color: C.blue, label: 'i_C1' },
        { x: vid.map((x) => x * 1000), y: ic2.map((x) => x * 1000), color: C.orange, label: 'i_C2' },
      ],
      { xlabel: 'differential input v_id [mV]', ylabel: 'collector current [mA]' },
    )
    plotBox(
      g,
      { x: 70 + W * 0.45 + 70, y: 24, w: W - (70 + W * 0.45 + 70) - 30, h: H - 80 },
      [
        { x: vid.map((x) => x * 1000), y: vod, color: C.green, label: 'v_od = v_C2 − v_C1' },
        {
          x: vid.map((x) => x * 1000),
          y: vid.map((x) => Ad * x),
          color: C.axis,
          label: 'linear A_d v_id',
          dash: [4, 4],
        },
      ],
      { xlabel: 'differential input v_id [mV]', ylabel: 'differential output [V]' },
    )
  }
  return (
    <Lab2D
      title="BJT differential amplifier"
      sub="tanh transfer curve, differential gain and common-mode rejection"
      draw={draw}
      readout={`g_m=\\dfrac{I_{EE}}{2V_T}=${fmt(gm * 1000, 1)}\\ \\text{mA/V}\\quad A_d=g_mR_C=${fmt(Ad, 0)}\\quad A_{cm}\\approx\\dfrac{R_C}{2R_{EE}}\\dfrac{\\Delta R_C}{R_C}=${fmt(Acm, 4)}\\quad \\text{CMRR}=${Number.isFinite(cmrr) ? fmt(cmrr, 0) : '\\infty'}\\ \\text{dB}`}
      controls={
        <>
          <Slider
            label="I_{EE}"
            name="tail current"
            def="Bias current of the current source shared by the pair."
            value={v.Iee}
            min={0.2}
            max={4}
            step={0.1}
            unit=" mA"
            onChange={(x) => set('Iee', x)}
          />
          <Slider
            label="R_C"
            name="collector resistor"
            def="Load resistor on each collector."
            value={v.Rc}
            min={1}
            max={30}
            step={1}
            unit=" kΩ"
            onChange={(x) => set('Rc', x)}
          />
          <Slider
            label="R_{EE}"
            name="tail output resistance"
            def="Output resistance of the tail current source."
            value={v.Ree}
            min={2}
            max={500}
            step={2}
            unit=" kΩ"
            onChange={(x) => set('Ree', x)}
          />
          <Slider
            label="\Delta R_C/R_C"
            name="resistor mismatch"
            def="Mismatch between the two collector resistors."
            value={v.mis}
            min={0}
            max={10}
            step={0.1}
            unit=" %"
            onChange={(x) => set('mis', x)}
          />
          <Note>
            The tail current splits as i_C1 = I_EE/(1+exp(−v_id/V_T)) — a tanh-shaped transfer curve, linear
            only within about ±V_T (±25 mV); beyond about ±100 mV all the current is steered to one side.
            Differential gain A_d = g_mR_C rises with I_EE; common-mode gain is tiny when the tail source
            resistance R_EE is large and the two halves match. CMRR = A_d/A_cm is the figure of merit; it is
            why a differential pair rejects hum and drift.
          </Note>
        </>
      }
    />
  )
}
