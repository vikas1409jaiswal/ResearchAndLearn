import { useEffect } from 'react'

/** Frees geometry that was built by hand, when it is replaced or the part closes. */
export function useDispose(thing: { dispose: () => void }) {
  useEffect(() => () => thing.dispose(), [thing])
}
