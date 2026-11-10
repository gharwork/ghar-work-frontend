import { useState } from 'react'
import { EmptyState, useCopy } from './Ui.jsx'
import Icon from './ChatIcon.jsx'
import { ChatAvatar, callDuration } from './ChatCall.jsx'
import { chatMoney, chatText } from './chatModel.js'
import { statusText } from './ChatMessages.jsx'

export function ConversationDetails({
  person,
  active,
  worker,
  calls,
  onClose,
  onCall,
  onOffer,
  onImage,
  onHistory,
}) {
  const copy = useCopy()
  const offers = active.messages.filter((item) => item.type === 'offer')
  const latestOffer = offers.at(-1)
  const acceptedOffer = offers.findLast(
    (item) => item.offerStatus === 'accepted'
  )
  const shared = active.messages.filter((message) =>
    ['image', 'file'].includes(message.type)
  )
  return (
    <aside
      className="msg-details"
      aria-label={copy('Service details', 'سروس کی تفصیلات')}
    >
      <header>
        <span>{copy('Conversation details', 'گفتگو کی تفصیلات')}</span>
        <button
          className="msg-square"
          aria-label={copy(
            'Close conversation details',
            'گفتگو کی تفصیلات بند کریں'
          )}
          onClick={onClose}
        >
          <Icon name="close" size={17} />
        </button>
      </header>
      <div className="msg-details-scroll">
        <div className="msg-details-person">
          <ChatAvatar person={person} large />
          <h3>
            {person.name}
            {person.verified && <Icon name="shield" size={17} />}
          </h3>
          <p>{chatText(person.service, copy)}</p>
          <span
            className={`msg-availability ${person.online ? 'is-online' : ''}`}
          >
            <i />
            {person.online
              ? copy('Available to chat', 'گفتگو کے لیے دستیاب')
              : copy('Offline right now', 'ابھی آف لائن')}
          </span>
          <div className="msg-details-actions">
            <button onClick={() => onCall('audio')}>
              <Icon name="phone" size={17} />
              {copy('Audio', 'آڈیو')}
            </button>
            <button onClick={() => onCall('video')}>
              <Icon name="video" size={18} />
              {copy('Video', 'ویڈیو')}
            </button>
          </div>
        </div>
        <section className="msg-detail-section">
          <h4>{copy('THE JOB AT A GLANCE', 'کام کی تفصیل')}</h4>
          <div className="msg-job-cover">
            <img
              src={
                worker
                  ? '/home-repair.webp'
                  : person.category === 'drop'
                    ? '/home-plumbing.webp'
                    : person.category === 'sparkle'
                      ? '/home-cleaning.webp'
                      : '/home-repair.webp'
              }
              alt=""
            />
            <span className="msg-service-icon">
              <Icon name={person.category} size={17} />
            </span>
          </div>
          <h3>{chatText(person.job, copy)}</h3>
          <span className={`msg-status is-${active.status}`}>
            {statusText(active.status, copy)}
          </span>
          <dl>
            <div>
              <dt>
                <Icon name="pin" size={14} />
                {copy('Area', 'علاقہ')}
              </dt>
              <dd>{person.area}</dd>
            </div>
            <div>
              <dt>
                <Icon name="tag" size={14} />
                {acceptedOffer
                  ? copy('Agreed fare', 'طے شدہ قیمت')
                  : copy('Proposed fare', 'تجویز کردہ قیمت')}
              </dt>
              <dd>
                {acceptedOffer
                  ? chatMoney(acceptedOffer.amount)
                  : latestOffer
                    ? chatMoney(latestOffer.amount)
                    : active.price
                      ? chatMoney(active.price)
                      : copy('To discuss', 'طے کرنا ہے')}
              </dd>
            </div>
          </dl>
          <button className="msg-full-action" onClick={onOffer}>
            {copy(
              worker ? 'Send a quote' : 'Discuss the fare',
              worker ? 'قیمت بھیجیں' : 'قیمت پر بات کریں'
            )}
            <Icon name="arrow" size={15} />
          </button>
        </section>
        <section className="msg-detail-section">
          <div className="msg-section-heading">
            <h4>{copy('SHARED FILES', 'شیئر کردہ فائلیں')}</h4>
            <span>{shared.length.toString().padStart(2, '0')}</span>
          </div>
          {shared.length ? (
            <div className="msg-shared-grid">
              {shared.map((message) =>
                message.type === 'image' ? (
                  <button
                    key={message.id}
                    aria-label={`${copy('View photo', 'تصویر دیکھیں')}: ${message.name}`}
                    onClick={() => onImage(message)}
                  >
                    <img src={message.src} alt={message.name} />
                  </button>
                ) : (
                  <a
                    key={message.id}
                    href={message.src}
                    download={message.name}
                    title={message.name}
                  >
                    <Icon name="file" />
                    <span>{message.name}</span>
                  </a>
                )
              )}
            </div>
          ) : (
            <p className="msg-muted">
              {copy(
                'Photos and documents will appear here.',
                'تصاویر اور دستاویزات یہاں نظر آئیں گی۔'
              )}
            </p>
          )}
        </section>
        <section className="msg-detail-section">
          <div className="msg-section-heading">
            <h4>{copy('RECENT CALLS', 'حالیہ کالز')}</h4>
            <button className="msg-text-link" onClick={onHistory}>
              {copy('View all', 'سب دیکھیں')}
            </button>
          </div>
          {calls.slice(0, 2).map((item) => (
            <button
              key={item.id}
              className="msg-mini-call"
              onClick={() => onCall(item.type)}
            >
              <Icon
                name={item.type === 'video' ? 'video' : 'phone'}
                size={16}
              />
              <span>
                <strong>
                  {item.outcome === 'missed'
                    ? copy('Missed call', 'مسڈ کال')
                    : copy(
                        item.type === 'video' ? 'Video call' : 'Audio call',
                        item.type === 'video' ? 'ویڈیو کال' : 'آڈیو کال'
                      )}
                </strong>
                <small>{chatText(item.time, copy)}</small>
              </span>
              <Icon name="outgoing" size={14} />
            </button>
          ))}
          {!calls.length && (
            <p className="msg-muted">
              {copy(
                'No calls in this conversation yet.',
                'اس گفتگو میں ابھی کوئی کال نہیں۔'
              )}
            </p>
          )}
        </section>
        <div className="msg-kind-note">
          <Icon name="heart" size={18} />
          <strong>
            {copy('Good work. Good conversations.', 'اچھا کام، اچھی گفتگو۔')}
          </strong>
          <p>
            {copy(
              "Keep it kind, agree on the details and respect each other's time.",
              'احترام سے بات کریں، تفصیلات طے کریں اور وقت کی قدر کریں۔'
            )}
          </p>
        </div>
      </div>
    </aside>
  )
}

