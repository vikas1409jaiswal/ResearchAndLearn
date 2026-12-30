import { gridLayout } from '../math/layout.ts'
import { Box, Label } from './basic.tsx'

export interface Cell {
  label: string
  /** A marked cell stands out towards the viewer, so that the colour is not the only sign */
  marked?: boolean
  color?: string
}

/** A grid of labelled boxes, row by row from the top: memory, caches, matrices, lattices. */
export function Cells({ cells, columns, size = 0.7 }: { cells: Cell[]; columns: number; size?: number }) {
  const places = gridLayout(Math.ceil(cells.length / columns), columns, size)
  return (
    <group>
      {cells.map((cell, i) => {
        const [x, , z] = places[i]
        const y = cell.marked ? -size * 0.35 : 0
        return (
          <group key={i} position={[x, y, z]}>
            <Box
              size={[size * 0.9, size * 0.4, size * 0.9]}
              color={cell.color ?? (cell.marked ? '#f0b429' : '#2f4a7a')}
            />
            <Label position={[0, -size * 0.25, 0]}>{cell.label}</Label>
          </group>
        )
      })}
    </group>
  )
}
