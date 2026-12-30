import { ProgressPanel, Quiz } from '@shared/quiz'
import { QUIZ } from '../quiz'
export const TOPICS = [
  ['cond', 'Conduction', '01'],
  ['fin', 'Fins', '02'],
  ['trans', 'Transient', '03'],
  ['conv', 'Convection', '09'],
  ['rad', 'Radiation & boiling', '12'],
  ['hx', 'Heat exchangers', '04'],
].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L05Quiz() {
  return (
    <>
      <Quiz course="heat-transfer" bank={QUIZ} n={8} />
      <h3>Your mastery</h3>
      <ProgressPanel course="heat-transfer" topics={TOPICS} />
    </>
  )
}
