import { Component, type ReactNode } from 'react'

/** A lab or 3D view that cannot be loaded (no network, a replaced build) leaves the rest of the page working. */
export class LabBoundary extends Component<
  { children: ReactNode; className?: string; onError?: () => void },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError?.()
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className={`${this.props.className ?? 'lab'} failed`} role="alert">
        <p>This lab could not be loaded. Check the connection and reload the page.</p>
        <button type="button" className="pillbtn" onClick={() => location.reload()}>
          Reload
        </button>
      </div>
    )
  }
}
