import { useRef, useState } from 'react'
import { useCopy } from './Ui.jsx'
import Icon from './ChatIcon.jsx'
import { messagePreview } from './ChatMessages.jsx'

export default function ChatComposer({
  active,
  person,
  worker,
  composer,
  onDraft,
  onSend,
  onFile,
  pending,
  clearPending,
  reply,
  onCancelReply,
  onOffer,
  onSchedule,
  onLocation,
  live = false,
  disabled = false,
  sendDisabled = false,
  filesDisabled = false,
}) {
  const copy = useCopy()
  const fileInput = useRef(null)
  const [attachments, setAttachments] = useState(false)
  const [emoji, setEmoji] = useState(false)
  const attach = (accept) => {
    fileInput.current.accept = accept
    fileInput.current.click()
    setAttachments(false)
  }
  return (
    <div
      className="msg-compose-area"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          setAttachments(false)
          setEmoji(false)
        }
      }}
    >
      <div className="msg-quick-actions">
        <button onClick={onOffer} disabled={disabled || sendDisabled}>
          <Icon name="tag" size={14} />
          {copy(
            worker ? 'Send a quote' : 'Discuss fare',
            worker ? 'قیمت بھیجیں' : 'قیمت پر بات کریں'
          )}
        </button>
        <button onClick={onSchedule} disabled={disabled || sendDisabled}>
          <Icon name="calendar" size={14} />
          {copy('Suggest a time', 'وقت تجویز کریں')}
        </button>
        <button onClick={onLocation} disabled={disabled || sendDisabled}>
          <Icon name="pin" size={14} />
          {copy('Share location', 'مقام بھیجیں')}
        </button>
      </div>
      {reply && (
        <div className="msg-reply-draft">
          <Icon name="reply" size={17} />
          <span>
            <strong>
              {copy('Replying to', 'جواب')}{' '}
              {reply.from === 'me'
                ? copy('yourself', 'اپنے پیغام کا')
                : person.name}
            </strong>
            <small>{messagePreview(reply, copy)}</small>
          </span>
          <button
            className="msg-square"
            aria-label={copy('Cancel reply', 'جواب منسوخ کریں')}
            onClick={onCancelReply}
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      )}
      {pending && (
        <div className="msg-pending-file">
          {pending.type === 'image' ? (
            <img src={pending.src} alt="" />
          ) : (
            <Icon name="file" size={24} />
          )}
          <span>
            <strong>{pending.name}</strong>
            <small>
              {copy('Ready to send', 'بھیجنے کے لیے تیار')} ·{' '}
              {Math.max(1, Math.round(pending.size / 1024))} KB
            </small>
          </span>
          <button
            className="msg-square"
            aria-label={copy('Remove attachment', 'منسلک فائل ہٹائیں')}
            onClick={clearPending}
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      )}
      <form
        className="msg-composer"
        onSubmit={(e) => {
          onSend(e)
          setEmoji(false)
        }}
      >
        <div className="msg-menu-anchor">
          <button
            type="button"
            className="msg-square"
            aria-label={copy('Add attachment', 'فائل منسلک کریں')}
            disabled={disabled || filesDisabled}
            aria-expanded={attachments}
            onClick={() => {
              setAttachments(!attachments)
              setEmoji(false)
            }}
          >
            <Icon name="plus" size={23} />
          </button>
          {attachments && (
            <>
              <button
                type="button"
                className="msg-popover-dismiss"
                aria-label={copy('Close attachments', 'منسلکات بند کریں')}
                onClick={() => setAttachments(false)}
              />
              <div className="msg-popover msg-attach-menu">
                <button
                  type="button"
                  onClick={() =>
                    attach('image/jpeg,image/png,image/webp,image/gif')
                  }
                >
                  <Icon name="image" />
                  {copy('Photo', 'تصویر')}
                </button>
                <button
                  type="button"
                  onClick={() => attach('application/pdf,text/plain')}
                >
                  <Icon name="file" />
                  {copy('Document', 'دستاویز')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onLocation()
                    setAttachments(false)
                  }}
                >
                  <Icon name="pin" />
                  {copy('Location', 'مقام')}
                </button>
              </div>
            </>
          )}
        </div>
        <textarea
          ref={composer}
          disabled={disabled}
          rows="1"
          maxLength="4000"
          value={active.draft}
          aria-label={copy('Message', 'پیغام')}
          placeholder={copy('Write a message...', 'پیغام لکھیں...')}
          onChange={(event) => onDraft(event.target.value)}
          onKeyDown={(event) => {
            if (
              event.key === 'Enter' &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault()
              if (!sendDisabled) onSend()
              setEmoji(false)
            }
          }}
        />
        <div className="msg-menu-anchor">
          <button
            type="button"
            className="msg-square"
            aria-label={copy('Choose emoji', 'ایموجی منتخب کریں')}
            disabled={disabled}
            aria-expanded={emoji}
            onClick={() => {
              setEmoji(!emoji)
              setAttachments(false)
            }}
          >
            <Icon name="smile" />
          </button>
          {emoji && (
            <>
              <button
                type="button"
                className="msg-popover-dismiss"
                aria-label={copy('Close emoji picker', 'ایموجی بند کریں')}
                onClick={() => setEmoji(false)}
              />
              <div className="msg-popover msg-emoji-picker">
                {[
                  ['\u{1F44D}', 'Thumbs up'],
                  ['\u{1F60A}', 'Smile'],
                  ['\u{1F64F}', 'Thank you'],
                  ['\u{2705}', 'Done'],
                  ['\u{1F44B}', 'Hello'],
                  ['\u{1F3E0}', 'Home'],
                  ['\u{1F389}', 'Celebrate'],
                  ['\u{1F91D}', 'Agreed'],
                ].map(([symbol, label]) => (
                  <button
                    key={label}
                    type="button"
                    aria-label={label}
                    onClick={() => {
                      onDraft(`${active.draft}${symbol}`)
                      setEmoji(false)
                      composer.current?.focus()
                    }}
                  >
                    {symbol}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
        <button
          type="submit"
          className="msg-send"
          disabled={disabled || sendDisabled || (!active.draft.trim() && !pending)}
          aria-label={copy('Send message', 'پیغام بھیجیں')}
        >
          <Icon name="send" size={20} />
        </button>
      </form>
      <div className="msg-composer-foot">
        <span>
          {copy(
            'Enter to send · Shift + Enter for a new line',
            'بھیجنے کے لیے انٹر، نئی لائن کے لیے شفٹ اور انٹر'
          )}
        </span>
        <span>{live ? copy('Encrypted conversation', 'محفوظ گفتگو') : copy('Only in this preview', 'صرف اس پیش نظارے میں')}</span>
      </div>
      <input
        type="file"
        ref={fileInput}
        className="gw-sr-only"
        tabIndex={-1}
        aria-label={copy('Attach a file', 'فائل منسلک کریں')}
        onChange={onFile}
      />
    </div>
  )
}
