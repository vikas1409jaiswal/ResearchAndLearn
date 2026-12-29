import { useMemo, useState } from 'react'
import { Prose } from '@shared/components/Prose'
import { record, type Topic } from '../lib/progress'

interface Q {
  t: Topic
  q: string
  o: string[]
  a: number
  why: string
}
const BANK: Q[] = [
  {
    t: 'frames',
    q: 'In ${}^{U}_{B}R$ the three columns are…',
    o: [
      'the unit axes of $B$ written in $U$',
      'the unit axes of $U$ written in $B$',
      'the position of the origin of $B$',
      'the Euler angles',
    ],
    a: 0,
    why: 'Columns of ${}^U_B R$ are $\\hat x_B,\\hat y_B,\\hat z_B$ expressed in $U$.',
  },
  {
    t: 'frames',
    q: 'A frame is described by how many vectors?',
    o: ['3', '4', '6', '9'],
    a: 1,
    why: 'Three orientation vectors ($\\vec n,\\vec s,\\vec a$) plus one position vector.',
  },
  {
    t: 'frames',
    q: 'Which vector is the <b>approach</b> vector of a gripper?',
    o: [
      '$\\vec n=\\hat x_B$',
      '$\\vec s=\\hat y_B$',
      '$\\vec a=\\hat z_B$, pointing the way the fingers reach',
      '${}^U\\bar Q_{Borg}$',
    ],
    a: 2,
    why: '$\\vec a$ is the approach (z) direction; $\\vec s$ is the sliding/opening direction; $\\vec n=\\vec s\\times\\vec a$.',
  },
  {
    t: 'frames',
    q: 'Why does the homogeneous matrix end with the row $[0\\ 0\\ 0\\ 1]$?',
    o: [
      'to make it square so transforms chain and the “1” carries the translation',
      'to store the roll angle',
      'to make the determinant zero',
      'it is optional and usually dropped',
    ],
    a: 0,
    why: 'A square $4\\times4$ matrix can be multiplied and inverted; the 1 in $[Q;1]$ multiplies the origin column.',
  },
  {
    t: 'rotations',
    q: 'The inverse of a rotation matrix is…',
    o: ['its transpose', 'its negative', 'its determinant', 'itself'],
    a: 0,
    why: '$R^{-1}=R^T$ because the columns are orthonormal.',
  },
  {
    t: 'rotations',
    q: 'Successive rotations about <b>fixed</b> axes are combined by…',
    o: [
      'pre-multiplying each new rotation (it goes on the left)',
      'post-multiplying each new rotation',
      'adding the angles',
      'it does not matter',
    ],
    a: 0,
    why: 'Fixed axes → reverse order: $R_{new}R_{old}$. Local axes → post-multiply.',
  },
  {
    t: 'rotations',
    q: 'Which pair of operations <b>commutes</b>?',
    o: [
      'two translations',
      'two rotations about different axes',
      'a rotation and a translation',
      'none of them',
    ],
    a: 0,
    why: 'Translations commute; rotations in general do not; rotation and translation do not either.',
  },
  {
    t: 'rotations',
    q: '$\\det R$ for a proper rotation matrix equals…',
    o: ['$+1$', '$-1$', '$0$', '$\\cos\\theta$'],
    a: 0,
    why: 'A reflection would give $-1$; rotations give $+1$.',
  },
  {
    t: 'rpy',
    q: 'Roll is a rotation about which axis (notes’ convention)?',
    o: ['$\\hat x$', '$\\hat y$', '$\\hat z$', 'the approach axis only'],
    a: 0,
    why: 'Roll $\\alpha$ about $\\hat x$, pitch $\\beta$ about $\\hat y$, yaw $\\psi$ about $\\hat z$.',
  },
  {
    t: 'rpy',
    q: 'Gimbal lock in roll-pitch-yaw happens when…',
    o: ['$\\beta=\\pm90^\\circ$', '$\\alpha=0$', '$\\psi=\\pm90^\\circ$', 'all angles are equal'],
    a: 0,
    why: 'At $c_\\beta=0$ the roll and yaw axes line up and one DOF is lost.',
  },
  {
    t: 'rpy',
    q: 'Roll-pitch-yaw about <b>fixed</b> $x,y,z$ equals Euler rotations about <b>local</b> axes in the order…',
    o: ['$z,\\ y,\\ x$ (same angles reversed)', '$x,\\ y,\\ z$', '$y,\\ x,\\ z$', 'there is no equivalence'],
    a: 0,
    why: '$R_z(\\psi)R_y(\\beta)R_x(\\alpha)$ is also local $z\\to y\\to x$.',
  },
  {
    t: 'dh',
    q: 'The DH variable of a <b>revolute</b> joint is…',
    o: ['$\\theta_i$', '$d_i$', '$a_i$', '$\\alpha_i$'],
    a: 0,
    why: 'Revolute: $\\theta_i$ varies; prismatic: $d_i$ varies; $a_i,\\alpha_i$ are constant link parameters.',
  },
  {
    t: 'dh',
    q: 'The link twist $\\alpha_i$ is measured…',
    o: [
      'about $\\hat x_i$ from $\\hat z_{i-1}$ to $\\hat z_i$',
      'about $\\hat z_{i-1}$ from $\\hat x_{i-1}$ to $\\hat x_i$',
      'along $\\hat x_i$',
      'along $\\hat z_{i-1}$',
    ],
    a: 0,
    why: '$\\theta_i$ is about $z_{i-1}$; $d_i$ is along $z_{i-1}$; $a_i$ is along $x_i$.',
  },
  {
    t: 'dh',
    q: 'The DH link transform is…',
    o: [
      '$Rot(\\hat z,\\theta)\\,Trans(\\hat z,d)\\,Rot(\\hat x,\\alpha)\\,Trans(\\hat x,a)$',
      '$Rot(\\hat x,\\alpha)\\,Rot(\\hat z,\\theta)$ only',
      '$Trans(\\hat x,a)\\,Trans(\\hat z,d)$ only',
      '$Rot(\\hat y,\\theta)\\,Trans(\\hat y,d)$',
    ],
    a: 0,
    why: 'A screw about $z$ followed by a screw about $x$.',
  },
  {
    t: 'fk',
    q: 'For a planar 2R arm the tool heading is…',
    o: ['$\\theta_1+\\theta_2$', '$\\theta_1-\\theta_2$', '$\\theta_1\\theta_2$', '$L_1+L_2$'],
    a: 0,
    why: 'Parallel axes: rotations add. That is why the matrix contains $c_{12},s_{12}$.',
  },
  {
    t: 'fk',
    q: 'Forward kinematics of a serial arm has…',
    o: [
      'exactly one solution',
      'two solutions (elbow up/down)',
      'infinitely many',
      'none for revolute joints',
    ],
    a: 0,
    why: 'FK is a plain matrix product, so it is unique; IK is where multiplicity appears.',
  },
  {
    t: 'ik',
    q: 'A planar 2R arm reaching a point inside its workspace has generally…',
    o: ['two solutions (elbow up / down)', 'exactly one', 'four', 'infinitely many'],
    a: 0,
    why: '$\\theta_2=\\pm\\arccos c_2$ gives the two elbow branches.',
  },
  {
    t: 'ik',
    q: 'Why use <code>atan2(y,x)</code> instead of <code>atan(y/x)</code>?',
    o: ['it knows the quadrant and handles $x=0$', 'it is faster', 'it returns degrees', 'no reason'],
    a: 0,
    why: 'atan2 uses the signs of both arguments to give the correct angle in $(-\\pi,\\pi]$.',
  },
  {
    t: 'ik',
    q: 'If $|c_2|>1$ in the 2R IK formula…',
    o: [
      'the target is outside the workspace',
      'there are two solutions',
      'the arm is at a singularity',
      'the link lengths are equal',
    ],
    a: 0,
    why: '$\\cos\\theta_2$ cannot exceed 1 — the target is unreachable.',
  },
  {
    t: 'jacobian',
    q: 'At a singular configuration $\\det J=0$ which is true?',
    o: [
      'the tool cannot move in some direction',
      'the arm cannot move at all',
      'all joint speeds are zero',
      'FK fails',
    ],
    a: 0,
    why: 'The Jacobian loses rank, so a whole direction of tool velocity is unreachable.',
  },
  {
    t: 'jacobian',
    q: 'The planar 2R arm is singular when…',
    o: ['$\\theta_2=0^\\circ$ or $180^\\circ$', '$\\theta_1=0^\\circ$', '$\\theta_2=90^\\circ$', 'never'],
    a: 0,
    why: '$\\det J=L_1L_2s_2$ vanishes at $s_2=0$: stretched or folded.',
  },
  {
    t: 'jacobian',
    q: 'Joint torques needed to push with tool force $F$ are…',
    o: ['$\\tau=J^TF$', '$\\tau=JF$', '$\\tau=J^{-1}F$', '$\\tau=F/J$'],
    a: 0,
    why: 'Static duality: velocities map with $J$, forces map with $J^T$.',
  },
  {
    t: 'concepts',
    q: 'The Grübler count for a spatial serial arm of $n$ one-DOF joints gives DOF…',
    o: ['$n$', '$6n$', '$n-6$', '$6$'],
    a: 0,
    why: '$M=6(N-1)-5j_1$ with $N=n+1$, $j_1=n$ gives $n$.',
  },
  {
    t: 'concepts',
    q: 'To place a tool at an arbitrary 3D position <i>and</i> orientation you need at least…',
    o: ['6 DOF', '3 DOF', '4 DOF', '9 DOF'],
    a: 0,
    why: '3 position + 3 orientation.',
  },
  {
    t: 'concepts',
    q: 'A gear ratio $N$ between motor and joint multiplies the joint torque by…',
    o: ['$N$ (and divides speed by $N$)', '$1/N$', '$N^2$', 'nothing'],
    a: 0,
    why: '$\\tau_{joint}=N\\tau_{motor}$, $\\omega_{joint}=\\omega_{motor}/N$.',
  },
]
const shuffle = <T,>(a: T[]) =>
  a
    .map((x) => [Math.random(), x] as const)
    .sort((p, q) => p[0] - q[0])
    .map(([, x]) => x)

