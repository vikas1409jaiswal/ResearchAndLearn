import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

export default function L01Fatigue() {
  const [Sut, setSut] = useState(600),
    [Se, setSe] = useState(250),
    [sm, setSm] = useState(150),
    [sa, setSa] = useState(120)
  const Sy = 0.75 * Sut
  const nG = 1 / (sa / Se + sm / Sut)
  // Gerber: n*sa/Se + (n*sm/Sut)^2 = 1  ->  quadratic in n
  const A = (sm / Sut) ** 2,
    B = sa / Se
  const nGer = A < 1e-12 ? 1 / B : (-B + Math.sqrt(B * B + 4 * A)) / (2 * A)
  const nY = Sy / (sm + sa)
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const xs: number[] = [],
      gb: number[] = []
    for (let i = 0; i <= 60; i++) {
      const x = (Sut * i) / 60
      xs.push(x)
      gb.push(Se * (1 - (x / Sut) ** 2))
    }
    const box = { x: 70, y: 30, w: w - 120, h: h - 100 }
    const { X, Y } = plotBox(
      g,
      box,
      [
        { x: xs, y: gb, color: C.purple, label: 'Gerber' },
        { x: [0, Sut], y: [Se, 0], color: C.green, label: 'Goodman' },
        { x: [0, Sy], y: [Sy, 0], color: C.red, label: 'yield (Langer)' },
      ],
      {
        xr: [0, Sut * 1.05],
        yr: [0, Math.max(Se * 1.2, sa * 1.2)],
        xlabel: 'mean stress σm (MPa)',
        ylabel: 'alternating stress σa (MPa)',
      },
    )
    g.strokeStyle = C.axis
    g.setLineDash([5, 4])
    g.beginPath()
    g.moveTo(X(0), Y(0))
    g.lineTo(X(sm * nG), Y(sa * nG))
    g.stroke()
    g.setLineDash([])
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X(sm), Y(sa), 7, 0, 7)
    g.fill()
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(X(sm * nG), Y(sa * nG), 5, 0, 7)
    g.fill()
    text(
      g,
      nG >= 1
        ? 'inside Goodman line: infinite life predicted'
        : 'outside Goodman line: fatigue failure expected',
      box.x + 10,
      box.y + box.h - 10,
      nG >= 1 ? C.green : C.red,
      13,
    )
  }
  return (
    <Lab2D
      title="Fatigue under fluctuating stress — Goodman diagram"
      sub="a stress cycle (σm, σa) must lie below the failure line"
      draw={draw}
      readout={`n_{Goodman}=\\left(\\frac{\\sigma_a}{S_e}+\\frac{\\sigma_m}{S_{ut}}\\right)^{-1}=${nG.toFixed(2)}\\quad n_{Gerber}=${nGer.toFixed(2)}\\quad n_{yield}=${nY.toFixed(2)}\\quad S_y\\approx${Sy.toFixed(0)}\\text{ MPa}`}
      controls={
        <>
          <Slider
            label="S_{ut}"
            value={Sut}
            min={300}
            max={1200}
            step={25}
            unit=" MPa"
            name="ultimate tensile strength"
            def="The static tensile strength of the material."
            onChange={setSut}
          />
          <Slider
            label="S_e"
            value={Se}
            min={80}
            max={500}
            step={10}
            unit=" MPa"
            name="endurance limit"
            def="Fully reversed stress amplitude the part can survive indefinitely (after surface, size and reliability corrections)."
            onChange={setSe}
          />
          <Slider
            label="σ_m"
            value={sm}
            min={0}
            max={500}
            step={10}
            unit=" MPa"
            name="mean stress"
            def="Average of the maximum and minimum stress in the cycle."
            onChange={setSm}
          />
          <Slider
            label="σ_a"
            value={sa}
            min={0}
            max={400}
            step={10}
            unit=" MPa"
            name="alternating stress"
            def="Half the range of the stress cycle."
            onChange={setSa}
          />
          <Note>
            A tensile mean stress lowers the allowed amplitude. Goodman is the conservative straight line from
            S_e to S_ut; Gerber (parabola) fits ductile data better. The factor of safety n is how far the
            load line (dashed) can be scaled before hitting the failure line.
          </Note>
        </>
      }
    />
  )
}
