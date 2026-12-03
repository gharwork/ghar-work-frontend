import { useCopy } from './Ui.jsx'
import Icon from './ChatIcon.jsx'
import { ChatAvatar, callDuration } from './ChatCall.jsx'
import { chatMoney, chatText } from './chatModel.js'

export const messagePreview = (message, copy) =>
  !message
    ? copy('Start a conversation', 'گفتگو شروع کریں')
    : message.type === 'offer'
      ? `${copy('Fare offer', 'قیمت کی پیشکش')} · ${chatMoney(message.amount)}`
      : message.type === 'image'
        ? copy('Photo attachment', 'تصویر')
        : message.type === 'file'
          ? message.name
          : message.type === 'location'
            ? copy('Shared a location', 'مقام بھیجا')
            : message.type === 'schedule'
              ? copy('Suggested a visit time', 'وزٹ کا وقت تجویز کیا')
              : message.type === 'call'
                ? copy(
                    message.callType === 'video' ? 'Video call' : 'Audio call',
                    message.callType === 'video' ? 'ویڈیو کال' : 'آڈیو کال'
                  )
                : chatText(message.text, copy)
export const statusText = (status, copy) =>
  ({
    discussion: copy('Discussing details', 'تفصیلات پر گفتگو'),
    scheduled: copy('Visit scheduled', 'وزٹ طے ہے'),
    completed: copy('Completed', 'مکمل'),
  })[status]

