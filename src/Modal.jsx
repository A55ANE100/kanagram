import { useEffect, useRef } from 'react'

/** A pop-up. The browser handles focus and Esc; clicking outside closes it too. */
export default function Modal({ title, closeLabel, onClose, children }) {
  const dialog = useRef(null)
  useEffect(() => dialog.current.showModal(), [])
  const close = () => dialog.current.close()

  return (
    <dialog
      ref={dialog}
      aria-labelledby="modal-title"
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && close()}
    >
      <div className="modal">
        <h2 id="modal-title">{title}</h2>
        {children}
        <button className="primary" onClick={close} autoFocus>{closeLabel}</button>
      </div>
    </dialog>
  )
}
