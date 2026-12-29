import { Note } from '@shared/components/Controls'
import { LessonLink } from '@shared/components/LessonLink'
import type { Preset } from '../lib/presets'

/** What a preset arm is, with a link to the lesson that treats it. */
export const PresetNote = ({ preset: { desc, lesson } }: { preset: Preset }) => (
  <Note>
    {desc}
    {lesson && (
      <>
        {' '}
        See <LessonLink id={lesson} />.
      </>
    )}
  </Note>
)
