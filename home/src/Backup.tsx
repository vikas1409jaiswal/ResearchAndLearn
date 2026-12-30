import { useState } from 'react'
import { exportProgress, importProgress, readExport } from '@shared/progress'

/** The progress of all courses, to a file and back. */
export function Backup() {
  const [message, setMessage] = useState('')

  const save = () => {
    const url = URL.createObjectURL(new Blob([exportProgress()], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `research-and-learn-progress-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const load = async (file: File | undefined) => {
    if (!file) return
    setMessage('')
    // A real export is far smaller; a huge file would freeze the page
    if (file.size > 5_000_000) return setMessage('This file is too large to be a progress file.')
    let text: string
    try {
      text = await file.text()
    } catch {
      return setMessage('The file could not be read.')
    }
    const read = readExport(text)
    if ('error' in read) return setMessage(read.error)
    if (!confirm('Replace all progress stored in this browser with the progress in this file?')) return
    setMessage(
      importProgress(read.data)
        ? 'Progress imported.'
        : 'The progress could not be stored in this browser. Nothing was changed.',
    )
  }

  return (
    <section className="backup" aria-labelledby="backup-title">
      <h2 id="backup-title">Your progress</h2>
      <p>It is stored in this browser only. Save it to a file to move it to another computer.</p>
      <p className="actions">
        <button type="button" className="pillbtn" onClick={save}>
          Export progress
        </button>
        <label>
          Import from a file
          <input
            type="file"
            accept="application/json,.json"
            onChange={(e) => {
              void load(e.target.files?.[0])
              // so that the same file can be chosen again
              e.target.value = ''
            }}
          />
        </label>
      </p>
      <p role="status">{message}</p>
    </section>
  )
}
