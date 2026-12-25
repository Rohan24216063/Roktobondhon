/* Messenger-এর shared অংশ: message bubble (react, reply, unsend), composer (ছবি, reply), typing indicator। */
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { AlertTriangle, CornerUpLeft, Image as ImageIcon, Send, Smile, Undo2, X } from 'lucide-react'
import { cn } from './ui'
import { ImageFileButton, readImageFile, useDismiss } from './interactions'
import { EmojiPickerButton } from './smallBits'

export interface MsgView {
  id: string
  mine: boolean
  text: string
  time: string
  image?: string
  reaction?: string
  replyTo?: { text: string; mine: boolean }
  unsent?: boolean
  seen?: boolean
}

export const MESSAGE_REACTIONS = ['👍', '❤️', '🤲', '😂', '😮', '😢']

const MONEY = /(টাকা|টাকার|টাকায়|taka|money|৳|\bbdt\b|বিকাশ|bkash|নগদ|nagad|payment|পেমেন্ট|খরচ দেওয়া|দাম)/i
export const hasMoney = (t: string) => MONEY.test(t)

export function messagePreview(m: { text: string; image?: string; unsent?: boolean }) {
  if (m.unsent) return 'message সরিয়েছেন'
  if (m.image && !m.text) return '📷 ছবি'
  return m.text
}

