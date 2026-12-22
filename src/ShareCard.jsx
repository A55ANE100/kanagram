import { useEffect, useState } from 'react'
import Modal from './Modal.jsx'
import { drawCard } from './lib/card.js'
import { canSharePicture, copyPicture, copyText, sharePicture } from './lib/share.js'

const NOTES = {
  copied: 'Copied. Paste it anywhere.',
  failed: 'Your browser blocked that. Try saving the picture instead.',
}

/** Shows the result as a picture, with ways to send it. */
export default function ShareCard({ result, text, alt, onShared, onClose }) {
  const [picture, setPicture] = useState(null) // { file, url }
  const [broken, setBroken] = useState(false)
  const [note, setNote] = useState('')

  useEffect(() => {
    let url
    let open = true
    drawCard(result).then(
      (blob) => {
        if (!open) return
        const file = new File([blob], `kanagram-${result.number}.png`, { type: 'image/png' })
        url = URL.createObjectURL(file)
        setPicture({ file, url })
      },
      () => open && setBroken(true),
    )
    return () => {
      open = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [])

  async function run(action) {
    const outcome = await action()
    if (outcome === 'shared' || outcome === 'copied') onShared()
    setNote(NOTES[outcome] ?? '')
  }

  return (
    <Modal title="Your result" closeLabel="Close" onClose={onClose} quiet>
      <div className="card">
        {picture && <img src={picture.url} alt={alt} width="1080" height="1080" />}
        {broken && <p>The picture didn’t load. You can still copy your result as text.</p>}
      </div>
      <div className="share">
        {picture &&
          (canSharePicture(picture.file) ? (
            <button className="primary" onClick={() => run(() => sharePicture(picture.file, text))}>
              Share
            </button>
          ) : (
            <button className="primary" onClick={() => run(() => copyPicture(picture.file))}>
              Copy picture
            </button>
          ))}
        {picture && (
          <a className="button" href={picture.url} download={picture.file.name} onClick={onShared}>
            Save picture
          </a>
        )}
        <button onClick={() => run(() => copyText(text))}>Copy as text</button>
      </div>
      <p className="note" role="status">{note}</p>
    </Modal>
  )
}
