import { useEffect, useRef, useState } from 'react'
import { EmptyState, Modal, PageHeading, useCopy, useUi } from './Ui.jsx'
import Icon from './ChatIcon.jsx'
import ChatCall, { ChatAvatar } from './ChatCall.jsx'
import {
  LocationDialog,
  NewConversation,
  OfferDialog,
  ScheduleDialog,
} from './ChatDialogs.jsx'
import { ConversationDetails, CallHistory } from './ChatDetails.jsx'
import ChatComposer from './ChatComposer.jsx'
import Message, { messagePreview, statusText } from './ChatMessages.jsx'
import { chatId, chatMoney, chatText, chatTime } from './chatModel.js'
import './chat.css'

export default function ChatScreen({
  user,
  profile,
  workspace,
  setWorkspace,
  createUrl,
  releaseUrl,
}) {
  const copy = useCopy()
  const { notify } = useUi()
  const worker = user.role_key === 'WORKER'
  const [activeId, setActiveId] = useState(workspace.conversations[0]?.id)
  const [threadOpen, setThreadOpen] = useState(false)
  const [section, setSection] = useState('chats')
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [details, setDetails] = useState(
    () => window.matchMedia('(min-width: 1321px)').matches
  )
  const [modal, setModal] = useState(null)
  const [call, setCall] = useState(null)
  const [menu, setMenu] = useState(false)
  const [reply, setReply] = useState(null)
  const [pending, setPending] = useState(null)
  const [threadSearch, setThreadSearch] = useState(null)
  const composer = useRef(null)
  const timeline = useRef(null)
  const pendingRef = useRef(null)
  const active = workspace.conversations.find((item) => item.id === activeId)
  const person = workspace.contacts.find((item) => item.id === activeId)
  const unreadCount = workspace.conversations
    .filter((item) => !item.archived)
    .reduce((sum, item) => sum + item.unread, 0)
  const updateConversation = (id, update) =>
    setWorkspace((current) => ({
      ...current,
      conversations: current.conversations.map((item) =>
        item.id === id ? { ...item, ...update(item) } : item
      ),
    }))
  const clearPending = () => {
    if (pendingRef.current) releaseUrl(pendingRef.current.src)
    pendingRef.current = null
    setPending(null)
  }
  useEffect(
    () => () => {
      if (pendingRef.current) releaseUrl(pendingRef.current.src)
    },
    []
  )
  useEffect(() => {
    const element = timeline.current
    if (element && threadSearch === null)
      element.scrollTop = element.scrollHeight
  }, [activeId, active?.messages.length, threadOpen, threadSearch])
  const openConversation = (id) => {
    clearPending()
    if (!workspace.conversations.some((item) => item.id === id)) {
      setWorkspace((current) => ({
        ...current,
        conversations: [
          ...current.conversations,
          {
            id,
            messages: [],
            unread: 0,
            draft: '',
            archived: false,
            pinned: false,
            muted: false,
            status: 'discussion',
            price: null,
            time: chatTime(),
            updatedAt: Date.now(),
          },
        ],
      }))
    } else updateConversation(id, () => ({ unread: 0 }))
    setActiveId(id)
    setThreadOpen(true)
    setSection('chats')
    setDetails(window.matchMedia('(min-width: 1321px)').matches)
    setModal(null)
    setReply(null)
    setMenu(false)
    setThreadSearch(null)
  }
  const appendMessage = (payload) => {
    updateConversation(activeId, (conversation) => ({
      messages: [
        ...conversation.messages.map((message) =>
          payload.type === 'offer' &&
          message.type === 'offer' &&
          message.offerStatus === 'pending'
            ? { ...message, offerStatus: 'superseded' }
            : message
        ),
        { id: chatId(), from: 'me', time: chatTime(), ...payload },
      ],
      unread: 0,
      time: chatTime(),
      updatedAt: Date.now(),
      archived: false,
    }))
    setModal(null)
  }
  const sendMessage = (event) => {
    event?.preventDefault()
    const text = active?.draft.trim()
    if (!text && !pending) return
    appendMessage(
      pending
        ? {
            ...pending,
            caption: text,
            reply: reply ? messagePreview(reply, copy) : null,
          }
        : { text, reply: reply ? messagePreview(reply, copy) : null }
    )
    // Sent URLs now belong to the workspace, rather than the pending attachment.
    pendingRef.current = null
    setPending(null)
    updateConversation(activeId, () => ({ draft: '' }))
    setReply(null)
    composer.current?.focus()
  }
  const selectFile = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (file.size > 10 * 1024 * 1024) {
      notify(
        copy(
          'Choose a file smaller than 10 MB.',
          'دس ایم بی سے چھوٹی فائل منتخب کریں۔'
        ),
        'error'
      )
      return
    }
    if (
      !/^(image\/(jpeg|png|webp|gif)|application\/pdf|text\/plain)$/.test(
        file.type
      )
    ) {
      notify(
        copy(
          'Choose a JPG, PNG, WebP, GIF, PDF or text file.',
          'جے پی جی، پی این جی، ویب پی، جی آئی ایف، پی ڈی ایف یا ٹیکسٹ فائل منتخب کریں۔'
        ),
        'error'
      )
      return
    }
    clearPending()
    const next = {
      type: file.type.startsWith('image/') ? 'image' : 'file',
      src: createUrl(file),
      name: file.name,
      size: file.size,
    }
    pendingRef.current = next
    setPending(next)
    composer.current?.focus()
  }
  const respondToOffer = (offer, response) => {
    if (offer.from === 'me' || offer.offerStatus !== 'pending') return
    updateConversation(activeId, (conversation) => ({
      messages: [
        ...conversation.messages.map((message) =>
          message.id === offer.id
            ? { ...message, offerStatus: response }
            : message
        ),
        {
          id: chatId(),
          type: 'system',
          text:
            response === 'accepted'
              ? [
                  `Fare agreed at ${chatMoney(offer.amount)}. Confirm your visit details together.`,
                  `${chatMoney(offer.amount)} پر اتفاق ہو گیا۔ وزٹ کی تفصیلات طے کریں۔`,
                ]
              : [
                  'Offer declined. You can continue discussing the fare.',
                  'پیشکش مسترد کر دی گئی۔ آپ قیمت پر مزید بات کر سکتے ہیں۔',
                ],
          time: chatTime(),
        },
      ],
      price: response === 'accepted' ? offer.amount : conversation.price,
    }))
  }
  const startCall = (peerId, type, incoming = false) => {
    setCall({ peerId, type, incoming })
    setMenu(false)
  }
  const recordCall = (result) => {
    const entry = {
      id: chatId(),
      peerId: call.peerId,
      time: chatTime(),
      ...result,
    }
    setWorkspace((current) => ({
      ...current,
      calls: [entry, ...current.calls],
      conversations: current.conversations.map((conversation) =>
        conversation.id === call.peerId
          ? {
              ...conversation,
              time: entry.time,
              updatedAt: Date.now(),
              messages: [
                ...conversation.messages,
                {
                  id: entry.id,
                  type: 'call',
                  callType: result.type,
                  from: result.direction === 'outgoing' ? 'me' : 'them',
                  duration: result.duration,
                  outcome: result.outcome,
                  time: entry.time,
                },
              ],
            }
          : conversation
      ),
    }))
  }
  const conversations = workspace.conversations
    .filter((conversation) => {
      const peer = workspace.contacts.find(
        (item) => item.id === conversation.id
      )
      return (
        (filter === 'archived'
          ? conversation.archived
          : !conversation.archived) &&
        (filter !== 'unread' || conversation.unread > 0) &&
        `${peer.name} ${chatText(peer.service, copy)} ${chatText(peer.job, copy)} ${messagePreview(conversation.messages.at(-1), copy)}`
          .toLowerCase()
          .includes(query.trim().toLowerCase())
      )
    })
    .sort(
      (a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt
    )
  const changeFlag = (flag) => {
    updateConversation(activeId, (conversation) => ({
      [flag]: !conversation[flag],
    }))
    setMenu(false)
    if (flag === 'archived') {
      setThreadOpen(false)
      setDetails(false)
    }
  }
  const showOffer = (offer = null) => setModal({ type: 'offer', offer })
  const matchesMessage = (message) =>
    threadSearch === null ||
    `${messagePreview(message, copy)} ${chatText(message.note, copy) || ''}`
      .toLowerCase()
      .includes(threadSearch.toLowerCase())
  return (
    <div
      className={`msg-page ${threadOpen ? 'has-thread' : ''} ${section === 'calls' ? 'has-calls' : ''}`}
    >
      <PageHeading
        eyebrow={copy(
          'A LITTLE CLOSER. A LOT EASIER.',
          'رابطہ آسان، کام آسان۔'
        )}
        title={copy(
          'Good work starts with a conversation.',
          'اچھے کام کی ابتدا گفتگو سے۔'
        )}
        description={copy(
          worker
            ? 'Chat with customers, agree on the details and keep every job moving.'
            : 'Connect with your service provider. Sort the details. Make yourself at home.',
          worker
            ? 'کسٹمرز سے بات کریں، تفصیلات طے کریں اور کام آگے بڑھائیں۔'
            : 'اپنے سروس فراہم کرنے والے سے بات کریں اور تفصیلات طے کریں۔'
        )}
      >
        <span className="msg-workspace-label">
          <Icon name={worker ? 'tool' : 'home'} size={17} />
          {copy(
            worker ? 'Service provider workspace' : 'Customer workspace',
            worker ? 'سروس فراہم کرنے والے کی جگہ' : 'کسٹمر کی جگہ'
          )}
        </span>
      </PageHeading>
      <div className="msg-preview-note">
        <span>
          <i />
          {copy('Interactive preview', 'انٹرایکٹو پیش نظارہ')}
        </span>
        <p>
          {copy(
            'Sample conversations. Messages, offers and calls stay in this preview.',
            'نمونہ گفتگو۔ پیغامات، پیشکشیں اور کالز اس پیش نظارے تک محدود ہیں۔'
          )}
        </p>
      </div>
      <div className={`msg-workbench ${details ? 'has-details' : ''}`}>
        <aside
          className="msg-inbox"
          aria-label={copy('Conversations', 'گفتگو کی فہرست')}
        >
          <div className="msg-inbox-heading">
            <h2>
              {copy('Messages', 'پیغامات')}
              <span>{unreadCount}</span>
            </h2>
            <button
              className="msg-square"
              aria-label={copy('New conversation', 'نئی گفتگو')}
              title={copy('New conversation', 'نئی گفتگو')}
              onClick={() => setModal({ type: 'new' })}
            >
              <Icon name="plus" />
            </button>
          </div>
          <div
            className="msg-main-tabs"
            aria-label={copy('Communication', 'رابطہ')}
          >
            <button
              aria-pressed={section === 'chats'}
              onClick={() => {
                setSection('chats')
                setThreadOpen(false)
              }}
            >
              <Icon name="chat" size={17} />
              {copy('Chats', 'چیٹس')}
            </button>
            <button
              aria-pressed={section === 'calls'}
              onClick={() => {
                setSection('calls')
                setThreadOpen(false)
              }}
            >
              <Icon name="phone" size={16} />
              {copy('Calls', 'کالز')}
              <i />
            </button>
          </div>
          <label className="msg-search">
            <Icon name="search" size={17} />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label={copy('Search conversations', 'گفتگو تلاش کریں')}
              placeholder={copy(
                'Search a name or service...',
                'نام یا سروس تلاش کریں...'
              )}
            />
          </label>
          {section === 'chats' ? (
            <>
              <div
                className="msg-filters"
                aria-label={copy('Filter conversations', 'گفتگو فلٹر کریں')}
              >
                {[
                  ['all', copy('All', 'سب')],
                  ['unread', copy('Unread', 'بغیر پڑھے')],
                  ['archived', copy('Archived', 'محفوظ')],
                ].map(([key, text]) => (
                  <button
                    key={key}
                    aria-pressed={filter === key}
                    onClick={() => setFilter(key)}
                  >
                    {text}
                    {key === 'unread' && unreadCount > 0 && (
                      <span>{unreadCount}</span>
                    )}
                  </button>
                ))}
              </div>
              <div className="msg-conversation-list">
                <div className="msg-list-label">
                  {copy(
                    filter === 'archived'
                      ? 'ARCHIVED CONVERSATIONS'
                      : 'YOUR CONVERSATIONS',
                    filter === 'archived' ? 'محفوظ گفتگو' : 'آپ کی گفتگو'
                  )}
                  <span>
                    {conversations.length.toString().padStart(2, '0')}
                  </span>
                </div>
                {conversations.map((conversation) => {
                  const peer = workspace.contacts.find(
                    (item) => item.id === conversation.id
                  )
                  return (
                    <button
                      className={`msg-conversation ${conversation.id === activeId ? 'is-active' : ''}`}
                      key={conversation.id}
                      aria-current={
                        conversation.id === activeId ? 'true' : undefined
                      }
                      onClick={() => openConversation(conversation.id)}
                    >
                      <ChatAvatar person={peer} />
                      <span className="msg-conversation-copy">
                        <span className="msg-conversation-top">
                          <strong>{peer.name}</strong>
                          <small>{conversation.time}</small>
                        </span>
                        <span className="msg-conversation-service">
                          {chatText(peer.service, copy)}
                          {conversation.pinned && (
                            <Icon name="pinChat" size={11} />
                          )}
                          {conversation.muted && (
                            <Icon name="speakerOff" size={11} />
                          )}
                        </span>
                        <span className="msg-conversation-preview">
                          <span>
                            {conversation.draft ? (
                              <>
                                <b>{copy('Draft: ', 'مسودہ: ')}</b>
                                {conversation.draft}
                              </>
                            ) : (
                              messagePreview(conversation.messages.at(-1), copy)
                            )}
                          </span>
                          {conversation.unread > 0 && (
                            <b className="msg-unread">{conversation.unread}</b>
                          )}
                        </span>
                        <span
                          className={`msg-job-tag is-${conversation.status}`}
                        >
                          <i />
                          {chatText(peer.job, copy)}
                        </span>
                      </span>
                    </button>
                  )
                })}
                {!conversations.length && (
                  <EmptyState
                    icon={filter === 'unread' && !query ? 'check' : 'search'}
                    title={copy(
                      filter === 'unread' && !query
                        ? 'All caught up'
                        : 'No conversations found',
                      filter === 'unread' && !query
                        ? 'تمام پیغامات پڑھ لیے'
                        : 'کوئی گفتگو نہیں ملی'
                    )}
                    description={copy(
                      'Try another filter or start a new conversation.',
                      'دوسرا فلٹر آزمائیں یا نئی گفتگو شروع کریں۔'
                    )}
                    action={copy('Show all chats', 'تمام چیٹس دیکھیں')}
                    onAction={() => {
                      setFilter('all')
                      setQuery('')
                    }}
                  />
                )}
              </div>
            </>
          ) : (
            <div className="msg-inbox-call-note">
              <span className="msg-service-icon">
                <Icon name="phone" size={24} />
              </span>
              <h3>
                {copy('A familiar voice helps.', 'بات کرنے سے آسانی ہوتی ہے۔')}
              </h3>
              <p>
                {copy(
                  'A quick call can make the next step clearer. Find all your recent calls here.',
                  'مختصر کال سے اگلا قدم واضح ہو سکتا ہے۔ حالیہ کالز یہاں دیکھیں۔'
                )}
              </p>
              <button
                className="gw-button gw-secondary"
                onClick={() => setModal({ type: 'new' })}
              >
                {copy('Choose a contact', 'رابطہ منتخب کریں')}
                <Icon name="arrow" size={15} />
              </button>
            </div>
          )}
          <div className="msg-inbox-footer">
            <span className="msg-mini-brand">
              <Icon name="home" size={17} />
            </span>
            <span>
              <strong>
                {copy(
                  'A little help, one message away.',
                  'مدد صرف ایک پیغام کی دوری پر۔'
                )}
              </strong>
              <small>
                {copy(
                  'Keep your service conversations together.',
                  'سروس کی تمام گفتگو ایک جگہ۔'
                )}
              </small>
            </span>
          </div>
        </aside>
        {section === 'calls' ? (
          <CallHistory
            calls={workspace.calls}
            contacts={workspace.contacts}
            query={query}
            onCall={startCall}
            onOpen={openConversation}
          />
        ) : active && person ? (
          <>
            <section
              className="msg-thread"
              aria-label={`${copy('Conversation with', 'گفتگو')} ${person.name}`}
            >
              <header className="msg-thread-header">
                <button
                  className="msg-square msg-mobile-back"
                  aria-label={copy('Back to chats', 'چیٹس پر واپس جائیں')}
                  onClick={() => {
                    setThreadOpen(false)
                    setDetails(false)
                    clearPending()
                  }}
                >
                  <Icon name="back" />
                </button>
                <button
                  className="msg-peer-button"
                  onClick={() => setDetails(!details)}
                  aria-label={copy(
                    'View conversation details',
                    'گفتگو کی تفصیلات دیکھیں'
                  )}
                >
                  <ChatAvatar person={person} />
                  <span>
                    <strong>
                      {person.name}
                      {person.verified && <Icon name="shield" size={15} />}
                    </strong>
                    <small className={person.online ? 'is-online' : ''}>
                      {person.online
                        ? copy('Online now', 'ابھی آن لائن')
                        : copy('Currently offline', 'ابھی آف لائن')}
                      <i />
                      {chatText(person.service, copy)}
                    </small>
                  </span>
                </button>
                <div className="msg-thread-tools">
                  <button
                    className="msg-square"
                    title={copy('Audio call', 'آڈیو کال')}
                    aria-label={copy('Audio call', 'آڈیو کال')}
                    onClick={() => startCall(person.id, 'audio')}
                  >
                    <Icon name="phone" size={19} />
                  </button>
                  <button
                    className="msg-square"
                    title={copy('Video call', 'ویڈیو کال')}
                    aria-label={copy('Video call', 'ویڈیو کال')}
                    onClick={() => startCall(person.id, 'video')}
                  >
                    <Icon name="video" />
                  </button>
                  <span className="msg-tool-divider" />
                  <button
                    className={`msg-square msg-details-toggle ${details ? 'is-selected' : ''}`}
                    title={copy('Conversation details', 'گفتگو کی تفصیلات')}
                    aria-label={copy(
                      'Conversation details',
                      'گفتگو کی تفصیلات'
                    )}
                    aria-expanded={details}
                    onClick={() => setDetails(!details)}
                  >
                    <Icon name="info" />
                  </button>
                  <div
                    className="msg-menu-anchor"
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') setMenu(false)
                    }}
                  >
                    <button
                      className="msg-square"
                      aria-label={copy(
                        'More conversation options',
                        'گفتگو کے مزید اختیارات'
                      )}
                      aria-expanded={menu}
                      onClick={() => setMenu(!menu)}
                    >
                      <Icon name="more" />
                    </button>
                    {menu && (
                      <>
                        <button
                          className="msg-popover-dismiss"
                          aria-label={copy(
                            'Close options',
                            'اختیارات بند کریں'
                          )}
                          onClick={() => setMenu(false)}
                        />
                        <div className="msg-popover msg-thread-menu">
                          <button
                            onClick={() => {
                              setThreadSearch('')
                              setMenu(false)
                            }}
                          >
                            <Icon name="search" />
                            {copy(
                              'Search in conversation',
                              'گفتگو میں تلاش کریں'
                            )}
                          </button>
                          <button onClick={() => changeFlag('pinned')}>
                            <Icon name="pinChat" />
                            {active.pinned
                              ? copy('Unpin conversation', 'گفتگو کا پن ہٹائیں')
                              : copy('Pin conversation', 'گفتگو پن کریں')}
                          </button>
                          <button onClick={() => changeFlag('muted')}>
                            <Icon name="speakerOff" />
                            {active.muted
                              ? copy(
                                  'Unmute conversation',
                                  'گفتگو کی آواز کھولیں'
                                )
                              : copy('Mute conversation', 'گفتگو خاموش کریں')}
                          </button>
                          <button onClick={() => changeFlag('archived')}>
                            <Icon name="archive" />
                            {active.archived
                              ? copy(
                                  'Unarchive conversation',
                                  'گفتگو واپس لائیں'
                                )
                              : copy(
                                  'Archive conversation',
                                  'گفتگو محفوظ کریں'
                                )}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </header>
              <button
                className="msg-service-strip"
                onClick={() => setDetails(true)}
              >
                <span className="msg-service-icon">
                  <Icon name={person.category} size={19} />
                </span>
                <span>
                  <small>{copy('SERVICE CONVERSATION', 'سروس کی گفتگو')}</small>
                  <strong>{chatText(person.job, copy)}</strong>
                </span>
                <span className={`msg-status is-${active.status}`}>
                  {statusText(active.status, copy)}
                </span>
                <Icon name="chevron" size={16} />
              </button>
              {threadSearch !== null && (
                <div className="msg-thread-search">
                  <label className="msg-search">
                    <Icon name="search" size={16} />
                    <input
                      autoFocus
                      aria-label={copy(
                        'Search in conversation',
                        'گفتگو میں تلاش کریں'
                      )}
                      value={threadSearch}
                      onChange={(e) => setThreadSearch(e.target.value)}
                      placeholder={copy(
                        'Find a message...',
                        'پیغام تلاش کریں...'
                      )}
                    />
                  </label>
                  <button
                    className="msg-square"
                    aria-label={copy('Close search', 'تلاش بند کریں')}
                    onClick={() => setThreadSearch(null)}
                  >
                    <Icon name="close" size={17} />
                  </button>
                </div>
              )}
              <div
                className="msg-timeline"
                ref={timeline}
                role="log"
                aria-label={copy('Message history', 'پیغامات کی ہسٹری')}
                aria-live="polite"
                aria-relevant="additions"
              >
                <div className="msg-day">
                  <span>{copy('Today', 'آج')}</span>
                </div>
                <p className="msg-thread-intro">
                  <Icon name="chat" size={13} />
                  {copy(
                    'A good conversation makes a great start.',
                    'اچھی گفتگو، بہتر آغاز۔'
                  )}
                </p>
                {active.messages.filter(matchesMessage).map((message) => (
                  <Message
                    key={message.id}
                    message={message}
                    person={person}
                    onReply={() => {
                      setReply(message)
                      composer.current?.focus()
                    }}
                    onImage={() => setModal({ type: 'image', message })}
                    onOffer={respondToOffer}
                    onCounter={showOffer}
                    onCall={(type) => startCall(person.id, type)}
                  />
                ))}
                {!active.messages.length && (
                  <EmptyState
                    icon="chat"
                    title={copy(
                      'Say hello. Get things started.',
                      'سلام کریں، گفتگو شروع کریں۔'
                    )}
                    description={copy(
                      'Ask about the service, share a photo or discuss a fair price.',
                      'سروس کا پوچھیں، تصویر بھیجیں یا مناسب قیمت پر بات کریں۔'
                    )}
                  />
                )}
                {threadSearch && !active.messages.some(matchesMessage) && (
                  <EmptyState
                    title={copy('No matching messages', 'کوئی پیغام نہیں ملا')}
                    description={copy(
                      'Try a different word.',
                      'دوسرا لفظ تلاش کریں۔'
                    )}
                  />
                )}
              </div>
              <ChatComposer
                key={activeId}
                active={active}
                person={person}
                worker={worker}
                composer={composer}
                onDraft={(draft) =>
                  updateConversation(activeId, () => ({ draft }))
                }
                onSend={sendMessage}
                onFile={selectFile}
                pending={pending}
                clearPending={clearPending}
                reply={reply}
                onCancelReply={() => setReply(null)}
                onOffer={() => showOffer()}
                onSchedule={() => setModal({ type: 'schedule' })}
                onLocation={() => setModal({ type: 'location' })}
              />
            </section>
            <ConversationDetails
              person={person}
              active={active}
              worker={worker}
              calls={workspace.calls.filter((item) => item.peerId === activeId)}
              onClose={() => setDetails(false)}
              onCall={(type) => startCall(person.id, type)}
              onOffer={() => showOffer()}
              onImage={(message) => setModal({ type: 'image', message })}
              onHistory={() => {
                setSection('calls')
                setThreadOpen(false)
              }}
            />
          </>
        ) : (
          <EmptyState
            icon="chat"
            title={copy(
              'Your conversations live here.',
              'آپ کی گفتگو یہاں ہے۔'
            )}
            description={copy(
              'Choose a contact to get started.',
              'شروع کرنے کے لیے رابطہ منتخب کریں۔'
            )}
            action={copy('New conversation', 'نئی گفتگو')}
            onAction={() => setModal({ type: 'new' })}
          />
        )}
      </div>
      {modal?.type === 'new' && (
        <NewConversation
          contacts={workspace.contacts}
          worker={worker}
          onSelect={openConversation}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === 'offer' && (
        <OfferDialog
          worker={worker}
          offer={modal.offer}
          onClose={() => setModal(null)}
          onSubmit={appendMessage}
        />
      )}
      {modal?.type === 'schedule' && (
        <ScheduleDialog
          onClose={() => setModal(null)}
          onSubmit={appendMessage}
        />
      )}
      {modal?.type === 'location' && (
        <LocationDialog
          onClose={() => setModal(null)}
          onSubmit={appendMessage}
        />
      )}
      {modal?.type === 'image' && (
        <Modal
          title={modal.message.name || copy('Shared photo', 'شیئر کردہ تصویر')}
          onClose={() => setModal(null)}
          wide
        >
          <div className="msg-image-viewer">
            <img
              src={modal.message.src}
              alt={chatText(modal.message.caption, copy) || modal.message.name}
            />
            <a
              href={modal.message.src}
              download={modal.message.name}
              className="gw-button gw-secondary"
            >
              <Icon name="download" size={17} />
              {copy('Download image', 'تصویر ڈاؤن لوڈ کریں')}
            </a>
          </div>
        </Modal>
      )}
      {call && (
        <ChatCall
          key={`${call.peerId}-${call.type}-${call.incoming}`}
          person={workspace.contacts.find((item) => item.id === call.peerId)}
          userName={profile?.first_name || user.first_name}
          {...call}
          onClose={() => setCall(null)}
          onComplete={recordCall}
        />
      )}
    </div>
  )
}
