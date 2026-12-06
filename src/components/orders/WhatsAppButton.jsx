import { waLink } from '../../utils/whatsapp'

function WhatsAppIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M12.04 2a9.9 9.9 0 0 0-8.45 15.05L2 22l5.08-1.55A9.9 9.9 0 1 0 12.04 2Zm0 18.13a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.02.92.93-2.94-.2-.31a8.22 8.22 0 1 1 6.78 3.66Zm4.5-6.15c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.55.12-.16.25-.63.8-.78.97-.14.16-.29.18-.53.06a6.73 6.73 0 0 1-3.37-2.94c-.25-.44.25-.41.72-1.36.08-.16.04-.3-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.3 2.74 2.74 0 0 0-.86 2.04 4.77 4.77 0 0 0 1 2.53 10.9 10.9 0 0 0 4.18 3.69c1.55.67 2.16.73 2.94.61.47-.07 1.46-.6 1.66-1.18.2-.58.2-1.07.15-1.18-.06-.1-.22-.16-.46-.28Z" />
    </svg>
  )
}

/** Opens WhatsApp with a pre-filled message. A person still has to press Send. */
export function WhatsAppButton({ phone, text, children = 'Chat on WhatsApp', className = '', size = 'md' }) {
  const href = waLink(phone, text)
  const h = size === 'lg' ? 'h-14 px-8' : size === 'sm' ? 'h-9 px-4 text-sm' : 'h-11 px-6'
  if (!href) {
    return (
      <span className={`inline-flex ${h} items-center justify-center gap-2 rounded-full bg-[#ECE9E1] font-semibold text-ink-soft ${className}`} title="The shop has not added a WhatsApp number yet">
        <WhatsAppIcon className="size-5" /> WhatsApp not set up yet
      </span>
    )
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`inline-flex ${h} items-center justify-center gap-2 rounded-full bg-[#1F7A4D] font-semibold text-white transition-colors hover:bg-[#186440] ${className}`}>
      <WhatsAppIcon className="size-5" /> {children}
    </a>
  )
}
