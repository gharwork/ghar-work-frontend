import ChatLoading from './components/chat/ChatLoading.jsx'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { EmptyState, Modal, PageHeading, useCopy } from './Ui.jsx'
import LiveCallModal from './components/chat/LiveCallModal.jsx'
import LiveTransfers from './components/chat/LiveTransfers.jsx'
import VaultUnlockForm from './components/chat/VaultUnlockForm.jsx'
import ThreadPanel from './components/chat/ThreadPanel.jsx'
import Icon from './ChatIcon.jsx'
import { ChatAvatar } from './ChatCall.jsx'
import ChatComposer from './ChatComposer.jsx'
import { LocationDialog, ScheduleDialog } from './ChatDialogs.jsx'
import Message from './ChatMessages.jsx'
import { chatBootstrap, friendlyChatError, GharworkChat } from './muvlkChat.js'
import './chat.css'
import './live-chat.css'

const routeKey = c => c.kind === 'direct' ? `t${c.threadId}` : String(c.bookingId)
const routedThread = ({ conversations, requestedThread }, key) => conversations.find(c => routeKey(c) === key)
  || (requestedThread && routeKey(requestedThread) === key ? requestedThread : undefined)
  || conversations.find(c => c.bookingIds?.includes(Number(key)))
const empty = { messages: [], transfers: [], status: 'idle', ready: false, connected: false, canSend: false, pending: 0 }

