/** The first stop of the Tab key: past the menu, to the page. */
export function SkipLink() {
  return (
    <a
      className="skip"
      href="#main"
      onClick={(e) => {
        // The address holds the page of the course, so it must not change
        e.preventDefault()
        document.getElementById('main')?.focus()
      }}
    >
      Skip to content
    </a>
  )
}
