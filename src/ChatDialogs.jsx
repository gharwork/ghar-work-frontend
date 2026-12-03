import { useState } from 'react'
import { Field } from './ApiUi.jsx'
import { EmptyState, Modal, useCopy } from './Ui.jsx'
import Icon from './ChatIcon.jsx'
import { ChatAvatar } from './ChatCall.jsx'
import { chatMoney, chatText } from './chatModel.js'
import { locateDevice } from './location.js'

export function NewConversation({ contacts, worker, onSelect, onClose }) {
  const copy = useCopy()
  const [query, setQuery] = useState('')
  const matches = contacts.filter((person) =>
    `${person.name} ${chatText(person.job, copy)} ${chatText(person.service, copy)}`
      .toLowerCase()
      .includes(query.toLowerCase().trim())
  )
  return (
    <Modal title={copy('New conversation', 'نئی گفتگو')} onClose={onClose}>
      <div className="msg-dialog-body">
        <p className="msg-muted">
          {copy(
            worker
              ? 'Keep in touch with your customers about their jobs.'
              : 'Talk to a service provider about your home.',
            worker
              ? 'اپنے کسٹمرز سے کام کے بارے میں رابطے میں رہیں۔'
              : 'اپنے گھر کے کام کے لیے سروس فراہم کرنے والے سے بات کریں۔'
          )}
        </p>
        <label className="msg-search">
          <Icon name="search" size={18} />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy(
              'Search by name or service',
              'نام یا سروس سے تلاش کریں'
            )}
            aria-label={copy('Search contacts', 'رابطے تلاش کریں')}
          />
        </label>
        <span className="msg-overline">
          {copy('SAMPLE CONTACTS', 'نمونہ رابطے')}
        </span>
        <div className="msg-contact-options">
          {matches.map((person) => (
            <button key={person.id} onClick={() => onSelect(person.id)}>
              <ChatAvatar person={person} />
              <span>
                <strong>{person.name}</strong>
                <small>{chatText(person.job, copy)}</small>
              </span>
              <Icon name="chat" size={18} />
            </button>
          ))}
        </div>
        {!matches.length && (
          <EmptyState
            title={copy('No contacts found', 'کوئی رابطہ نہیں ملا')}
            description={copy(
              'Try a different name or service.',
              'دوسرا نام یا سروس تلاش کریں۔'
            )}
          />
        )}
      </div>
    </Modal>
  )
}