export function MessageBubble({ m, otherName, isLastMine, onReact, onReply, onUnsend, canAct = true, seenAvatar, onOpenImage, highlight }: {
  m: MsgView
  otherName: string
  isLastMine: boolean
  onReact: (id: string, emoji: string) => void
  onReply: (m: MsgView) => void
  onUnsend: (id: string) => void
  canAct?: boolean
  /** "দেখা হয়েছে"-এর পাশে ছোট avatar */
  seenAvatar?: ReactNode
  onOpenImage?: (src: string) => void
  /** chat-এর ভিতরে খোঁজার ফলাফল */
  highlight?: boolean
}) {
  const [picker, setPicker] = useState(false)
  const [menu, setMenu] = useState(false)
  const pressTimer = useRef<number | null>(null)
  const pickerRef = useDismiss(picker, () => setPicker(false))
  const menuRef = useDismiss(menu, () => setMenu(false))

  useEffect(() => () => { if (pressTimer.current) window.clearTimeout(pressTimer.current) }, [])

  const startPress = () => {
    if (!canAct || m.unsent) return
    pressTimer.current = window.setTimeout(() => setMenu(true), 500)
  }
  const endPress = () => { if (pressTimer.current) { window.clearTimeout(pressTimer.current); pressTimer.current = null } }

  if (m.unsent) {
    return (
      <div className={cn('flex', m.mine ? 'justify-end' : 'justify-start')} data-testid="message-unsent">
        <p className="rounded-2xl border border-slate-300 px-3.5 py-2 text-sm italic text-slate-500">{m.mine ? 'আপনি একটি message সরিয়েছেন' : `${otherName} একটি message সরিয়েছেন`}</p>
      </div>
    )
  }

  const actions = canAct && (
    <div className={cn('shrink-0 items-center gap-0.5 self-center hidden transition sm:flex sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100', (picker || menu) && 'sm:opacity-100')}>
      <div className="relative" ref={pickerRef}>
        <button type="button" aria-label="Message-এ react" onClick={() => setPicker((p) => !p)} className="flex h-7 w-7 items-center justify-center rounded-full text-slate-500 hover:bg-slate-200"><Smile className="h-4 w-4" /></button>
        {picker && (
          <div className={cn('absolute bottom-full z-20 mb-1 flex gap-0.5 rounded-full border border-slate-200 bg-white px-1.5 py-1 shadow-lg', m.mine ? 'right-0' : 'left-0')}>
            {MESSAGE_REACTIONS.map((e) => (
              <button key={e} type="button" aria-label={`React ${e}`} onClick={() => { onReact(m.id, e); setPicker(false) }} className={cn('flex h-8 w-8 items-center justify-center rounded-full text-lg hover:scale-125 hover:bg-slate-100', m.reaction === e && 'bg-rose-50')}>
                {e}
              </button>
            ))}
          </div>
        )}
      </div>
      <button type="button" aria-label="Message-এ reply" onClick={() => onReply(m)} className="flex h-7 w-7 items-center justify-center rounded-full text-slate-500 hover:bg-slate-200"><CornerUpLeft className="h-4 w-4" /></button>
      {m.mine && (
        <div className="relative" ref={menuRef}>
          <button type="button" aria-label="Message অপশন" onClick={() => setMenu((x) => !x)} className="flex h-7 w-7 items-center justify-center rounded-full text-slate-500 hover:bg-slate-200"><Undo2 className="h-4 w-4" /></button>
          {menu && (
            <div className="absolute bottom-full right-0 z-20 mb-1 w-36 rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
              <button type="button" onClick={() => { onUnsend(m.id); setMenu(false) }} className="block w-full rounded-lg px-3 py-1.5 text-left text-sm text-red-600 hover:bg-slate-100">Unsend</button>
            </div>
          )}
        </div>
      )}
    </div>
  )

  return (
    <div className={cn('group flex flex-col', m.mine ? 'items-end' : 'items-start')} data-testid="message-bubble">
      {m.replyTo && (
        <p className="mb-0.5 flex items-center gap-1 px-2 text-[11px] text-slate-500"><CornerUpLeft className="h-3 w-3" /> {m.mine ? 'আপনি' : otherName} {m.replyTo.mine === m.mine ? 'নিজের' : m.replyTo.mine ? 'আপনার' : `${otherName}-এর`} message-এ reply দিয়েছেন</p>
      )}
      <div className={cn('flex max-w-full items-center gap-1', m.mine ? 'flex-row' : 'flex-row-reverse')}>
        {actions}
        <div
          onTouchStart={startPress}
          onTouchEnd={endPress}
          onTouchMove={endPress}
          className={cn('relative max-w-[78vw] rounded-2xl text-sm shadow-sm sm:max-w-[520px]', m.image ? 'p-1' : 'px-3.5 py-2', m.mine ? 'rounded-br-md bg-red-600 text-white' : 'rounded-bl-md bg-white text-slate-800', m.reaction && 'mb-2')}
        >
          {m.replyTo && (
            <p className={cn('mb-1 max-w-full truncate rounded-lg px-2 py-1 text-xs', m.image && 'mx-1 mt-1', m.mine ? 'bg-white/20 text-white/90' : 'bg-slate-100 text-slate-600')}>{m.replyTo.text}</p>
          )}
          {m.image && (onOpenImage
            ? <button type="button" aria-label="ছবি বড় করে দেখুন" onClick={() => onOpenImage(m.image!)} className="block"><img src={m.image} alt="পাঠানো ছবি" data-testid="message-image" className="max-h-64 max-w-full rounded-xl object-cover" /></button>
            : <img src={m.image} alt="পাঠানো ছবি" data-testid="message-image" className="max-h-64 max-w-full rounded-xl object-cover" />)}
          {m.text && <p className={cn('break-words', m.image && 'px-2.5 pt-1.5', highlight && 'rounded bg-amber-200/80 px-0.5 text-slate-900')}>{m.text}</p>}
          <p className={cn('mt-0.5 text-[10px] sm:hidden', m.image && 'px-2.5 pb-1', m.mine ? 'text-white/75' : 'text-slate-400')}>{m.time}</p>
          {MONEY.test(m.text) && (
            <p className="mt-1 flex items-center gap-1 rounded-md bg-amber-100 px-2 py-1 text-[11px] font-semibold text-amber-800"><AlertTriangle className="h-3 w-3" /> টাকার কথা আছে — রক্তের জন্য কখনো টাকা দেবেন না</p>
          )}
          {m.reaction && (
            <span className={cn('absolute -bottom-2.5 rounded-full bg-white px-1.5 text-xs shadow ring-1 ring-slate-200', m.mine ? 'left-1' : 'right-1')} data-testid="message-reaction">{m.reaction}</span>
          )}
        </div>
        <span className={cn('hidden shrink-0 self-center whitespace-nowrap px-1 text-[10px] text-slate-400 opacity-0 transition group-hover:opacity-100 sm:inline', m.mine ? '' : '')} data-testid="message-time-hover">{m.time}</span>
      </div>
      {m.mine && isLastMine && (
        <p className="mt-0.5 flex items-center gap-1 px-1 text-[10px] text-slate-500" data-testid="seen-status">{m.seen === false ? 'পাঠানো হয়েছে' : <>{seenAvatar}<span>দেখা হয়েছে</span></>}</p>
      )}
      {menu && canAct && (
        <div className="mt-1 flex gap-1 sm:hidden">
          {MESSAGE_REACTIONS.map((e) => <button key={e} type="button" aria-label={`React ${e}`} onClick={() => { onReact(m.id, e); setMenu(false) }} className="text-lg">{e}</button>)}
          <button type="button" onClick={() => { onReply(m); setMenu(false) }} className="rounded-md bg-slate-100 px-2 text-xs">Reply</button>
          {m.mine && <button type="button" onClick={() => { onUnsend(m.id); setMenu(false) }} className="rounded-md bg-slate-100 px-2 text-xs text-red-600">Unsend</button>}
        </div>
      )}
    </div>
  )
}

