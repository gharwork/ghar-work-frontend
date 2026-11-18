import { useEffect, useRef, useState } from 'react'
import { Modal } from '../../Ui.jsx'

function MediaStreamView({ stream, muted, label }) {
  const element = useRef(null)
  useEffect(() => {
    const video = element.current
    if (video) {
      video.srcObject = stream || null
      video.play().catch(() => {})
    }
    return () => { if (video) video.srcObject = null }
  }, [stream])
  return <video ref={element} autoPlay playsInline muted={muted} aria-label={label} />
}

export default function LiveCallModal({ media, name, connection, run, onDismiss }) {
  const [muted, setMuted] = useState(false)
  const [camera, setCamera] = useState(true)
  const calls = () => connection.current?.client.media
  const active = ['connecting', 'connected'].includes(media.state)
  const finished = ['ended', 'failed'].includes(media.state)
  const close = () => { calls()?.end(media.id); onDismiss() }
  const toggleMute = () => run(() => { calls().mute(media.id, !muted); setMuted(!muted) })
  const toggleCamera = () => run(() => { calls().camera(media.id, !camera); setCamera(!camera) })

  return <Modal title={`${media.video ? 'Video' : 'Audio'} call with ${name}`} onClose={close}>
    <div className="gw-live-call">
      <p role="status">{media.state}</p>
      <MediaStreamView stream={media.remoteStream} label="Remote call media" />
      {media.localStream && <MediaStreamView stream={media.localStream} muted label="Your call preview" />}
      {media.state === 'incoming' && <>
        <button className="gw-button gw-primary" onClick={() => run(() => calls().accept(media.id))}>Accept call</button>
        <button className="gw-button gw-secondary" onClick={() => calls()?.reject(media.id)}>Decline call</button>
      </>}
      {active && <>
        <button className="gw-button gw-secondary" onClick={toggleMute}>{muted ? 'Unmute' : 'Mute'}</button>
        {media.video && <button className="gw-button gw-secondary" onClick={toggleCamera}>{camera ? 'Camera off' : 'Camera on'}</button>}
      </>}
      {!finished && <button className="gw-button gw-secondary" onClick={() => calls()?.end(media.id)}>End call</button>}
    </div>
  </Modal>
}
