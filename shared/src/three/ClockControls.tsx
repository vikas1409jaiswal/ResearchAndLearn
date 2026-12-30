import { Btn, Choice, Slider } from '../components/Controls'
import type { Clock } from './useClock.ts'

/** Play, pause, step, speed and the time slider of a clock. */
export function ClockControls({ clock }: { clock: Clock }) {
  return (
    <>
      <Btn on={clock.playing} onClick={clock.toggle}>
        {clock.playing ? '❚❚ Pause' : '▶ Play'}
      </Btn>
      <Btn onClick={clock.step}>Step</Btn>
      <Choice
        label="Animation speed"
        value={String(clock.speed)}
        options={[
          ['0.25', '¼ speed'],
          ['0.5', '½ speed'],
          ['1', 'Normal speed'],
          ['2', 'Double speed'],
        ]}
        onChange={(v) => clock.setSpeed(Number(v))}
      />
      <Slider
        label="t"
        name="time"
        def="The moment that is shown. Moving this pauses the animation."
        value={Math.round(clock.t * 100) / 100}
        min={0}
        max={clock.duration}
        step={0.01}
        unit=" s"
        onChange={clock.set}
      />
    </>
  )
}