export default function Message({
  message,
  person,
  onReply,
  onRetry,
  onImage,
  onOffer,
  onCounter,
  onCall,
}) {
  const copy = useCopy()
  const own = message.from === 'me'
  const { delivery, persistence } = message
  const status = delivery === 'read' ? copy('Read', 'پڑھ لیا')
    : delivery === 'delivered' ? copy('Delivered', 'پہنچ گیا')
    : persistence === 'synced' || delivery === 'sent' ? copy('Sent', 'بھیج دیا')
    : persistence === 'failed' ? copy('Not sent', 'نہیں بھیجا گیا')
    : copy('Sending', 'بھیجا جا رہا ہے')
  if (message.type === 'system')
    return (
      <div className="msg-system-message">
        <Icon name="check" size={14} />
        <span>{chatText(message.text, copy)}</span>
      </div>
    )
  const offerStatuses = {
    pending: copy('Awaiting response', 'جواب کا انتظار'),
    accepted: copy('Fare agreed', 'قیمت طے ہو گئی'),
    declined: copy('Offer declined', 'پیشکش مسترد'),
    superseded: copy('Revised offer below', 'نئی پیشکش نیچے ہے'),
  }
  return (
    <div className={`msg-message ${own ? 'is-own' : ''}`} data-incoming-id={message.liveMode && !own ? message.id : undefined}>
      {!own && (
        <span className="msg-message-avatar">
          <ChatAvatar person={person} />
        </span>
      )}
      <div className="msg-message-content">
        {message.type === 'offer' ? (
          <div className={`msg-offer-card is-${message.offerStatus}`}>
            <header>
              <span className="msg-offer-icon">
                <Icon name="tag" size={18} />
              </span>
              <span>
                <strong>
                  {message.counterTo
                    ? copy('Counter-offer', 'جوابی پیشکش')
                    : copy("Let's agree on a fair price", 'مناسب قیمت طے کریں')}
                </strong>
                <small>{chatText(person.job, copy)}</small>
              </span>
            </header>
            <div className="msg-offer-price">
              <span>{copy('TOTAL ESTIMATE', 'کل تخمینہ')}</span>
              <strong>{chatMoney(message.amount)}</strong>
            </div>
            <div className="msg-offer-breakdown">
              <span>
                {copy('Labour & service', 'مزدوری اور سروس')}
                <b>{chatMoney(message.labour)}</b>
              </span>
              <span>
                {copy('Visit fee', 'وزٹ کی فیس')}
                <b>{chatMoney(message.visit)}</b>
              </span>
            </div>
            {message.note && <p>{chatText(message.note, copy)}</p>}
            {message.offerStatus === 'pending' && !own ? (
              <div className="msg-offer-actions">
                <button
                  className="gw-button gw-primary"
                  onClick={() => onOffer(message, 'accepted')}
                >
                  <Icon name="check" size={15} />
                  {copy('Accept offer', 'پیشکش قبول کریں')}
                </button>
                <button
                  className="gw-button gw-secondary"
                  onClick={() => onCounter(message)}
                >
                  {copy('Counter-offer', 'جوابی پیشکش')}
                </button>
                <button
                  className="msg-decline"
                  onClick={() => onOffer(message, 'declined')}
                >
                  {copy('Decline', 'مسترد کریں')}
                </button>
              </div>
            ) : (
              <div className="msg-offer-state">
                <Icon
                  name={
                    message.offerStatus === 'accepted'
                      ? 'check'
                      : message.offerStatus === 'pending'
                        ? 'clock'
                        : 'info'
                  }
                  size={15}
                />
                {offerStatuses[message.offerStatus]}
              </div>
            )}
          </div>
        ) : message.type === 'call' ? (
          <button
            className="msg-call-message"
            onClick={() => onCall(message.callType)}
          >
            <span>
              <Icon name={message.callType === 'video' ? 'video' : 'phone'} />
            </span>
            <div>
              <strong>
                {copy(
                  message.callType === 'video' ? 'Video call' : 'Audio call',
                  message.callType === 'video' ? 'ویڈیو کال' : 'آڈیو کال'
                )}
              </strong>
              <small>
                {message.outcome === 'ended'
                  ? callDuration(message.duration)
                  : message.outcome === 'declined'
                    ? copy('Declined', 'مسترد')
                    : copy('Cancelled', 'منسوخ')}{' '}
                · {copy('Preview', 'پیش نظارہ')}
              </small>
            </div>
            <Icon name="outgoing" size={16} />
          </button>
        ) : (
          <div
            className={`msg-bubble ${message.type ? `msg-bubble-${message.type}` : ''}`}
          >
            {message.reply && <blockquote>{message.reply}</blockquote>}
            {message.type === 'image' ? (
              <>
                <button className="msg-image-message" onClick={onImage}>
                  <img
                    src={message.src}
                    alt={chatText(message.caption, copy) || message.name}
                  />
                  <span>
                    <Icon name="expand" size={15} />
                  </span>
                </button>
                {message.caption && <p>{chatText(message.caption, copy)}</p>}
              </>
            ) : message.type === 'file' ? (
              <>
                <a
                  className="msg-file-message"
                  href={message.src}
                  download={message.name}
                >
                  <span>
                    <Icon name="file" size={23} />
                  </span>
                  <div>
                    <strong>{message.name}</strong>
                    <small>
                      {Math.max(1, Math.round(message.size / 1024))} KB ·{' '}
                      {copy('Download', 'ڈاؤن لوڈ')}
                    </small>
                  </div>
                  <Icon name="download" size={17} />
                </a>
                {message.caption && <p>{message.caption}</p>}
              </>
            ) : message.type === 'location' ? (
              <>
                <Icon name="pin" size={20} />
                <strong>{copy('Shared location', 'شیئر کردہ مقام')}</strong>
                <p>{message.text}</p>
                <a className="msg-open-map" target="_blank" rel="noreferrer" href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(message.point ? `${message.point.lat},${message.point.lng}` : message.text)}>
                  {copy('Open in Maps', 'نقشے میں کھولیں')} <span aria-hidden="true">↗</span>
                </a>
              </>
            ) : message.type === 'schedule' ? (
              <div className="msg-schedule-message">
                <span className="msg-service-icon">
                  <Icon name="calendar" size={22} />
                </span>
                <div>
                  <small>{copy('Suggested visit', 'تجویز کردہ وزٹ')}</small>
                  <strong>{chatText(message.when, copy)}</strong>
                  {message.note && <p>{chatText(message.note, copy)}</p>}
                </div>
              </div>
            ) : (
              <p>{chatText(message.text, copy)}</p>
            )}
          </div>
        )}
        <div className="msg-message-meta" data-delivery={message.delivery} data-persistence={message.persistence}>
          <span>{message.time}</span>
          {own && (message.liveMode ? <span>{status}</span> : <Icon name="check" size={12} />)}
          {own && onRetry && persistence === 'failed' && !['sent', 'delivered', 'read'].includes(delivery) &&
            <button type="button" className="msg-message-retry" onClick={onRetry}>{copy('Retry', 'دوبارہ کوشش')}</button>}
          <button
            onClick={onReply}
            aria-label={`${copy('Reply to message', 'پیغام کا جواب دیں')}: ${messagePreview(message, copy).slice(0, 40)}`}
          >
            <Icon name="reply" size={13} />
          </button>
        </div>
      </div>
    </div>
  )
}