export function CallHistory({ calls, contacts, query, onCall, onOpen }) {
  const copy = useCopy()
  const [filter, setFilter] = useState('all')
  const visible = calls.filter(
    (call) =>
      (filter !== 'missed' || call.outcome === 'missed') &&
      (filter !== 'video' || call.type === 'video') &&
      contacts
        .find((person) => person.id === call.peerId)
        .name.toLowerCase()
        .includes(query.toLowerCase().trim())
  )
  return (
    <section className="msg-call-history">
      <header>
        <div>
          <span className="msg-overline">
            {copy('KEEP THE CONVERSATION GOING', 'گفتگو جاری رکھیں')}
          </span>
          <h2>{copy('Your recent calls', 'آپ کی حالیہ کالز')}</h2>
          <p>
            {copy(
              'The right words are sometimes easier said.',
              'کبھی بات کرنا زیادہ آسان ہوتا ہے۔'
            )}
          </p>
        </div>
        <span className="msg-history-art">
          <Icon name="phone" size={31} />
        </span>
      </header>
      <div className="msg-call-history-toolbar">
        <div className="msg-filters">
          {[
            ['all', copy('All calls', 'تمام کالز')],
            ['missed', copy('Missed', 'مسڈ')],
            ['video', copy('Video', 'ویڈیو')],
          ].map(([key, text]) => (
            <button
              key={key}
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
            >
              {text}
            </button>
          ))}
        </div>
        <button
          className="msg-text-link"
          onClick={() => onCall(contacts[0].id, 'audio', true)}
        >
          <Icon name="incoming" size={15} />
          {copy('Preview incoming call', 'آنے والی کال کا پیش نظارہ')}
        </button>
      </div>
      <div className="msg-history-list">
        {visible.map((call) => {
          const peer = contacts.find((person) => person.id === call.peerId)
          return (
            <div key={call.id} className="msg-history-row">
              <ChatAvatar person={peer} />
              <button
                className="msg-history-person"
                onClick={() => onOpen(peer.id)}
              >
                <strong>{peer.name}</strong>
                <small className={call.outcome === 'missed' ? 'is-missed' : ''}>
                  <Icon
                    name={
                      call.direction === 'incoming' ? 'incoming' : 'outgoing'
                    }
                    size={13}
                  />
                  {call.outcome === 'missed'
                    ? copy('Missed call', 'مسڈ کال')
                    : call.outcome === 'declined'
                      ? copy('Declined', 'مسترد')
                      : call.outcome === 'cancelled'
                        ? copy('Cancelled', 'منسوخ')
                        : copy(
                            call.direction === 'incoming'
                              ? 'Incoming'
                              : 'Outgoing',
                            call.direction === 'incoming'
                              ? 'آنے والی'
                              : 'کی گئی'
                          )}
                  {call.duration > 0 && ` · ${callDuration(call.duration)}`}
                </small>
              </button>
              <span className="msg-history-time">
                {chatText(call.time, copy)}
              </span>
              <button
                className="msg-square"
                aria-label={`${copy('Call', 'کال کریں')} ${peer.name} (${call.type})`}
                onClick={() => onCall(peer.id, call.type)}
              >
                <Icon
                  name={call.type === 'video' ? 'video' : 'phone'}
                  size={19}
                />
              </button>
            </div>
          )
        })}
        {!visible.length && (
          <EmptyState
            icon="chat"
            title={copy('No calls here yet', 'ابھی کوئی کال نہیں')}
            description={copy(
              'Try another filter or call someone from a conversation.',
              'دوسرا فلٹر آزمائیں یا گفتگو سے کال کریں۔'
            )}
          />
        )}
      </div>
      <div className="msg-history-footer">
        <Icon name="chat" size={18} />
        <p>
          {copy(
            'Not a good time to call? Leave a message instead.',
            'کال کا مناسب وقت نہیں؟ پیغام چھوڑ دیں۔'
          )}
        </p>
      </div>
    </section>
  )
}
