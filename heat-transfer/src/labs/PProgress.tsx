import { ProgressPage } from '@shared/practice/ProgressPage'
import { ProgressPanel } from '@shared/quiz'
import { groups } from '../lessons'
import { PRACTICE } from '../practice'
import { TOPICS } from './L05Quiz'

export default () => (
  <>
    <ProgressPage course="heat-transfer" questions={PRACTICE} groups={groups} />
    <h3>Quiz scores by topic</h3>
    <ProgressPanel course="heat-transfer" topics={TOPICS} />
  </>
)