export function OfferDialog({ worker, offer, onClose, onSubmit }) {
  const copy = useCopy()
  const [labour, setLabour] = useState(offer?.labour ?? '')
  const [visit, setVisit] = useState(offer?.visit ?? 0)
  const [note, setNote] = useState('')
  const total = Number(labour) + Number(visit)
  return (
    <Modal
      title={
        offer
          ? copy('Make a counter-offer', 'جوابی پیشکش کریں')
          : worker
            ? copy('Send a quote', 'قیمت کی پیشکش بھیجیں')
            : copy('Discuss the fare', 'قیمت پر بات کریں')
      }
      onClose={onClose}
    >
      <form
        className="msg-dialog-body"
        onSubmit={(event) => {
          event.preventDefault()
          if (Number.isFinite(total) && total > 0 && total <= 1000000)
            onSubmit({
              type: 'offer',
              amount: total,
              labour: Number(labour),
              visit: Number(visit),
              note: note.trim(),
              offerStatus: 'pending',
              counterTo: offer?.id,
            })
        }}
      >
        <div className="msg-form-intro">
          <span className="msg-service-icon">
            <Icon name="tag" />
          </span>
          <p>
            {copy('A clear price. A good start.', 'واضح قیمت، بہتر آغاز۔')}
            <small>
              {copy(
                'Agree on the work and cost before getting started.',
                'کام شروع کرنے سے پہلے کام اور قیمت طے کریں۔'
              )}
            </small>
          </p>
        </div>
        {offer && (
          <div className="msg-previous-offer">
            <span>{copy('Current offer', 'موجودہ پیشکش')}</span>
            <strong>{chatMoney(offer.amount)}</strong>
          </div>
        )}
        <div className="msg-form-grid">
          <Field
            label={copy('Labour / service (Rs)', 'مزدوری / سروس (روپے)')}
            type="number"
            min="1"
            max="999999"
            step="1"
            required
            value={labour}
            onChange={(event) => setLabour(event.target.value)}
            placeholder="1,200"
          />
          <Field
            label={copy('Visit fee (Rs)', 'وزٹ کی فیس (روپے)')}
            type="number"
            min="0"
            max="999999"
            step="1"
            required
            value={visit}
            onChange={(event) => setVisit(event.target.value)}
          />
        </div>
        <label className="msg-field">
          <span>{copy('What is included?', 'کیا شامل ہے؟')}</span>
          <textarea
            rows="3"
            maxLength="500"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={copy(
              'Describe the work, materials and any exclusions...',
              'کام، سامان اور الگ اخراجات کی تفصیل...'
            )}
          />
        </label>
        <div className="msg-offer-total">
          <span>{copy('Total offer', 'کل پیشکش')}</span>
          <strong>{chatMoney(Number.isFinite(total) ? total : 0)}</strong>
        </div>
        <p className="msg-muted">
          {copy(
            'This preview does not create a booking or take a payment.',
            'یہ پیش نظارہ بکنگ یا ادائیگی نہیں کرتا۔'
          )}
        </p>
        <div className="msg-dialog-actions">
          <button
            type="button"
            className="gw-button gw-secondary"
            onClick={onClose}
          >
            {copy('Cancel', 'منسوخ کریں')}
          </button>
          <button
            type="submit"
            className="gw-button gw-primary"
            disabled={!Number.isFinite(total) || total <= 0 || total > 1000000}
          >
            <Icon name="send" size={17} />
            {copy('Send offer', 'پیشکش بھیجیں')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export function FareDialog({ onClose, onSubmit, disabled = false }) {
  const copy = useCopy()
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const valid = /^\d{1,7}$/.test(amount) && Number(amount) > 0 && Number(amount) <= 1000000
  return <Modal title={copy('Discuss fare', 'قیمت پر بات کریں')} onClose={() => { if (!sending) onClose() }}>
    <form className="msg-dialog-body" onSubmit={async event => {
      event.preventDefault()
      if (!valid || sending || disabled) return
      setSending(true)
      setError('')
      try {
        const price = chatMoney(Number(amount))
        const details = note.trim()
        await onSubmit({ text: `${copy('Suggested fare', 'تجویز کردہ قیمت')} · ${price}${details ? '\n' + details : ''}` })
      } catch {
        setError(copy('Could not send the suggestion. Try again.', 'تجویز نہیں بھیجی جا سکی۔ دوبارہ کوشش کریں۔'))
      } finally { setSending(false) }
    }}>
      <p className="msg-muted">{copy('Suggest a price for the work in this chat.', 'اس گفتگو میں کام کی قیمت تجویز کریں۔')}</p>
      <Field label={copy('Amount (PKR)', 'رقم (روپے)')} type="number" inputMode="numeric"
        required min="1" max="1000000" step="1" placeholder="1200" disabled={sending} value={amount}
        onChange={event => setAmount(event.target.value)} />
      <Field label={copy('Note (optional)', 'نوٹ (اختیاری)')} multiline rows={3} maxLength={500}
        placeholder={copy('What does this price include?', 'اس قیمت میں کیا شامل ہے؟')}
        disabled={sending} value={note} onChange={event => setNote(event.target.value)} />
      {error && <p role="alert">{error}</p>}
      <div className="msg-dialog-actions">
        <button type="button" className="gw-button gw-secondary" onClick={onClose} disabled={sending}>{copy('Cancel', 'منسوخ کریں')}</button>
        <button type="submit" className="gw-button gw-primary" disabled={!valid || sending || disabled}>
          <Icon name="send" size={17} />
          {copy('Send suggestion', 'تجویز بھیجیں')}
        </button>
      </div>
    </form>
  </Modal>
}

export function ScheduleDialog({ onClose, onSubmit, disabled = false }) {
  const copy = useCopy()
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [note, setNote] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const now = new Date()
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
  const visit = date && time ? new Date(`${date}T${time}`) : null
  const valid = visit && Number.isFinite(visit.getTime()) && visit > now
  const when = valid ? new Intl.DateTimeFormat(copy('en-PK', 'ur-PK'), {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
    hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
  }).format(visit) : ''
  return (
    <Modal
      title={copy('Suggest a visit time', 'وزٹ کا وقت تجویز کریں')}
      onClose={() => { if (!sending) onClose() }}
    >
      <form
        className="msg-dialog-body"
        onSubmit={async (event) => {
          event.preventDefault()
          if (sending || disabled || !valid || visit.getTime() <= Date.now()) return
          setSending(true)
          setError('')
          try {
            const message = note.trim()
            await onSubmit({ type: 'schedule', when, note: message,
              text: `Suggested visit: ${when}${message ? '\n' + message : ''}` })
          } catch {
            setError(copy('Could not send the suggestion. Try again.', 'تجویز نہیں بھیجی جا سکی۔ دوبارہ کوشش کریں۔'))
          } finally { setSending(false) }
        }}
      >
        <p className="msg-muted">
          {copy(
            'Pick a time for the visit. The other person can reply in chat.',
            'وزٹ کا وقت چنیں۔ دوسرا شخص چیٹ میں جواب دے سکتا ہے۔'
          )}
        </p>
        <div className="msg-form-grid">
          <Field
            label={copy('Date', 'تاریخ')}
            type="date"
            required
            disabled={sending}
            min={today}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <Field
            label={copy('Time', 'وقت')}
            type="time"
            required
            disabled={sending}
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </div>
        <label className="msg-field">
          <span>{copy('Visit note (optional)', 'وزٹ کا پیغام (اختیاری)')}</span>
          <textarea
            rows="3"
            maxLength="500"
            disabled={sending}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </label>
        {when && <p className="msg-visit-preview" role="status"><Icon name="calendar" size={18} />{when}</p>}
        {visit && !valid && <p role="status">{copy('Choose a future date and time.', 'آنے والی تاریخ اور وقت چنیں۔')}</p>}
        {error && <p role="alert">{error}</p>}
        <div className="gw-api-actions">
          <button type="button" className="gw-button gw-secondary" disabled={sending} onClick={onClose}>{copy('Cancel', 'منسوخ کریں')}</button>
          <button className="gw-button gw-primary" type="submit" disabled={disabled || sending || !valid}>
            {sending ? copy('Sending…', 'بھیجا جا رہا ہے…') : copy('Share visit time', 'وزٹ کا وقت بھیجیں')}
            <Icon name="send" size={17} />
          </button>
        </div>
      </form>
    </Modal>
  )
}

export function LocationDialog({ onClose, onSubmit, disabled = false }) {
  const copy = useCopy()
  const [address, setAddress] = useState('')
  const [point, setPoint] = useState(null)
  const [locating, setLocating] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [sending, setSending] = useState(false)
  const locate = async () => {
    if (!navigator.geolocation) {
      setFeedback(copy('Location is unavailable. Enter an address below.', 'مقام دستیاب نہیں۔ نیچے پتہ لکھیں۔'))
      return
    }
    setLocating(true); setFeedback('')
    try {
      const { coords } = await locateDevice()
      setPoint({ lat: Number(coords.latitude.toFixed(6)), lng: Number(coords.longitude.toFixed(6)) })
    } catch (error) {
      setFeedback(error.code === 1
        ? copy('Location permission is off. You can still send an address.', 'مقام کی اجازت بند ہے۔ آپ پتہ لکھ کر بھیج سکتے ہیں۔')
        : copy('Could not find your location. Try again or type an address.', 'مقام نہیں ملا۔ دوبارہ کوشش کریں یا پتہ لکھیں۔'))
    } finally { setLocating(false) }
  }
  return (
    <Modal title={copy('Share a location', 'مقام بھیجیں')} onClose={() => { if (!sending) onClose() }}>
      <form
        className="msg-dialog-body"
        onSubmit={async (event) => {
          event.preventDefault()
          if ((!address.trim() && !point) || disabled || sending || locating) return
          setSending(true); setFeedback('')
          try { await onSubmit({ type: 'location', text: address.trim() || `${point.lat}, ${point.lng}`, ...(point && { point }) }) }
          catch { setFeedback(copy('Could not send this location. Try again.', 'مقام بھیجا نہیں جا سکا۔ دوبارہ کوشش کریں۔')) }
          finally { setSending(false) }
        }}
      >
        <button type="button" className="msg-locate-button" onClick={locate} disabled={locating || sending}>
          <Icon name="pin" size={22} /><span>{locating ? copy('Finding your location…', 'مقام تلاش ہو رہا ہے…') : copy('Use current location', 'موجودہ مقام استعمال کریں')}</span>
        </button>
        {point && <div className="msg-pin-selected"><span>{point.lat}, {point.lng}</span><button type="button" disabled={sending} onClick={() => setPoint(null)}>{copy('Remove pin', 'پن ہٹائیں')}</button></div>}
        {feedback && <p role="status">{feedback}</p>}
        <Field
          label={copy('Area or address', 'علاقہ یا پتہ')}
          required={!point}
          maxLength="300"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder={copy(
            'e.g. DHA Phase 5, Lahore',
            'مثلاً ڈی ایچ اے فیز ۵، لاہور'
          )}
        />
        <p className="msg-muted">
          {copy(
            'Share only the details needed for the visit.',
            'صرف وزٹ کے لیے ضروری تفصیلات بھیجیں۔'
          )}
        </p>
        <button className="gw-button gw-primary" disabled={disabled || locating || sending || (!point && !address.trim())}>
          {copy('Share location', 'مقام بھیجیں')}
          <Icon name="send" size={17} />
        </button>
      </form>
    </Modal>
  )
}
