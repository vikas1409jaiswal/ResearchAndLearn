import { Lab } from '../../../components/Lab'
import { ClockControls } from '../../ClockControls'
import { onSphere } from '../../math/field.ts'
import { Particles } from '../../parts/Particles'
import { useClock } from '../../useClock.ts'

export default function ParticlesExample() {
  const clock = useClock(6)
  // Each particle moves out from the centre and starts again
  const points = onSphere(200, 1).map(([x, y, z], i): [number, number, number] => {
    const r = 2 * ((clock.t / clock.duration + (i % 17) / 17) % 1)
    return [x * r, y * r, z * r + 1]
  })
  return (
    <Lab title="Particles and useClock: diffusion from a point" controls={<ClockControls clock={clock} />}>
      <Particles points={points} />
    </Lab>
  )
}
