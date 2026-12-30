import { useState } from 'react'
import { Choice, Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, arrow, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'
import { CP, mixedT, streamEntropy, nozzleSpeed, throttleEntropy, turbinePower } from '../lib/devices.ts'

type Device = 'nozzle' | 'turbine' | 'throttle' | 'mixer'

export default function L19Devices() {
  const [device, setDevice] = useState<Device>('nozzle')
  const [v, set] = useVals({ V1: 50, T1: 600, T2: 500, m: 2, Q: 0, p1: 1000, p2: 200, m2: 1, Tb: 300 })

  // The exit of a nozzle or turbine is never hotter than its inlet
  const T2 = Math.min(v.T2, v.T1)

  const out = {
    nozzle: () => nozzleSpeed(v.V1, v.T1, T2),
    turbine: () => turbinePower(v.m, v.T1, T2, v.Q),
    throttle: () => throttleEntropy(v.p1, v.p2),
    mixer: () => mixedT(v.m, v.T1, v.m2, v.Tb),
  }[device]()

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const cx = W / 2,
      cy = H / 2,
      w = Math.min(W * 0.4, 240)
    const left = cx - w / 2,
      right = cx + w / 2
    g.strokeStyle = C.text
    g.lineWidth = 2
    g.beginPath()
    if (device === 'nozzle') {
      g.moveTo(left, cy - 70)
      g.lineTo(right, cy - 28)
      g.moveTo(left, cy + 70)
      g.lineTo(right, cy + 28)
    } else if (device === 'turbine') {
      g.moveTo(left, cy - 30)
      g.lineTo(right, cy - 75)
      g.lineTo(right, cy + 75)
      g.lineTo(left, cy + 30)
      g.closePath()
    } else if (device === 'throttle') {
      g.moveTo(left, cy - 40)
      g.lineTo(cx - 8, cy - 40)
      g.lineTo(cx, cy - 8)
      g.lineTo(cx + 8, cy - 40)
      g.lineTo(right, cy - 40)
      g.moveTo(left, cy + 40)
      g.lineTo(cx - 8, cy + 40)
      g.lineTo(cx, cy + 8)
      g.lineTo(cx + 8, cy + 40)
      g.lineTo(right, cy + 40)
    } else g.rect(left, cy - 60, w, 120)
    g.stroke()

    const label = (lines: string[], x: number, y: number) =>
      lines.forEach((l, i) => text(g, l, x, y + i * 16, C.text, 12, 'center'))
    const flow = (x1: number, y: number, x2: number, color: string) => arrow(g, x1, y, x2, y, color, 3)

    if (device === 'mixer') {
      flow(left - 60, cy - 35, left - 4, C.red)
      flow(left - 60, cy + 35, left - 4, C.blue)
      flow(right + 4, cy, right + 60, C.orange)
      label([`${v.m} kg/s`, `${v.T1} K`], left - 40, cy - 70)
      label([`${v.m2} kg/s`, `${v.Tb} K`], left - 40, cy + 58)
      label([`${fmt(v.m + v.m2, 1)} kg/s`, `${fmt(out, 0)} K`], right + 40, cy - 34)
    } else {
      flow(left - 62, cy, left - 4, C.red)
      flow(right + 4, cy, right + 62, C.blue)
      const inlet = device === 'throttle' ? [`${v.p1} kPa`, `${v.T1} K`] : [`1:  ${v.T1} K`]
      const exit = device === 'throttle' ? [`${v.p2} kPa`, `${v.T1} K`] : [`2:  ${T2} K`]
      if (device === 'nozzle') {
        inlet.push(`${v.V1} m/s`)
        exit.push(`${fmt(out, 0)} m/s`)
      }
      label(inlet, left - 44, cy - 52)
      label(exit, right + 44, cy - 52)
    }
    if (device === 'turbine') {
      arrow(g, cx, cy, cx, cy + 112, C.green, 4)
      text(g, `shaft ${fmt(out, 0)} kW`, cx + 10, cy + 108, C.green, 13)
      if (v.Q > 0) {
        arrow(g, cx, cy - 55, cx, cy - 105, C.orange, 3)
        text(g, `heat lost ${v.Q} kW`, cx + 10, cy - 96, C.orange, 12)
      }
    }
  }

  const readout = {
    nozzle: `V_2=\\sqrt{V_1^2+2c_p(T_1-T_2)}=${fmt(out, 1)}\\ \\text{m/s}`,
    turbine: `\\dot W=\\dot m\\,c_p(T_1-T_2)-\\dot Q_{out}=${fmt(out, 1)}\\ \\text{kW}`,
    throttle: `h_2=h_1\\Rightarrow T_2=T_1\\quad s_{gen}=-R\\ln\\dfrac{p_2}{p_1}=${fmt(out, 3)}\\ \\text{kJ/(kg K)}`,
    mixer: `T_3=\\dfrac{\\dot m_1T_1+\\dot m_2T_2}{\\dot m_1+\\dot m_2}=${fmt(out, 1)}\\ \\text{K}\\quad \\dot S_{gen}=${fmt(streamEntropy(v.m, v.T1, v.m2, v.Tb), 3)}\\ \\text{kW/K}`,
  }[device]

  return (
    <Lab2D
      title="Steady-flow devices"
      sub={`one energy equation, four devices; air with cp = ${CP} kJ/(kg K)`}
      draw={draw}
      readout={readout}
      controls={
        <>
          <Choice
            label="Device"
            value={device}
            options={[
              ['nozzle', 'Nozzle'],
              ['turbine', 'Turbine'],
              ['throttle', 'Throttle valve'],
              ['mixer', 'Mixing chamber'],
            ]}
            onChange={setDevice}
          />
          <Sl
            v={v}
            set={set}
            k="T1"
            label="T_1"
            name="inlet temperature"
            def="Temperature of the (first) inlet stream."
            min={400}
            max={900}
            step={10}
            unit=" K"
          />
          {(device === 'nozzle' || device === 'turbine') && (
            <Sl
              v={{ ...v, T2 }}
              set={set}
              k="T2"
              label="T_2"
              name="exit temperature"
              def="Temperature at the exit."
              min={300}
              max={600}
              step={10}
              unit=" K"
            />
          )}
          {device === 'nozzle' && (
            <Sl
              v={v}
              set={set}
              k="V1"
              label="V_1"
              name="inlet speed"
              def="Speed of the gas at the inlet."
              min={0}
              max={200}
              step={5}
              unit=" m/s"
            />
          )}
          {(device === 'turbine' || device === 'mixer') && (
            <Sl
              v={v}
              set={set}
              k="m"
              label="\dot m_1"
              name="mass flow"
              def="Mass flow rate of the (first) stream."
              min={0.5}
              max={10}
              step={0.5}
              unit=" kg/s"
            />
          )}
          {device === 'turbine' && (
            <Sl
              v={v}
              set={set}
              k="Q"
              label="\dot Q_{out}"
              name="heat loss"
              def="Heat leaking out through the casing."
              min={0}
              max={50}
              step={5}
              unit=" kW"
            />
          )}
          {device === 'throttle' && (
            <>
              <Sl
                v={v}
                set={set}
                k="p1"
                label="p_1"
                name="upstream pressure"
                def="Pressure before the valve."
                min={300}
                max={2000}
                step={50}
                unit=" kPa"
              />
              <Sl
                v={v}
                set={set}
                k="p2"
                label="p_2"
                name="downstream pressure"
                def="Pressure after the valve."
                min={100}
                max={300}
                step={10}
                unit=" kPa"
              />
            </>
          )}
          {device === 'mixer' && (
            <>
              <Sl
                v={v}
                set={set}
                k="m2"
                label="\dot m_2"
                name="second mass flow"
                def="Mass flow rate of the cold stream."
                min={0.5}
                max={10}
                step={0.5}
                unit=" kg/s"
              />
              <Sl
                v={v}
                set={set}
                k="Tb"
                label="T_{cold}"
                name="cold inlet temperature"
                def="Temperature of the second inlet stream."
                min={250}
                max={400}
                step={10}
                unit=" K"
              />
            </>
          )}
          <Note>
            Each device keeps only some terms of h₁ + V₁²/2 + q = h₂ + V₂²/2 + w. The nozzle trades enthalpy
            for speed, the turbine for shaft work, the throttle changes neither, and the mixer only shares
            enthalpy between streams.
          </Note>
        </>
      }
    />
  )
}
