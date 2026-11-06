import Icon from './Icons.jsx'

const paths = {
  phone: (
    <path d="M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a15 15 0 0 1-7-7l2-2-2-5Z" />
  ),
  video: (
    <>
      <rect x="3" y="5" width="12" height="14" rx="3" />
      <path d="m15 9 6-3v12l-6-3" />
    </>
  ),
  videoOff: (
    <>
      <path d="m3 3 18 18M10 5h3a2 2 0 0 1 2 2v2l6-3v12l-6-3M3 7v10a2 2 0 0 0 2 2h8" />
    </>
  ),
  mic: (
    <>
      <rect x="9" y="2" width="6" height="13" rx="3" />
      <path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-3 0h6" />
    </>
  ),
  micOff: (
    <>
      <path d="m3 3 18 18M9 9v3a3 3 0 0 0 5 2M9 4a3 3 0 0 1 6 1v5M5 10v2a7 7 0 0 0 12 5m2-5v-2M12 19v3m-3 0h6" />
    </>
  ),
  speaker: (
    <>
      <path d="m11 4-6 5H2v6h3l6 5V4Zm4 4a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" />
    </>
  ),
  speakerOff: (
    <>
      <path d="m11 4-6 5H2v6h3l6 5V4Zm5 5 6 6m-6 0 6-6" />
    </>
  ),
  hangup: (
    <>
      <path d="M3 10a18 18 0 0 1 18 0l1 5-5 1-1-4a15 15 0 0 0-8 0l-1 4-5-1 1-5Z" />
    </>
  ),
  clip: (
    <path d="m21 11-9 9a6 6 0 0 1-8-8L14 2a4 4 0 0 1 6 6L10 18a2 2 0 0 1-3-3l9-9" />
  ),
  image: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <circle cx="8" cy="8" r="1.5" />
      <path d="m3 17 6-6 5 5 3-3 4 4" />
    </>
  ),
  file: (
    <>
      <path d="M14 2H5v20h14V7l-5-5Zm0 0v6h5M8 13h8m-8 4h5" />
    </>
  ),
  send: (
    <>
      <path d="m3 3 19 9-19 9 4-9-4-9Zm4 9h15" />
    </>
  ),
  smile: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 14a4 4 0 0 0 8 0M8 9h.01M16 9h.01" />
    </>
  ),
  more: (
    <>
      <circle cx="5" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
    </>
  ),
  back: <path d="m14 5-7 7 7 7M7 12h14" />,
  reply: <path d="m9 5-6 6 6 6m-6-6h10a8 8 0 0 1 8 8" />,
  doubleCheck: <path d="m2 12 4 4L16 6m-5 10 3 3L24 9" />,
  tag: (
    <>
      <path d="M3 3h8l11 11-8 8L3 11V3Z" />
      <circle cx="7.5" cy="7.5" r="1" />
    </>
  ),
  archive: (
    <>
      <rect x="3" y="3" width="18" height="5" rx="1" />
      <path d="M5 8v13h14V8m-10 5h6" />
    </>
  ),
  pinChat: (
    <>
      <path d="m9 3 12 12-4 1-3 5-6-6-5 2 2-5 5-3-1-6Zm2 10L3 21" />
    </>
  ),
  download: <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />,
  incoming: <path d="m19 5-14 14m0-10v10h10" />,
  outgoing: <path d="M5 19 19 5M9 5h10v10" />,
  expand: <path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5" />,
}

export default function ChatIcon({ name, size = 20, ...props }) {
  if (!paths[name]) return <Icon name={name} size={size} {...props} />
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name]}
    </svg>
  )
}