const makeDeck = (): Q[] =>
  shuffle(BANK)
    .slice(0, 8)
    .map((q) => {
      const idx = shuffle(q.o.map((_, k) => k))
      return { ...q, o: idx.map((k) => q.o[k]), a: idx.indexOf(q.a) }
    })

export default function L22Quiz() {
  const [deck, setDeck] = useState(makeDeck)
  const [i, setI] = useState(0)
  const [ans, setAns] = useState<number | null>(null)
  const [res, setRes] = useState<{ t: Topic; ok: boolean }[]>([])
  const q = deck[i]
  const done = i >= deck.length
  const summary = useMemo(() => {
    const m = new Map<Topic, [number, number]>()
    res.forEach((r) => {
      const e = m.get(r.t) ?? [0, 0]
      m.set(r.t, [e[0] + (r.ok ? 1 : 0), e[1] + 1])
    })
    return [...m]
  }, [res])
  const choose = (k: number) => {
    if (ans !== null) return
    setAns(k)
    const ok = k === q.a
    setRes((r) => [...r, { t: q.t, ok }])
    record(q.t, ok ? 100 : 0)
    record('concepts', ok ? 100 : 0)
  }
  const restart = () => {
    setDeck(makeDeck())
    setI(0)
    setAns(null)
    setRes([])
  }
  if (done)
    return (
      <div className="callout">
        <b className="h">Quiz finished</b>
        <p>
          Score:{' '}
          <b>
            {res.filter((r) => r.ok).length} / {res.length}
          </b>
        </p>
        <ul>
          {summary.map(([t, [a, n]]) => (
            <li key={t}>
              {t}: {a}/{n}
            </li>
          ))}
        </ul>
        <button className="pillbtn" onClick={restart}>
          New quiz
        </button>{' '}
        <a href="#/progress">See your progress →</a>
      </div>
    )
  return (
    <div className="callout">
      <b className="h">
        Question {i + 1} of {deck.length} · topic: {q.t}
      </b>
      <Prose html={`<p>${q.q}</p>`} />
      <div className="opts">
        {q.o.map((o, k) => (
          <button
            key={k}
            disabled={ans !== null}
            className={ans === null ? '' : k === q.a ? 'right' : k === ans ? 'wrong' : ''}
            onClick={() => choose(k)}
          >
            <Prose html={o} />
          </button>
        ))}
      </div>
      {ans !== null && (
        <>
          <Prose html={`<p>${ans === q.a ? '✅ Correct.' : '❌ Not quite.'} ${q.why}</p>`} />
          <button
            className="pillbtn"
            onClick={() => {
              setI(i + 1)
              setAns(null)
            }}
          >
            {i + 1 === deck.length ? 'Finish' : 'Next →'}
          </button>
        </>
      )}
    </div>
  )
}