export function TypingIndicator({ name, avatar }: { name: string; avatar?: ReactNode }) {
  return (
    <div className="flex items-end gap-2" data-testid="typing-indicator" aria-live="polite">
      {avatar}
      <span className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 shadow-sm">
        <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.3s]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.15s]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
      </span>
      <span className="text-[11px] text-slate-500">{name} লিখছেন... <span className="text-slate-400">(DEMO)</span></span>
    </div>
  )
}

export function Composer({ text, setText, onSend, onPhoto, replyTo, onCancelReply, otherName, disabled, disabledText, onLike }: {
  text: string
  setText: (t: string) => void
  onSend: () => void
  onPhoto: (dataUrl: string) => void
  replyTo: MsgView | null
  onCancelReply: () => void
  otherName: string
  disabled?: boolean
  disabledText?: string
  /** খালি composer-এ Send-এর জায়গায় 👍 */
  onLike?: () => void
}) {
  if (disabled) {
    return <div className="border-t border-slate-200 p-3 text-center text-sm text-slate-500" data-testid="composer-disabled">{disabledText}</div>
  }
  function submit(e: FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    onSend()
  }
  return (
    <div
      className="border-t border-slate-200 p-2 sm:p-3"
      onPaste={(e) => {
        const f = Array.from(e.clipboardData.files).find((x) => x.type.startsWith('image/'))
        if (f) readImageFile(f, onPhoto)
      }}
    >
      {replyTo && (
        <div className="mb-2 flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs" data-testid="reply-preview">
          <CornerUpLeft className="h-3.5 w-3.5 shrink-0 text-slate-500" />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-slate-700">{replyTo.mine ? 'নিজের message-এ reply' : `${otherName}-এর message-এ reply`}</span>
            <span className="block truncate text-slate-500">{messagePreview(replyTo)}</span>
          </span>
          <button type="button" aria-label="Reply বাতিল" onClick={onCancelReply} className="rounded-full p-1 hover:bg-slate-200"><X className="h-3.5 w-3.5" /></button>
        </div>
      )}
      <form onSubmit={submit} className="flex items-center gap-2">
        <ImageFileButton ariaLabel="ছবি পাঠান" onPick={onPhoto} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-red-600 hover:bg-rose-50"><ImageIcon className="h-5 w-5" /></ImageFileButton>
        <div className="flex h-10 min-w-0 flex-1 items-center rounded-full bg-slate-100 pr-1 focus-within:ring-2 focus-within:ring-red-200">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Message লিখুন..." aria-label="Message লিখুন" className="h-10 min-w-0 flex-1 rounded-full bg-transparent px-4 text-sm outline-none" />
          <EmojiPickerButton label="Message-এ emoji" onPick={(e) => setText(text + e)} className="flex h-8 w-8 items-center justify-center rounded-full text-lg hover:bg-slate-200" />
        </div>
        {onLike && !text.trim() ? (
          <button type="button" aria-label="👍 পাঠান" title="Like পাঠান" onClick={onLike} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-2xl hover:bg-rose-50">👍</button>
        ) : (
          <button type="submit" aria-label="পাঠান" disabled={!text.trim()} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-600 text-white disabled:bg-red-300"><Send className="h-4 w-4" /></button>
        )}
      </form>
    </div>
  )
}

/** chat list-এ tab গুলো mobile-এ পাশাপাশি scroll হবে, নিচে ভাঙবে না */
/** chat list-এ tab গুলো mobile-এ পাশে scroll না করে নিচের লাইনে ভাঙে */
export const tabsRowCls = 'mt-3 flex flex-wrap gap-1 px-3 pb-2'
