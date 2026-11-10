import { useEffect, useRef, useState } from 'react'

// Preview records never enter the API or browser storage. A new account gets a new workspace.
export const chatText = (value, copy) =>
  Array.isArray(value) ? copy(...value) : value
export const chatMoney = (value) =>
  `Rs ${new Intl.NumberFormat('en-PK').format(value)}`
export const chatTime = () =>
  new Date().toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' })
export const chatId = () => crypto.randomUUID()

export function createChatWorkspace(worker) {
  const people = worker
    ? [
        'Hassan Raza',
        'Ayesha Khan',
        'Bilal Ahmed',
        'Sara Malik',
        'Usman Tariq',
        'Fatima Ali',
      ]
    : [
        'Imran Ali',
        'Ayesha Khan',
        'Bilal Ahmed',
        'Hamza Aslam',
        'Usman Tariq',
        'Fatima Ali',
      ]
  const jobs = worker
    ? [
        ['Switchboard repair', 'سوئچ بورڈ کی مرمت'],
        ['Ceiling fan installation', 'پنکھے کی تنصیب'],
        ['Kitchen wiring', 'کچن کی وائرنگ'],
        ['Lighting installation', 'لائٹس کی تنصیب'],
        ['Home electrical inspection', 'گھر کی بجلی کی جانچ'],
        ['Doorbell repair', 'گھنٹی کی مرمت'],
      ]
    : [
        ['Switchboard repair', 'سوئچ بورڈ کی مرمت'],
        ['Home deep cleaning', 'گھر کی مکمل صفائی'],
        ['Kitchen tap repair', 'کچن کے نل کی مرمت'],
        ['AC service & cleaning', 'اے سی کی سروس'],
        ['Wardrobe repair', 'الماری کی مرمت'],
        ['Living room painting', 'کمرے کا رنگ'],
      ]
  const services = [
    ['Electrician', 'الیکٹریشن'],
    ['Cleaning specialist', 'صفائی کی ماہر'],
    ['Plumber', 'پلمبر'],
    ['AC technician', 'اے سی ٹیکنیشن'],
    ['Carpenter', 'بڑھئی'],
    ['Painter', 'پینٹر'],
  ]
  const contacts = people.map((name, i) => ({
    id: `preview-${i + 1}`,
    name,
    service: worker ? ['Customer', 'کسٹمر'] : services[i],
    job: jobs[i],
    initials: name
      .split(' ')
      .map((part) => part[0])
      .join(''),
    color: ['lavender', 'peach', 'sage', 'blue', 'rose', 'sand'][i],
    online: i < 2,
    verified: !worker && i < 3,
    area: [
      'DHA Phase 5, Lahore',
      'Gulberg III, Lahore',
      'Model Town, Lahore',
      'Johar Town, Lahore',
      'Bahria Town, Lahore',
      'Askari, Lahore',
    ][i],
    category: worker
      ? 'bolt'
      : ['bolt', 'sparkle', 'drop', 'snow', 'tool', 'paint'][i],
  }))
  const provider = worker ? 'me' : 'them'
  const customer = worker ? 'them' : 'me'
  const message = (id, from, text, time, extra = {}) => ({
    id,
    from,
    text,
    time,
    ...extra,
  })
  const conversations = contacts.slice(0, 5).map((person, i) => ({
    id: person.id,
    unread: [0, 2, 1, 0, 0][i],
    pinned: i === 0,
    archived: i === 4,
    muted: false,
    status: ['discussion', 'scheduled', 'discussion', 'completed', 'completed'][
      i
    ],
    draft: '',
    updatedAt: 5 - i,
    price: [1500, 3500, 1200, 2500, 4000][i],
    time: ['10:42 AM', '10:30 AM', 'Yesterday', 'Monday', 'Monday'][i],
    messages:
      i === 0
        ? [
            message(
              'intro-1',
              customer,
              [
                'Assalam-o-Alaikum! A few switches in my living room have stopped working. Can you help?',
                'السلام علیکم! میرے کمرے کے کچھ سوئچ کام نہیں کر رہے۔ کیا آپ مدد کر سکتے ہیں؟',
              ],
              '10:30 AM'
            ),
            message(
              'intro-2',
              provider,
              [
                'Wa Alaikum Assalam! Of course. Could you share a photo so I can take a look?',
                'وعلیکم السلام! ضرور۔ کیا آپ تصویر بھیج سکتے ہیں؟',
              ],
              '10:32 AM'
            ),
            message(
              'intro-3',
              customer,
              [
                'Here is the switchboard. Please include the inspection and labour in your quote.',
                'یہ سوئچ بورڈ ہے۔ براہ کرم جانچ اور مزدوری قیمت میں شامل کریں۔',
              ],
              '10:34 AM'
            ),
            message('photo-1', customer, '', '10:34 AM', {
              type: 'image',
              src: '/home-repair.webp',
              name: 'switchboard.jpg',
              caption: ['Living room switchboard', 'کمرے کا سوئچ بورڈ'],
            }),
            message(
              'intro-4',
              provider,
              [
                'Thanks! I can visit today at 3 PM. Here is the breakdown; any replacement parts will be discussed first.',
                'شکریہ! میں آج تین بجے آ سکتا ہوں۔ قیمت کی تفصیل یہ ہے؛ پرزوں پر پہلے بات ہو گی۔',
              ],
              '10:40 AM'
            ),
            message('offer-1', provider, '', '10:42 AM', {
              type: 'offer',
              amount: 1500,
              labour: 1200,
              visit: 300,
              note: [
                'Inspection and switchboard repair. Parts quoted separately.',
                'جانچ اور سوئچ بورڈ کی مرمت۔ پرزوں کی قیمت الگ ہے۔',
              ],
              offerStatus: worker ? 'superseded' : 'pending',
            }),
            ...(worker
              ? [
                  message('counter-1', customer, '', '10:45 AM', {
                    type: 'offer',
                    amount: 1350,
                    labour: 1100,
                    visit: 250,
                    counterTo: 'offer-1',
                    note: [
                      'Would this work for you? I can be home by 3 PM.',
                      'کیا یہ قیمت مناسب ہے؟ میں تین بجے گھر آ سکتا ہوں۔',
                    ],
                    offerStatus: 'pending',
                  }),
                ]
              : []),
          ]
        : [
            message(
              `intro-${i}-a`,
              customer,
              [
                i === 1
                  ? 'Hello! Are we still on for tomorrow at 10 AM?'
                  : `Hi, I would like to discuss the ${jobs[i][0].toLowerCase()}.`,
                i === 1
                  ? 'السلام علیکم! کیا کل دس بجے کا وقت طے ہے؟'
                  : 'السلام علیکم! مجھے اس کام کے بارے میں بات کرنی ہے۔',
              ],
              '9:45 AM'
            ),
            message(
              `intro-${i}-b`,
              provider,
              [
                i === 1
                  ? 'Absolutely. I will bring everything we need.'
                  : i === 2
                    ? 'Yes, please share a little more about the issue.'
                    : 'All done! Thank you for choosing my service.',
                i === 1
                  ? 'جی بالکل۔ میں ضروری سامان ساتھ لاؤں گی۔'
                  : i === 2
                    ? 'جی، مسئلے کی مزید تفصیل بتائیں۔'
                    : 'کام مکمل ہے! میری سروس منتخب کرنے کا شکریہ۔',
              ],
              '10:30 AM'
            ),
            ...(i === 1
              ? [
                  message('schedule-1', provider, '', '10:30 AM', {
                    type: 'schedule',
                    when: ['Tomorrow, 10:00 AM', 'کل، صبح دس بجے'],
                    note: [
                      'Please keep the service area accessible.',
                      'براہ کرم کام کی جگہ کھلی رکھیں۔',
                    ],
                  }),
                ]
              : []),
          ],
  }))
  return {
    contacts,
    conversations,
    calls: [
      {
        id: 'call-1',
        peerId: contacts[0].id,
        type: 'audio',
        direction: 'incoming',
        outcome: 'missed',
        duration: 0,
        time: ['Today, 9:15 AM', 'آج، صبح ۹:۱۵'],
      },
      {
        id: 'call-2',
        peerId: contacts[1].id,
        type: 'video',
        direction: 'outgoing',
        outcome: 'ended',
        duration: 245,
        time: ['Yesterday, 4:30 PM', 'کل، شام ۴:۳۰'],
      },
      {
        id: 'call-3',
        peerId: contacts[2].id,
        type: 'audio',
        direction: 'incoming',
        outcome: 'ended',
        duration: 132,
        time: ['Yesterday, 11:20 AM', 'کل، صبح ۱۱:۲۰'],
      },
    ],
  }
}

export function useChatWorkspace(user, preview = true) {
  const account = `${user?.id}:${user?.role_key}`
  const [state, setState] = useState(() => ({
    account,
    data: preview ? createChatWorkspace(user?.role_key === 'WORKER') : { contacts: [], conversations: [], calls: [] },
  }))
  const urls = useRef(new Set())
  useEffect(() => {
    if (state.account !== account) {
      urls.current.forEach((url) => URL.revokeObjectURL(url))
      urls.current.clear()
      setState({
        account,
        data: preview ? createChatWorkspace(user?.role_key === 'WORKER') : { contacts: [], conversations: [], calls: [] },
      })
    }
  }, [account, state.account, user?.role_key])
  useEffect(
    () => () => urls.current.forEach((url) => URL.revokeObjectURL(url)),
    []
  )
  const setWorkspace = (update) =>
    setState((current) => ({
      ...current,
      data: typeof update === 'function' ? update(current.data) : update,
    }))
  const createUrl = (file) => {
    const url = URL.createObjectURL(file)
    urls.current.add(url)
    return url
  }
  const releaseUrl = (url) => {
    URL.revokeObjectURL(url)
    urls.current.delete(url)
  }
  return { workspace: state.data, setWorkspace, createUrl, releaseUrl }
}
