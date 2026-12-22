import { useEffect, useRef } from 'react'

/** A pop-up. The browser handles focus and Esc; clicking outside closes it too. */
export default function Modal({ title, closeLabel, onClose, quiet, children }) {
  const dialog = useRef(null)
  const heading = useRef(null)
  useEffect(() => {
    dialog.current.showModal()
    if (quiet) heading.current.focus()
  }, [])
  const close = () => dialog.current.close()

  return (
    <dialog
      ref={dialog}
      aria-labelledby="modal-title"
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && close()}
    >
      <div className="modal">
        <h2 id="modal-title" ref={heading} tabIndex={-1}>{title}</h2>
        {children}
        <button className={quiet ? 'quiet' : 'primary'} onClick={close} autoFocus={!quiet}>{closeLabel}</button>
      </div>
    </dialog>
  )
}
