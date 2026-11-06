import { useEffect, useRef, useState } from 'react'
import { Modal, useCopy } from './Ui.jsx'
import Icon from './ChatIcon.jsx'

export const callDuration = (seconds) =>
  `${Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`

export function ChatAvatar({ person, large = false }) {
  return (
    <span
      className={`msg-avatar msg-avatar-${person.color}${large ? ' msg-avatar-large' : ''}`}
      aria-hidden="true"
    >
      {person.initials}
      {person.online && !large && <i />}
    </span>
  )
}

export default function ChatCall({
  person,
  userName,
  type,
  incoming = false,
  onClose,
  onComplete,
}) {
  const copy = useCopy()
  const [phase, setPhase] = useState(incoming ? 'incoming' : 'ringing')
  const [mode, setMode] = useState(type)
  const [muted, setMuted] = useState(false)
  const [speaker, setSpeaker] = useState(true)
  const [camera, setCamera] = useState(type === 'video')
  const [seconds, setSeconds] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const [outcome, setOutcome] = useState('ended')
  const recorded = useRef(false)
  useEffect(() => {
    if (phase !== 'ringing') return
    const timer = setTimeout(() => setPhase('connected'), 1800)
    return () => clearTimeout(timer)
  }, [phase])
  useEffect(() => {
    if (phase !== 'connected') return
    const started = Date.now()
    const timer = setInterval(
      () => setSeconds(Math.floor((Date.now() - started) / 1000)),
      1000
    )
    return () => clearInterval(timer)
  }, [phase])
  const finish = (close = false) => {
    if (!recorded.current) {
      const result =
        phase === 'incoming'
          ? 'declined'
          : phase === 'ringing'
            ? 'cancelled'
            : 'ended'
      recorded.current = true
      setOutcome(result)
      onComplete({
        type: mode,
        direction: incoming ? 'incoming' : 'outgoing',
        outcome: result,
        duration: seconds,
      })
    }
    if (close) onClose()
    else setPhase('ended')
  }
  const status =
    phase === 'incoming'
      ? copy('Incoming call', 'آنے والی کال')
      : phase === 'ringing'
        ? copy('Calling...', 'کال ملائی جا رہی ہے...')
        : phase === 'ended'
          ? copy('Call ended', 'کال ختم ہو گئی')
          : callDuration(seconds)
  return (
    <Modal
      title={copy(
        mode === 'video' ? 'Video call' : 'Audio call',
        mode === 'video' ? 'ویڈیو کال' : 'آڈیو کال'
      )}
      onClose={() => finish(true)}
      wide
    >
      <div
        className={`msg-call ${mode === 'video' ? 'is-video' : ''} ${expanded ? 'is-expanded' : ''}`}
      >
        <div className="msg-call-top">
          <span className="msg-call-badge">
            <i />
            {copy('Preview call', 'کال کا پیش نظارہ')}
          </span>
          <button
            className="msg-call-icon"
            aria-label={copy('Expand call view', 'کال کا منظر بڑا کریں')}
            aria-pressed={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            <Icon name="expand" />
          </button>
        </div>
        {mode === 'video' && phase === 'connected' && (
          <div className="msg-video-room" aria-hidden="true" />
        )}
        <div className="msg-call-person">
          <div
            className={`msg-call-orbit ${phase === 'ringing' || phase === 'incoming' ? 'is-ringing' : ''}`}
          >
            <ChatAvatar person={person} large />
          </div>
          <h3>{person.name}</h3>
          <p className="msg-call-status" role="status">
            {phase === 'connected' && <i />}
            {status}
          </p>
          {phase === 'connected' && mode === 'video' && (
            <span className="msg-camera-note">
              <Icon name="videoOff" size={16} />
              {copy(
                'Their camera is off in this preview',
                'اس پیش نظارے میں ان کا کیمرا بند ہے'
              )}
            </span>
          )}
          {phase === 'ended' && (
            <p className="msg-call-recap">
              {outcome === 'ended'
                ? `${copy('Call duration', 'کال کا دورانیہ')} ${callDuration(seconds)}`
                : copy(
                    outcome === 'declined'
                      ? 'You declined this call.'
                      : 'You cancelled this call.',
                    outcome === 'declined'
                      ? 'آپ نے کال مسترد کر دی۔'
                      : 'آپ نے کال منسوخ کر دی۔'
                  )}
            </p>
          )}
        </div>
        {mode === 'video' && phase !== 'ended' && (
          <div className={`msg-self-video ${camera ? 'camera-on' : ''}`}>
            <Icon name={camera ? 'user' : 'videoOff'} size={28} />
            <span>
              {copy('You', 'آپ')} {muted && <Icon name="micOff" size={12} />}
            </span>
            <small>
              {camera
                ? copy('Camera preview', 'کیمرا پیش نظارہ')
                : copy('Camera off', 'کیمرا بند')}
            </small>
          </div>
        )}
        {phase === 'ended' ? (
          <div className="msg-call-end">
            <span>
              <Icon name="check" />
              {copy(
                'Added to your preview call history',
                'پیش نظارے کی کال ہسٹری میں شامل'
              )}
            </span>
            <button className="gw-button gw-primary" onClick={onClose}>
              {copy('Back to conversation', 'گفتگو پر واپس جائیں')}
            </button>
          </div>
        ) : phase === 'incoming' ? (
          <div className="msg-call-controls">
            <CallControl
              icon="hangup"
              label={copy('Decline', 'مسترد کریں')}
              danger
              onClick={() => finish()}
            />
            <CallControl
              icon={mode === 'video' ? 'video' : 'phone'}
              label={copy('Accept call', 'کال قبول کریں')}
              accept
              onClick={() => setPhase('connected')}
            />
          </div>
        ) : (
          <div className="msg-call-controls">
            <CallControl
              icon={muted ? 'micOff' : 'mic'}
              label={
                muted
                  ? copy('Unmute', 'آواز کھولیں')
                  : copy('Mute', 'خاموش کریں')
              }
              pressed={muted}
              onClick={() => setMuted(!muted)}
            />
            <CallControl
              icon={camera ? 'video' : 'videoOff'}
              label={
                camera
                  ? copy('Camera off', 'کیمرا بند')
                  : copy('Camera on', 'کیمرا کھولیں')
              }
              pressed={!camera}
              onClick={() => {
                setCamera(!camera)
                if (!camera) setMode('video')
              }}
            />
            <CallControl
              icon={speaker ? 'speaker' : 'speakerOff'}
              label={copy('Speaker', 'اسپیکر')}
              pressed={speaker}
              onClick={() => setSpeaker(!speaker)}
            />
            <CallControl
              icon="hangup"
              label={copy('End call', 'کال ختم کریں')}
              danger
              onClick={() => finish()}
            />
          </div>
        )}
        <p className="msg-call-disclaimer">
          {copy(
            'Interactive preview. No one is called; your camera and microphone stay off.',
            'یہ پیش نظارہ ہے۔ کسی کو کال نہیں ہوتی؛ آپ کا کیمرا اور مائیک بند رہتے ہیں۔'
          )}
        </p>
        <span className="gw-sr-only">{userName}</span>
      </div>
    </Modal>
  )
}

function CallControl({ icon, label, pressed, danger, accept, onClick }) {
  return (
    <div className="msg-call-control">
      <button
        className={`${danger ? 'is-danger' : accept ? 'is-accept' : ''}`}
        aria-label={label}
        aria-pressed={pressed}
        onClick={onClick}
      >
        <Icon name={icon} size={23} />
      </button>
      <span>{label}</span>
    </div>
  )
}
