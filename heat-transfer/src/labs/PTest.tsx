import { CourseTest } from '@shared/practice/CourseTest'
import { groups } from '../lessons'
import { PRACTICE } from '../practice'

export default () => <CourseTest course="heat-transfer" questions={PRACTICE} groups={groups} />
