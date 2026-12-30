// Keeps opened pages working without a network (sw.js), and offers a new version without forcing it.

/** A bar at the bottom with one button. Plain DOM, so that it works beside any page. */
function notice(text: string, action: string, onAccept: () => void) {
  document.querySelector('.update')?.remove()
  const bar = document.createElement('div')
  bar.className = 'update'
  bar.setAttribute('role', 'status')
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'pillbtn'
  button.textContent = action
  button.addEventListener('click', onAccept)
  bar.append(text, button)
  document.body.append(bar)
}

/** `root` leads from this page to the folder of the whole app: `./` on the home page, `../` in a course. */
export function startOffline(root: string): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  const { serviceWorker } = navigator
  // On a first visit nothing is being replaced
  let controlled = !!serviceWorker.controller
  let accepted = false

  const offer = (waiting: ServiceWorker) =>
    notice('A new version is available.', 'Update now', () => {
      accepted = true
      waiting.postMessage({ type: 'update' })
    })
  const keep = () =>
    void serviceWorker.ready.then((registration) =>
      registration.active?.postMessage({
        type: 'keep',
        urls: performance.getEntriesByType('resource').map((entry) => entry.name),
      }),
    )

  serviceWorker.addEventListener('controllerchange', () => {
    if (accepted) location.reload()
    // Accepted in another tab: this one goes on until the student reloads it
    else if (controlled) notice('The app was updated in another tab.', 'Reload', () => location.reload())
    // From here on a change replaces a worker that was in charge
    controlled = true
    keep()
  })
  serviceWorker
    .register(`${root}sw.js`)
    .then((registration) => {
      if (registration.waiting && controlled) offer(registration.waiting)
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'installed' && serviceWorker.controller) offer(worker)
        })
      })
      keep()
    })
    // Without the worker the pages work as before, only not offline
    .catch(() => {})
  window.addEventListener('load', keep)
}