export default function LiveChatScreen({ user, device, bookingId, onNavigate }) {
  const copy = useCopy()
  const [config, setConfig] = useState(null)
  const [inboxError, setInboxError] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [activeId, setActiveId] = useState(null)
  const [query, setQuery] = useState('')
  const { vault } = device
  const [state, setState] = useState(empty)
  const [drafts, setDrafts] = useState({})
  const [recentMessages, setRecentMessages] = useState({})
  const [reply, setReply] = useState(null)
  const [dialog, setDialog] = useState(null)
  const [dialogText, setDialogText] = useState('')
  const [details, setDetails] = useState(() => matchMedia('(min-width: 1321px)').matches)
  const connection = useRef(null), composer = useRef(null), timeline = useRef(null)
  const requestedBooking = useRef(bookingId), reloadVersion = useRef(0)
  const followHistory = useRef(true), olderScroll = useRef(null)
  const [loadingOlder, setLoadingOlder] = useState(false)
  requestedBooking.current = bookingId
  const active = config && (bookingId ? routedThread(config, bookingId) : config.conversations.find(c => c.id === activeId))
  const conversationId = active?.id
  const threadOpen = Boolean(bookingId && active)
  const draft = drafts[conversationId] || ''
  const person = active && { ...active, initials: active.name.split(' ').map(s => s[0]).join(''), color: 'lavender', online: state.connected }
  const media = state.media
  useEffect(() => {
    const wide = matchMedia('(min-width: 1321px)')
    const resize = () => setDetails(wide.matches)
    wide.addEventListener('change', resize)
    return () => wide.removeEventListener('change', resize)
  }, [])
  const run = async fn => { try { return await fn() } catch (e) { setError(friendlyChatError(e)) } }
  const reload = async signal => {
    const version = ++reloadVersion.current
    const route = requestedBooking.current
    let value
    try { value = await chatBootstrap(signal, route) }
    catch (error) {
      if (!signal?.aborted && version === reloadVersion.current) setInboxError(friendlyChatError(error))
      throw error
    }
    if (signal?.aborted || version !== reloadVersion.current) return
    setConfig(value)
    setInboxError('')
    setActiveId(id => requestedBooking.current ? routedThread(value, requestedBooking.current)?.id || null
      : value.conversations.some(c => c.id === id) ? id : value.conversations[0]?.id || null)
  }
  useEffect(() => {
    const abort = new AbortController()
    reload(abort.signal).catch(() => {})
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') reload(abort.signal).catch(() => {})
    }, 12000)
    return () => {
      reloadVersion.current++; clearInterval(timer); abort.abort()
    }
  }, [user.id, bookingId])
  useLayoutEffect(() => {
    if (!config || !bookingId) return
    setActiveId(routedThread(config, bookingId)?.id || null)
  }, [bookingId, config])
  useLayoutEffect(() => { setDrafts({}) }, [vault])
  useLayoutEffect(() => {
    setState(empty); setReply(null); setDialog(null); setDialogText(''); setLoadingOlder(false); setBusy(false)
    if (!vault) return
    if (!active || config.accountId !== vault.scope.accountId || config.appId !== vault.scope.appId) return
    const current = new GharworkChat(config, { ...active }, vault, patch => {
      setState(old => ({ ...old, ...patch, ...(patch.media ? { media: old.media?.id === patch.media.id ? { ...old.media, ...patch.media } : patch.media } : {}) }))
      const latest = patch.messages?.at(-1)?.createdAt
      if (latest) setRecentMessages(old => (old[active.id] || 0) >= latest ? old : { ...old, [active.id]: latest })
    })
    connection.current = current; followHistory.current = true; olderScroll.current = null
    setError('')
    current.initialize().catch(e => { if (!current.closed) current.error(e) })
    return () => { current.close(); if (connection.current === current) connection.current = null }
  }, [vault, conversationId, config?.accountId, config?.appId])
  useEffect(() => { if (active) connection.current?.setConversation(active) }, [active])
  useLayoutEffect(() => {
    const element = timeline.current
    if (!element) return
    if (olderScroll.current) {
      element.scrollTop = olderScroll.current.top + element.scrollHeight - olderScroll.current.height
      olderScroll.current = null
    } else if (followHistory.current) element.scrollTop = element.scrollHeight
  }, [state.messages.length, conversationId, threadOpen])
  useEffect(() => {
    const root = timeline.current, current = connection.current
    if (!root || !current || !state.connected) return
    const visible = new Set()
    const acknowledge = () => {
      if (document.hidden || !document.hasFocus() || current !== connection.current) return
      for (const id of visible) current.read(id)
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const id = entry.target.dataset.incomingId
        if (entry.isIntersecting && entry.intersectionRect.height > 0) visible.add(id)
        else visible.delete(id)
      }
      acknowledge()
    }, { root })
    root.querySelectorAll('[data-incoming-id]').forEach(node => observer.observe(node))
    document.addEventListener('visibilitychange', acknowledge)
    window.addEventListener('focus', acknowledge)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', acknowledge)
      window.removeEventListener('focus', acknowledge)
    }
  }, [state.messages, state.connected, conversationId, threadOpen])
  const loadOlder = async () => {
    if (loadingOlder || !connection.current) return
    const current = connection.current
    const element = timeline.current
    if (element) olderScroll.current = { top: element.scrollTop, height: element.scrollHeight }
    setLoadingOlder(true)
    try { await current.synchronize(true) }
    catch (e) { if (connection.current === current) { olderScroll.current = null; setError(friendlyChatError(e)) } }
    finally { if (connection.current === current) setLoadingOlder(false) }
  }
  const send = async event => {
    event?.preventDefault()
    if (!draft.trim() || busy || !state.ready || !state.canSend || !(state.peerEnrolled || state.connected)) return
    const target = conversationId, text = draft.trim()
    const current = connection.current
    if (!current) return
    setBusy(true)
    try {
      await current.send({ text, reply: reply?.text })
      setDrafts(old => old[target]?.trim() === text ? { ...old, [target]: '' } : old)
      if (connection.current === current) { followHistory.current = true; setReply(null); setError('') }
    } catch (e) { if (connection.current === current) setError(friendlyChatError(e)) }
    finally { if (connection.current === current) setBusy(false) }
  }
  const chooseFile = async event => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.size || file.size > 8 * 1024 * 1024) { setError(copy('Choose a nonempty file up to 8 MB.', 'آٹھ ایم بی تک فائل منتخب کریں۔')); return }
    await run(() => connection.current.attach(file))
  }
  const download = id => run(() => {
    const download = connection.current.client.attachments.createDownload(id)
    const anchor = document.createElement('a'); anchor.href = download.url; anchor.download = download.name; anchor.click()
    setTimeout(() => download.revoke(), 1000)
  })
  const sendDialogMessage = async payload => {
    const current = connection.current
    if (!current || !current.conversation.canSend) throw new Error('chat_unavailable')
    await current.send(payload)
    if (connection.current === current) { followHistory.current = true; setDialog(null) }
  }
  const submitDetail = async e => {
    e.preventDefault()
    const current = connection.current
    if (busy || !dialogText.trim() || !state.canSend || !(state.peerEnrolled || state.connected) || !current) return
    const prefix = 'Fare discussion (booking price unchanged)'
    setBusy(true)
    try {
      await current.send({ text: `${prefix}: ${dialogText.trim()}` })
      if (connection.current === current) { setDialog(null); setDialogText(''); setError('') }
    } catch (e) { if (connection.current === current) setError(friendlyChatError(e)) }
    finally { if (connection.current === current) setBusy(false) }
  }
  const activity = c => Math.max(Date.parse(c.lastActivity) || 0, recentMessages[c.id] || 0)
  const visibleThreads = (config?.conversations || []).filter(c => `${c.name} ${c.service} ${c.job}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => activity(b) - activity(a))
  return <div className={`msg-page msg-live-page ${threadOpen ? 'has-thread' : ''}`}>
    <PageHeading eyebrow={copy('A LITTLE CLOSER. A LOT EASIER.', 'رابطہ آسان، کام آسان۔')}
      title={copy('Messages', 'پیغامات')}
      description={copy('Private conversations with the people you work with.', 'جن کے ساتھ آپ کام کرتے ہیں ان سے محفوظ گفتگو۔')} />
    <div className="msg-preview-note"><span><i />{copy('End-to-end encrypted', 'محفوظ گفتگو')}</span>
      <p>{copy('Text history stays encrypted. Open the same conversation on both devices for calls and files.', 'پیغامات محفوظ رہتے ہیں۔ کال اور فائل کے لیے دونوں صارف گفتگو کھولیں۔')}</p></div>
    {(device.error || error || state.error || inboxError) && <div className="gw-api-error" role="alert">{device.error || error || state.error || inboxError}
      {!device.recovery && <button className="gw-button gw-secondary" onClick={() => run(async () => {
        if (device.error) device.retry()
        setError(''); setState(s => ({ ...s, error: '' }))
        await reload()
        if (connection.current?.client) { await connection.current.reconnect(); await connection.current.synchronize() }
      })}>{copy('Retry', 'دوبارہ کوشش')}</button>}</div>}
    {!config ? (inboxError || device.error ? null : <ChatLoading />) : <>
      {device.recovery && <VaultUnlockForm onUnlock={device.retry} />}
      <div className={`msg-workbench ${details ? 'has-details' : ''}`}>
        <aside className="msg-inbox" aria-label={copy('Conversations', 'گفتگو کی فہرست')}>
          <div className="msg-inbox-heading"><h2>{copy('Messages', 'پیغامات')}<span>{config.conversations.length}</span></h2>
            <div className="msg-thread-tools">
              <button className="msg-square" aria-label="Refresh conversations" onClick={() => reload().catch(() => {})}><Icon name="refresh" /></button></div></div>
          <label className="msg-search"><Icon name="search" size={16} /><input aria-label="Search conversations" placeholder={copy('Search conversations', 'گفتگو تلاش کریں')} value={query} onChange={e => setQuery(e.target.value)} /></label>
          <div className="msg-conversation-list">
            {visibleThreads.map(c => <button key={c.id}
              aria-current={activeId === c.id ? 'true' : undefined}
              className={`msg-conversation ${activeId === c.id ? 'is-active' : ''}`} onClick={() => onNavigate?.(`messages/${routeKey(c)}`)}>
              <ChatAvatar person={{ initials: c.name.split(' ').map(s => s[0]).join(''), color: 'lavender' }} />
              <span className="msg-conversation-copy"><span className="msg-conversation-top"><strong>{c.name}</strong>{c.kind === 'direct' ? (c.hire?.active && <small>{c.hire.status === 'PENDING_CONFIRMATION' ? copy('Hire requested', 'ہائر کی درخواست') : copy('Hired', 'ہائر')}</small>) : <small>#{c.bookingId}</small>}</span>
                <span className="msg-conversation-preview" title={c.job || c.service}>{c.job || c.service || copy('Direct conversation', 'براہِ راست گفتگو')}</span></span>
            </button>)}
            {config.conversations.length > 0 && !visibleThreads.length && <p className="gw-live-empty">{copy('No conversations match your search', 'کوئی گفتگو نہیں ملی')}</p>}
          </div>
          <div className="msg-inbox-footer"><Icon name="shield" /><span><strong>{copy('Private by design.', 'مکمل طور پر نجی۔')}</strong>
            <small>{copy('Only you and the other person can read these messages.', 'یہ پیغامات صرف آپ اور دوسرا فرد پڑھ سکتے ہیں۔')}</small></span></div>
        </aside>
        {active ? <>
          <section className="msg-thread" aria-label={`Conversation with ${active.name}`}>
            <header className="msg-thread-header">
              <button className="msg-square msg-mobile-back" aria-label={copy('Back to chats', 'گفتگو کی فہرست')} onClick={() => onNavigate?.('messages')}><Icon name="back" /></button>
              <button className="msg-peer-button" aria-expanded={details} aria-label={copy(`Conversation details for ${active.name}`, `${active.name} سے گفتگو کی تفصیل`)} onClick={() => setDetails(!details)}><ChatAvatar person={person} /><span><strong>{active.name}</strong>
                <small>{!active.canSend ? copy('Read-only history', 'پرانے پیغامات') : state.connected ? copy('Connected', 'منسلک') : state.ready && state.peerEnrolled ? copy('Messages saved when offline', 'پیغامات محفوظ ہوں گے') : active.service}</small></span></button>
              <div className="msg-thread-tools">
                <button className="msg-square" disabled={!state.connected || !active.canSend || !state.canSend} aria-label="Audio call" onClick={() => run(() => connection.current.startCall(false))}><Icon name="phone" /></button>
                <button className="msg-square" disabled={!state.connected || !active.canSend || !state.canSend} aria-label="Video call" onClick={() => run(() => connection.current.startCall(true))}><Icon name="video" /></button>
              </div>
            </header>
            <div className="msg-timeline" ref={timeline} aria-label="Message history" onScroll={e => { const el = e.currentTarget; followHistory.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80 }}>
              <div className="msg-thread-intro"><ChatAvatar person={person} /><h3>{active.name}</h3><p>{active.job}</p></div>
              {!device.error && !state.error && !device.recovery && !state.messages.length &&
                (device.busy || (vault && !state.ready)) && <ChatLoading compact />}
              {vault && state.ready && !state.messages.length && <p className="gw-live-empty">{copy('No messages yet. Say hello and share the details.', 'ابھی کوئی پیغام نہیں۔ سلام کریں اور تفصیل بتائیں۔')}</p>}
              {state.more && <button className="gw-button gw-secondary" disabled={loadingOlder} onClick={loadOlder}>{loadingOlder ? 'Loading older messages...' : 'Load older messages'}</button>}
              {state.messages.filter(m => typeof m.text === 'string').map(message => <Message key={message.id}
                message={{ ...message, liveMode: true, time: new Date(message.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) }}
                person={person} onReply={() => setReply(message)} />)}
              <LiveTransfers transfers={state.transfers} onDownload={download}
                onAccept={id => run(() => connection.current.client.attachments.accept(id))}
                onCancel={id => run(() => connection.current.client.attachments.cancel(id))} />
            </div>
            {state.typing && <p className="gw-live-status" role="status">{active.name} {copy('is typing...', 'لکھ رہے ہیں…')}</p>}
            {state.pending > 0 && <p className="gw-live-status" role="status">{state.pending} encrypted messages waiting to sync. <button onClick={() => run(() => connection.current.synchronize())}>Sync history</button></p>}
            {!active.canSend && <p className="gw-live-status" role="status">{active.status === 'BLOCKED' ? copy('This conversation is blocked. Saved messages stay readable.', 'یہ گفتگو بلاک ہے۔ محفوظ پیغامات پڑھے جا سکتے ہیں۔') : copy('This booking has ended. You can read its saved messages.', 'بکنگ ختم ہو گئی ہے۔ محفوظ پیغامات پڑھ سکتے ہیں')}</p>}
            {state.ready && active.canSend && state.canSend && !state.peerEnrolled && !state.connected && <p className="gw-live-status" role="status">{copy('You can write now. Sending becomes available when the other person signs in on their chat device.', 'آپ ابھی پیغام لکھ سکتے ہیں۔ دوسرے شخص کے اپنی ڈیوائس پر سائن ان کرتے ہی آپ پیغام بھیج سکیں گے۔')}</p>}
            <ChatComposer live disabled={!vault || !active.canSend || busy || (state.ready && !state.canSend)} sendDisabled={!state.ready || !state.canSend || !(state.peerEnrolled || state.connected)} filesDisabled={!state.connected} active={{ draft }} person={person} worker={user.role_key === 'WORKER'} composer={composer}
              onDraft={text => { setDrafts(old => ({ ...old, [conversationId]: text })); connection.current?.typing(Boolean(text)) }}
              onSend={send} onFile={chooseFile} reply={reply} onCancelReply={() => setReply(null)}
              onOffer={() => setDialog('fare')} onSchedule={() => setDialog('schedule')} onLocation={() => setDialog('location')} />
          </section>
          {details && <aside className="msg-details"><header>{copy('Details', 'تفصیلات')}<button className="msg-square" aria-label="Close booking details" onClick={() => setDetails(false)}><Icon name="close" /></button></header><div className="msg-details-scroll">
            <div className="msg-details-person"><ChatAvatar person={person} /><h3>{active.name}</h3><p>{active.service}</p></div>
            {active.kind === 'direct' ? <ThreadPanel key={active.id} thread={active} user={user} onNavigate={onNavigate} onChanged={() => reload()} /> : <div className="gw-live-booking"><strong>{active.job}</strong><p>Booking #{active.bookingId}</p><p>{active.status}</p><p>Rs {active.price}</p>
              <p>{copy('Fare and time messages are suggestions. Manage booking changes from Bookings.', 'قیمت اور وقت کے پیغامات تجاویز ہیں۔ بکنگ کی تبدیلی بکنگ والے صفحے سے کریں۔')}</p>
              {onNavigate && <button className="gw-button gw-secondary" onClick={() => onNavigate(`bookings/${active.bookingId}`)}>{copy('View booking', 'بکنگ دیکھیں')}</button>}
            </div>}</div></aside>}
        </> : <EmptyState icon="chat" title={bookingId ? copy('This conversation is unavailable', 'یہ گفتگو دستیاب نہیں') : copy('No conversations yet', 'ابھی کوئی گفتگو نہیں')} description={user.role_key === 'WORKER' ? copy('Message a customer from one of their jobs to start a conversation.', 'گفتگو شروع کرنے کے لیے کسٹمر کے کسی کام سے پیغام بھیجیں۔') : copy('Open a professional\'s profile and tap chat to start a conversation.', 'گفتگو شروع کرنے کے لیے کسی ماہر کا پروفائل کھول کر چیٹ پر ٹیپ کریں۔')} action={onNavigate && (user.role_key === 'WORKER' ? copy('Browse customer jobs', 'کسٹمر کے کام دیکھیں') : copy('Find a professional', 'ماہر تلاش کریں'))} onAction={() => onNavigate?.(user.role_key === 'WORKER' ? 'jobs' : 'home')} />}
      </div>
    </>}
    {dialog === 'location' && <LocationDialog onClose={() => setDialog(null)} onSubmit={sendDialogMessage} disabled={!state.canSend || !(state.peerEnrolled || state.connected)} />}
    {dialog === 'schedule' && <ScheduleDialog onClose={() => setDialog(null)} onSubmit={sendDialogMessage} disabled={!state.canSend || !(state.peerEnrolled || state.connected)} />}
    {dialog === 'fare' && <Modal title="Discuss fare" onClose={() => setDialog(null)}>
      <form onSubmit={submitDetail}><label>{copy('Message', 'پیغام')}<textarea required maxLength={3000} value={dialogText} onChange={e => setDialogText(e.target.value)} /></label>
        <p>{copy('This message does not change the booking.', 'یہ پیغام بکنگ تبدیل نہیں کرتا۔')}</p><button className="gw-button gw-primary" disabled={busy || !dialogText.trim() || !state.canSend || !(state.peerEnrolled || state.connected)}>{busy ? copy('Sending...', 'بھیجا جا رہا ہے') : copy('Send suggestion', 'تجویز بھیجیں')}</button></form>
    </Modal>}
    {media && <LiveCallModal key={media.id} media={media} name={active?.name} connection={connection} run={run}
      onDismiss={() => setState(s => ({ ...s, media: null }))} />}
  </div>
}
