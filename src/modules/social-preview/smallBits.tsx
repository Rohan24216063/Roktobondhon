/* Social Media preview — বাকি ছোট Facebook-এর মতো কাজের shared অংশ (reactions, hover card, story viewer,
   photo viewer, account menu, bottom nav, emoji picker, notification menu)।
   শুধু frontend, browser memory-তে; কোনো backend, database বা API call নেই। সব data DEMO। */
import {
  useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  Bell, BellOff, Bookmark, Check, ChevronDown, ChevronLeft, ChevronRight, Eye, EyeOff, LogIn, Menu, MoreHorizontal, Settings, Trash2, X,
} from 'lucide-react'
import { bn } from './demoData'
import { Modal, btnPrimary, btnSoft, cn } from './ui'
import { useDismiss } from './interactions'

/* ================= Reactions ================= */

export type ReactionKey = 'like' | 'love' | 'care' | 'wow' | 'sad'
export const REACTIONS: { key: ReactionKey; emoji: string; label: string; color: string }[] = [
  { key: 'like', emoji: '👍', label: 'Like', color: 'text-sky-600' },
  { key: 'love', emoji: '❤️', label: 'Love', color: 'text-red-600' },
  { key: 'care', emoji: '🤲', label: 'Care', color: 'text-amber-600' },
  { key: 'wow', emoji: '😮', label: 'Wow', color: 'text-amber-600' },
  { key: 'sad', emoji: '😢', label: 'Sad', color: 'text-amber-600' },
]
export const reactionInfo = (k?: ReactionKey | null) => REACTIONS.find((r) => r.key === k)

/** click = Like (বা আগের reaction তুলে নেওয়া); mouse রাখলে বা চেপে ধরলে picker */
export function ReactionButton({ current, onReact, variant = 'post', disabled }: {
  current?: ReactionKey | null
  onReact: (r: ReactionKey | null) => void
  variant?: 'post' | 'comment'
  disabled?: boolean
}) {
  const [open, setOpen] = useState(false)
  const hoverTimer = useRef<number | null>(null)
  const pressTimer = useRef<number | null>(null)
  const closeTimer = useRef<number | null>(null)
  const longPressed = useRef(false)
  const ref = useDismiss(open, () => setOpen(false))
  const clear = (t: React.MutableRefObject<number | null>) => { if (t.current) { window.clearTimeout(t.current); t.current = null } }
  useEffect(() => () => { clear(hoverTimer); clear(pressTimer); clear(closeTimer) }, [])
  if (disabled) return null
  const info = reactionInfo(current)
  const pick = (k: ReactionKey) => { onReact(current === k ? null : k); setOpen(false) }
  const click = () => {
    if (longPressed.current) { longPressed.current = false; return }
    if (open && variant === 'comment') { setOpen(false); return }
    onReact(current ? null : 'like')
    setOpen(false)
  }
  const picker = open && (
    <div
      role="menu"
      aria-label="Reaction বেছে নিন"
      data-testid="reaction-picker"
      className={cn('absolute bottom-full z-50 mb-1.5 flex gap-0.5 rounded-full border border-slate-200 bg-white px-1.5 py-1 shadow-xl', variant === 'post' ? 'left-1/2 -translate-x-1/2 sm:left-2 sm:translate-x-0' : 'left-0')}
      onMouseEnter={() => clear(closeTimer)}
      onMouseLeave={() => { closeTimer.current = window.setTimeout(() => setOpen(false), 250) }}
    >
      {REACTIONS.map((r) => (
        <button
          key={r.key}
          type="button"
          role="menuitem"
          aria-label={`Reaction ${r.label}`}
          title={r.label}
          onClick={(e) => { e.stopPropagation(); pick(r.key) }}
          className={cn('flex items-center justify-center rounded-full text-2xl transition hover:-translate-y-1 hover:scale-125 hover:bg-slate-100', variant === 'post' ? 'h-10 w-10' : 'h-8 w-8 text-xl', current === r.key && 'bg-rose-50 ring-2 ring-red-200')}
        >
          {r.emoji}
        </button>
      ))}
    </div>
  )
  const handlers = {
    onMouseEnter: () => { clear(closeTimer); hoverTimer.current = window.setTimeout(() => setOpen(true), 450) },
    onMouseLeave: () => { clear(hoverTimer); closeTimer.current = window.setTimeout(() => setOpen(false), 300) },
    onTouchStart: () => { longPressed.current = false; pressTimer.current = window.setTimeout(() => { longPressed.current = true; setOpen(true) }, 380) },
    onTouchEnd: () => clear(pressTimer),
    onTouchMove: () => clear(pressTimer),
    onContextMenu: (e: ReactMouseEvent) => { e.preventDefault(); setOpen(true) },
  }
  if (variant === 'comment') {
    return (
      <span className="relative inline-flex" ref={ref} {...handlers}>
        <button type="button" onClick={click} aria-haspopup="menu" className={cn('hover:underline', info && info.color, info && 'font-bold')}>
          {info ? (info.key === 'like' ? 'Liked' : info.label) : 'Like'}
        </button>
        {picker}
      </span>
    )
  }
  return (
    <div className="relative flex flex-1" ref={ref} {...handlers}>
      <button
        type="button"
        onClick={click}
        aria-pressed={Boolean(current)}
        aria-haspopup="menu"
        className={cn('flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold hover:bg-slate-100', info ? info.color : 'text-slate-600')}
      >
        {info ? <span className="text-[18px] leading-none">{info.emoji}</span> : <span className="text-[18px] leading-none">👍</span>}
        {info ? info.label : 'React'}
      </button>
      {picker}
    </div>
  )
}

/** reaction সংখ্যার পাশে ছোট emoji গুলো */
export function ReactionSummaryIcons({ total, mine }: { total: number; mine?: ReactionKey | null }) {
  const icons: string[] = []
  if (mine) icons.push(reactionInfo(mine)!.emoji)
  for (const e of ['👍', '❤️', '🤲']) { if (icons.length < (total > 0 ? Math.min(3, total) : 0) && !icons.includes(e)) icons.push(e) }
  if (icons.length === 0) icons.push('👍')
  return (
    <span className="flex -space-x-1">
      {icons.map((e, i) => <span key={i} className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-white text-[11px] ring-1 ring-slate-200">{e}</span>)}
    </span>
  )
}

export interface Reactor { key: string; name: string; reaction: ReactionKey; avatar: ReactNode; href?: string }

/** কারা react করেছে তার তালিকা (DEMO নাম) */
export function ReactionsDialog({ total, mine, people, selfName, selfAvatar, onClose }: {
  total: number
  mine?: ReactionKey | null
  people: { key: string; name: string; avatar: ReactNode; href?: string }[]
  selfName: string
  selfAvatar: ReactNode
  onClose: () => void
}) {
  const [tab, setTab] = useState<'all' | ReactionKey>('all')
  const others = Math.max(0, total - (mine ? 1 : 0))
  const shown = Math.min(others, people.length, 12)
  const list: Reactor[] = []
  if (mine) list.push({ key: 'me', name: `${selfName}`, reaction: mine, avatar: selfAvatar })
  for (let i = 0; i < shown; i++) list.push({ ...people[i], reaction: REACTIONS[(i + (mine ? 1 : 0)) % REACTIONS.length === 1 && i % 2 === 0 ? 0 : (i * 2 + 1) % REACTIONS.length].key })
  const rest = others - shown
  const counts = REACTIONS.map((r) => ({ ...r, n: list.filter((x) => x.reaction === r.key).length })).filter((r) => r.n > 0)
  const visible = tab === 'all' ? list : list.filter((x) => x.reaction === tab)
  return (
    <Modal title={<span className="flex items-center gap-2">Reactions <span className="text-sm font-normal text-slate-500">· {bn(total)}</span></span>} onClose={onClose}>
      <div data-testid="reactions-dialog">
        <div className="flex flex-wrap gap-1 border-b border-slate-100 pb-2">
          <button type="button" onClick={() => setTab('all')} className={cn('rounded-full px-3 py-1 text-sm font-semibold', tab === 'all' ? 'bg-rose-100 text-red-700' : 'bg-slate-100 text-slate-600')}>সব</button>
          {counts.map((c) => (
            <button key={c.key} type="button" onClick={() => setTab(c.key)} className={cn('rounded-full px-3 py-1 text-sm font-semibold', tab === c.key ? 'bg-rose-100 text-red-700' : 'bg-slate-100 text-slate-600')}>{c.emoji} {bn(c.n)}</button>
          ))}
        </div>
        <ul className="mt-2 max-h-[50vh] space-y-1 overflow-y-auto">
          {visible.map((r) => {
            const row = (
              <span className="flex items-center gap-2.5">
                <span className="relative">{r.avatar}<span className="absolute -bottom-1 -right-1 text-xs">{reactionInfo(r.reaction)!.emoji}</span></span>
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">{r.name}</span>
                <span className="text-xs text-slate-500">{reactionInfo(r.reaction)!.label}</span>
              </span>
            )
            return <li key={r.key} className="rounded-lg px-1 py-1.5 hover:bg-slate-50">{r.href ? <Link to={r.href} onClick={onClose}>{row}</Link> : row}</li>
          })}
          {visible.length === 0 && <li className="py-4 text-center text-sm text-slate-500">এই reaction কেউ দেননি।</li>}
        </ul>
        {rest > 0 && tab === 'all' && <p className="mt-2 text-xs text-slate-500">আরও {bn(rest)} জন react করেছেন।</p>}
        <p className="mt-2 text-[11px] text-slate-400">তালিকার নামগুলো DEMO নমুনা।</p>
      </div>
    </Modal>
  )
}

/* ================= Hover profile card ================= */

export interface HoverCardData {
  avatar: ReactNode
  name: string
  verifiedMark?: ReactNode
  subtitle?: ReactNode
  lines?: ReactNode[]
  actions?: ReactNode
  href?: string
}

export function HoverCard({ data, children, className, inline = true }: { data?: HoverCardData | null; children: ReactNode; className?: string; inline?: boolean }) {
  const [open, setOpen] = useState(false)
  const [style, setStyle] = useState<CSSProperties>({})
  const anchor = useRef<HTMLSpanElement>(null)
  const timer = useRef<number | null>(null)
  const closeTimer = useRef<number | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const cancelClose = () => { if (closeTimer.current) { window.clearTimeout(closeTimer.current); closeTimer.current = null } }
  const scheduleClose = () => { if (timer.current) window.clearTimeout(timer.current); cancelClose(); closeTimer.current = window.setTimeout(() => setOpen(false), 220) }
  const enter = (e: ReactMouseEvent) => {
    if (!data) return
    if ((e as unknown as { pointerType?: string }).pointerType === 'touch') return
    cancelClose()
    timer.current = window.setTimeout(() => setOpen(true), 450)
  }
  useLayoutEffect(() => {
    if (!open || !anchor.current) return
    const r = anchor.current.getBoundingClientRect()
    const w = 300
    const left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8))
    const below = r.bottom + 8
    const placeAbove = below + 230 > window.innerHeight && r.top > 240
    setStyle(placeAbove ? { left, bottom: window.innerHeight - r.top + 8, width: w } : { left, top: below, width: w })
  }, [open])
  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('scroll', close, true)
    window.addEventListener('keydown', key)
    return () => { window.removeEventListener('scroll', close, true); window.removeEventListener('keydown', key) }
  }, [open])
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); cancelClose() }, [])
  return (
    <span
      ref={anchor}
      className={cn(inline ? 'inline' : 'inline-flex', className)}
      onMouseEnter={enter}
      onMouseLeave={scheduleClose}
      onClick={() => setOpen(false)}
    >
      {children}
      {open && data && createPortal(
        <div
          ref={cardRef}
          role="dialog"
          aria-label={`${data.name} — ছোট profile card`}
          data-testid="hover-card"
          style={{ position: 'fixed', zIndex: 90, ...style }}
          className="rounded-xl border border-slate-200 bg-white p-3 text-left shadow-2xl"
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
        >
          <div className="flex items-start gap-3">
            {data.avatar}
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1 text-[15px] font-bold text-slate-900">
                {data.href ? <Link to={data.href} className="truncate hover:underline">{data.name}</Link> : <span className="truncate">{data.name}</span>}
                {data.verifiedMark}
              </p>
              {data.subtitle && <div className="mt-0.5 text-xs text-slate-600">{data.subtitle}</div>}
              {data.lines?.map((l, i) => <div key={i} className="mt-1 text-xs text-slate-500">{l}</div>)}
            </div>
          </div>
          {data.actions && <div className="mt-3 flex flex-wrap gap-2">{data.actions}</div>}
          <p className="mt-2 text-[10px] text-slate-400">DEMO</p>
        </div>,
        document.body,
      )}
    </span>
  )
}

/* ================= Post text helpers ================= */

export function fullTimeLabel(time: string): string {
  const t = time.trim()
  let day = '২৫ ডিসেম্বর ২০২৬'
  if (t === 'গতকাল') day = '২৪ ডিসেম্বর ২০২৬'
  else {
    const m = t.match(/^([০-৯]+)\s*দিন আগে$/)
    if (m) {
      const n = Number(m[1].replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))))
      day = `${bn(25 - n)} ডিসেম্বর ২০২৬`
    }
  }
  return `${day} · ${t} (DEMO)`
}

export function SeeMoreText({ text, limit = 220, className }: { text: string; limit?: number; className?: string }) {
  const [expanded, setExpanded] = useState(false)
  const long = text.length > limit || text.split('\n').length > 5
  if (!long || expanded) {
    return (
      <p className={cn('whitespace-pre-line break-words', className)}>
        {text}
        {long && expanded && <> <button type="button" onClick={() => setExpanded(false)} className="font-semibold text-slate-600 hover:underline">See less</button></>}
      </p>
    )
  }
  return (
    <p className={cn('whitespace-pre-line break-words', className)} data-testid="see-more-text">
      {text.slice(0, limit).trimEnd()}... <button type="button" onClick={() => setExpanded(true)} className="font-semibold text-slate-700 hover:underline">See more</button>
    </p>
  )
}

/** URL-এর #post-... অনুযায়ী সেই post-এ scroll ও highlight */
export function useHashHighlight(): string | null {
  const location = useLocation()
  const [highlight, setHighlight] = useState<string | null>(null)
  useEffect(() => {
    const id = location.hash.startsWith('#post-') ? location.hash.slice(6) : ''
    if (!id) return
    setHighlight(id)
    let tries = 0
    const go = () => {
      const el = document.getElementById(`post-${id}`)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      else if (tries++ < 10) window.setTimeout(go, 80)
    }
    const t = window.setTimeout(go, 80)
    const off = window.setTimeout(() => setHighlight(null), 4000)
    return () => { window.clearTimeout(t); window.clearTimeout(off) }
  }, [location.hash, location.key])
  return highlight
}

/* ================= Photo viewer ================= */

export interface ViewerPhoto { key: string; src?: string; label: string; tone?: string; icon?: ReactNode }

export function PhotoViewer({ photos, index, onIndex, onClose }: { photos: ViewerPhoto[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const n = photos.length
  const prev = useCallback(() => onIndex((index - 1 + n) % n), [index, n, onIndex])
  const next = useCallback(() => onIndex((index + 1) % n), [index, n, onIndex])
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose, prev, next])
  const p = photos[index]
  if (!p) return null
  return (
    <div className="fixed inset-0 z-[78] flex flex-col bg-black/90" role="dialog" aria-modal="true" aria-label="ছবি দেখার viewer" data-testid="photo-viewer" onClick={onClose}>
      <div className="flex items-center justify-between px-4 py-3 text-white">
        <span className="text-sm font-semibold">{p.label} · {bn(index + 1)}/{bn(n)} <span className="ml-1 rounded bg-amber-300 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">DEMO</span></span>
        <button type="button" aria-label="বন্ধ করুন" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"><X className="h-5 w-5" /></button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-12 pb-8" onClick={(e) => e.stopPropagation()}>
        {n > 1 && <button type="button" aria-label="আগের ছবি" onClick={prev} className="absolute left-2 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"><ChevronLeft className="h-6 w-6" /></button>}
        {p.src ? (
          <img src={p.src} alt={p.label} className="max-h-full max-w-full rounded-lg object-contain" />
        ) : (
          <div className={cn('flex aspect-square w-full max-w-[520px] flex-col items-center justify-center gap-3 rounded-2xl text-white', p.tone ?? 'bg-gradient-to-br from-red-500 to-rose-700')}>
            {p.icon}
            <span className="text-lg font-bold">{p.label}</span>
            <span className="text-xs text-white/80">DEMO ছবি — আসল কোনো ছবি নয়</span>
          </div>
        )}
        {n > 1 && <button type="button" aria-label="পরের ছবি" onClick={next} className="absolute right-2 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"><ChevronRight className="h-6 w-6" /></button>}
      </div>
    </div>
  )
}

/* ================= Story viewer shell (progress, arrows, keys, hold to pause) ================= */

export const STORY_MS = 6000

export function StoryShell({ index, count, storyKey, paused, onPrev, onNext, onClose, onPausedChange, bg, children }: {
  index: number
  count: number
  storyKey: string
  paused: boolean
  onPrev: () => void
  onNext: () => void
  onClose: () => void
  onPausedChange: (p: boolean) => void
  bg: string
  children: ReactNode
}) {
  const [progress, setProgress] = useState(0)
  const progressRef = useRef(0)
  const nextRef = useRef(onNext)
  nextRef.current = onNext
  useEffect(() => { progressRef.current = 0; setProgress(0) }, [storyKey])
  useEffect(() => {
    if (paused) return
    let last = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      progressRef.current = Math.min(1, progressRef.current + (now - last) / STORY_MS)
      last = now
      setProgress(progressRef.current)
      if (progressRef.current >= 1) { window.clearInterval(id); nextRef.current() }
    }, 60)
    return () => window.clearInterval(id)
  }, [paused, storyKey])
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') { if (e.key === 'Escape') onClose(); return }
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onNext()
      if (e.key === 'ArrowLeft') onPrev()
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose, onNext, onPrev])
  const holdStart = useRef(0)
  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center bg-black/85 p-4" onClick={onClose} data-testid="story-viewer">
      <button type="button" aria-label="আগের story" onClick={(e) => { e.stopPropagation(); onPrev() }} disabled={index === 0} className="absolute left-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30 disabled:opacity-30 sm:left-[calc(50%-290px)]"><ChevronLeft className="h-6 w-6" /></button>
      <div
        className={cn('relative flex aspect-[9/16] max-h-[85vh] w-full max-w-[380px] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br p-5 pt-3 text-white shadow-2xl', bg)}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => { if ((e.target as HTMLElement).closest('button, input, a, form')) return; holdStart.current = Date.now(); onPausedChange(true) }}
        onPointerUp={() => onPausedChange(false)}
        onPointerLeave={() => { if (holdStart.current) { holdStart.current = 0; onPausedChange(false) } }}
      >
        <div className="flex gap-1" data-testid="story-progress" aria-hidden>
          {Array.from({ length: count }).map((_, i) => (
            <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
              <span className="block h-full bg-white" style={{ width: i < index ? '100%' : i === index ? `${Math.round(progress * 100)}%` : '0%' }} />
            </span>
          ))}
        </div>
        {children}
      </div>
      <button type="button" aria-label="পরের story" onClick={(e) => { e.stopPropagation(); onNext() }} className="absolute right-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30 sm:right-[calc(50%-290px)]"><ChevronRight className="h-6 w-6" /></button>
    </div>
  )
}

/** নিজের story-র নিচের অংশ: কে দেখেছে + delete */
export function OwnStoryFooter({ viewers, onDelete }: { viewers: { key: string; name: string; avatar: ReactNode; reaction?: string }[]; onDelete: () => void }) {
  const [open, setOpen] = useState(false)
  const [confirm, setConfirm] = useState(false)
  return (
    <div data-testid="own-story-footer">
      {open ? (
        <div className="rounded-xl bg-black/40 p-2" data-testid="story-viewers">
          <div className="flex items-center justify-between px-1 pb-1 text-xs font-semibold"><span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> কে দেখেছে · {bn(viewers.length)} জন (DEMO)</span><button type="button" aria-label="তালিকা বন্ধ" onClick={() => setOpen(false)} className="rounded-full p-0.5 hover:bg-white/20"><X className="h-3.5 w-3.5" /></button></div>
          <ul className="max-h-32 space-y-1 overflow-y-auto">
            {viewers.map((v) => <li key={v.key} className="flex items-center gap-2 rounded-lg px-1 py-0.5 text-sm">{v.avatar}<span className="min-w-0 flex-1 truncate">{v.name}</span>{v.reaction && <span>{v.reaction}</span>}</li>)}
          </ul>
        </div>
      ) : confirm ? (
        <div className="flex items-center justify-center gap-2 text-sm">
          <span>Story মুছবেন?</span>
          <button type="button" onClick={onDelete} className="rounded-lg bg-white px-3 py-1 text-sm font-semibold text-red-600">Delete</button>
          <button type="button" onClick={() => setConfirm(false)} className="rounded-lg bg-white/20 px-3 py-1 text-sm font-semibold">বাতিল</button>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <button type="button" onClick={() => setOpen(true)} className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold hover:bg-white/25"><Eye className="h-4 w-4" /> কে দেখেছে · {bn(viewers.length)}</button>
          <span className="text-xs text-white/80">এটি আপনার story।</span>
          <button type="button" aria-label="Story মুছুন" onClick={() => setConfirm(true)} className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"><Trash2 className="h-4 w-4" /></button>
        </div>
      )}
    </div>
  )
}

/* ================= Emoji picker ================= */

export const EMOJIS = ['😀', '😊', '🙂', '😂', '🥰', '😍', '🤗', '🤲', '🙏', '👍', '❤️', '🩸', '💪', '🎉', '😮', '😢', '😇', '🤝', '✅', '🏥', '🚑', '🌹', '💐', '⭐']

export function EmojiPickerButton({ onPick, className, label = 'Emoji' }: { onPick: (e: string) => void; className?: string; label?: string }) {
  const [open, setOpen] = useState(false)
  const ref = useDismiss(open, () => setOpen(false))
  return (
    <div className="relative shrink-0" ref={ref}>
      <button type="button" aria-label={label} title={label} aria-expanded={open} onClick={() => setOpen((o) => !o)} className={className ?? 'flex h-8 w-8 items-center justify-center rounded-full text-lg hover:bg-slate-200'}>😊</button>
      {open && (
        <div className="absolute bottom-full right-0 z-30 mb-1 grid w-[232px] grid-cols-6 gap-0.5 rounded-xl border border-slate-200 bg-white p-2 shadow-xl" data-testid="emoji-picker" role="menu" aria-label="Emoji বেছে নিন">
          {EMOJIS.map((e) => <button key={e} type="button" role="menuitem" aria-label={`Emoji ${e}`} onClick={() => { onPick(e); setOpen(false) }} className="flex h-8 w-8 items-center justify-center rounded-lg text-xl hover:bg-slate-100">{e}</button>)}
        </div>
      )}
    </div>
  )
}

/* ================= Confirm dialog ================= */

export function ConfirmDialog({ title, text, confirmLabel, onConfirm, onClose, danger }: { title: string; text: ReactNode; confirmLabel: string; onConfirm: () => void; onClose: () => void; danger?: boolean }) {
  return (
    <Modal title={title} onClose={onClose}>
      <div data-testid="confirm-dialog">
        <div className="text-sm text-slate-600">{text}</div>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" className={btnSoft} onClick={onClose}>বাতিল</button>
          <button type="button" className={danger ? 'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700' : btnPrimary} onClick={() => { onConfirm(); onClose() }}>{confirmLabel}</button>
        </div>
      </div>
    </Modal>
  )
}

/* ================= Account menu (উপরের ডানদিকের profile/Page icon) ================= */

export interface AccountMenuItem { key: string; label: string; icon: typeof Bookmark; to?: string; onClick?: () => void; hint?: string }

export function AccountMenu({ avatar, name, subtitle, profileTo, profileLabel, items, settings, buttonClassName }: {
  avatar: ReactNode
  name: string
  subtitle?: string
  profileTo: string
  profileLabel: string
  items: AccountMenuItem[]
  settings?: ReactNode
  buttonClassName?: string
}) {
  const [open, setOpen] = useState(false)
  const ref = useDismiss(open, () => setOpen(false))
  return (
    <div className="relative shrink-0" ref={ref}>
      <button type="button" aria-label="Account menu" title="Account" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={cn('relative rounded-full ring-2 ring-offset-1', open ? 'ring-red-500' : 'ring-transparent', buttonClassName)}>
        {avatar}
        <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-slate-200 text-slate-700 ring-2 ring-white"><ChevronDown className="h-3 w-3" /></span>
      </button>
      {open && (
        <div role="menu" data-testid="account-menu" className="absolute right-0 top-full z-50 mt-2 w-[min(88vw,320px)] rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
          <Link to={profileTo} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-lg p-2 shadow-sm ring-1 ring-slate-100 hover:bg-slate-50">
            {avatar}
            <span className="min-w-0"><span className="block truncate text-[15px] font-bold">{name}</span><span className="block text-xs text-slate-500">{profileLabel}</span></span>
          </Link>
          <div className="my-2 border-t border-slate-100" />
          {items.map((it) => {
            const inner = (
              <>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700"><it.icon className="h-[18px] w-[18px]" /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{it.label}</span>{it.hint && <span className="block text-[11px] text-slate-500">{it.hint}</span>}</span>
              </>
            )
            return it.to
              ? <Link key={it.key} to={it.to} role="menuitem" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-slate-100">{inner}</Link>
              : <button key={it.key} type="button" role="menuitem" onClick={() => { setOpen(false); it.onClick?.() }} className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-slate-100">{inner}</button>
          })}
          {subtitle && <p className="px-2 pt-1 text-[11px] text-slate-400">{subtitle}</p>}
          <p className="px-2 pt-1 text-[10px] text-slate-400">DEMO preview · কোনো backend নেই</p>
        </div>
      )}
      {settings}
    </div>
  )
}

export function SettingsDialog({ title = 'Settings', rows, onClose, note }: { title?: string; rows: { key: string; label: string; hint?: string; value: boolean; onChange: (v: boolean) => void }[]; onClose: () => void; note?: string }) {
  return (
    <Modal title={<span className="flex items-center gap-2"><Settings className="h-5 w-5" /> {title}</span>} onClose={onClose}>
      <div data-testid="settings-dialog">
        {note && <p className="mb-2 text-xs text-slate-500">{note}</p>}
        <ul className="divide-y divide-slate-100">
          {rows.map((r) => (
            <li key={r.key} className="flex items-center gap-3 py-2.5">
              <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{r.label}</span>{r.hint && <span className="block text-xs text-slate-500">{r.hint}</span>}</span>
              <button type="button" role="switch" aria-checked={r.value} aria-label={r.label} onClick={() => r.onChange(!r.value)} className={cn('relative h-6 w-11 shrink-0 rounded-full transition', r.value ? 'bg-red-600' : 'bg-slate-300')}>
                <span className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition', r.value ? 'left-[22px]' : 'left-0.5')} />
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[11px] text-slate-400">শুধু এই preview-তে মনে রাখা হয় (DEMO)।</p>
        <div className="mt-3 flex justify-end"><button type="button" className={btnPrimary} onClick={onClose}>ঠিক আছে</button></div>
      </div>
    </Modal>
  )
}

/* ================= Mobile bottom navigation ================= */

export interface BottomNavItem { to: string; label: string; icon: typeof Bookmark; end?: boolean; badge?: number }

export function BottomNav({ items, more, moreBadge }: { items: BottomNavItem[]; more: { to?: string; label: string; icon: typeof Bookmark; onClick?: () => void; badge?: number }[]; moreBadge?: number }) {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const ref = useDismiss(open, () => setOpen(false))
  useEffect(() => { setOpen(false) }, [location.pathname, location.search])
  const moreActive = more.some((m) => m.to && location.pathname === m.to)
  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-[45] border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_8px_rgba(0,0,0,0.05)] backdrop-blur lg:hidden" aria-label="নিচের মেনু" data-testid="bottom-nav">
        <div className="flex items-stretch">
          {items.map((m) => (
            <NavLink key={m.to} to={m.to} end={m.end} className={({ isActive }) => cn('relative flex min-w-0 flex-1 flex-col items-center gap-0.5 py-1.5 text-[10px] font-semibold', isActive ? 'text-red-600' : 'text-slate-600')}>
              {({ isActive }) => (
                <>
                  <span className="relative"><m.icon className="h-[22px] w-[22px]" />{m.badge ? <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-bold text-white">{bn(m.badge)}</span> : null}</span>
                  <span className="max-w-full truncate px-0.5">{m.label}</span>
                  {isActive && <span className="absolute inset-x-4 top-0 h-[3px] rounded-b bg-red-600" />}
                </>
              )}
            </NavLink>
          ))}
          <div className="relative flex min-w-0 flex-1" ref={ref}>
            <button type="button" aria-label="More" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={cn('relative flex w-full flex-col items-center gap-0.5 py-1.5 text-[10px] font-semibold', open || moreActive ? 'text-red-600' : 'text-slate-600')}>
              <span className="relative"><Menu className="h-[22px] w-[22px]" />{moreBadge ? <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-bold text-white">{bn(moreBadge)}</span> : null}</span>
              <span>More</span>
              {moreActive && <span className="absolute inset-x-4 top-0 h-[3px] rounded-b bg-red-600" />}
            </button>
            {open && (
              <div className="absolute bottom-full right-1 mb-2 max-h-[70vh] w-[min(86vw,300px)] overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-2xl" data-testid="bottom-nav-more" role="menu">
                <p className="px-2 pb-1 text-xs font-bold text-slate-500">আরও</p>
                {more.map((m) => m.to ? (
                  <Link key={m.label} to={m.to} role="menuitem" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-slate-100">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-50 text-red-600"><m.icon className="h-[18px] w-[18px]" /></span>
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold">{m.label}</span>
                    {m.badge ? <span className="rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">{bn(m.badge)}</span> : null}
                  </Link>
                ) : (
                  <button key={m.label} type="button" role="menuitem" onClick={() => { setOpen(false); m.onClick?.() }} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-slate-100">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-50 text-red-600"><m.icon className="h-[18px] w-[18px]" /></span>
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold">{m.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </nav>
    </>
  )
}

/* ================= Notification "..." menu + settings ================= */

export function NotifMenu({ read, onToggleRead, onRemove, onTurnOff }: { read: boolean; onToggleRead: () => void; onRemove: () => void; onTurnOff: () => void }) {
  const [open, setOpen] = useState(false)
  const ref = useDismiss(open, () => setOpen(false))
  const item = 'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100'
  return (
    <div className="relative shrink-0" ref={ref}>
      <button type="button" aria-label="Notification অপশন" aria-haspopup="menu" aria-expanded={open} onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen((o) => !o) }} className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-200"><MoreHorizontal className="h-4 w-4" /></button>
      {open && (
        <div role="menu" data-testid="notif-menu" className="absolute right-0 z-30 mt-1 w-64 rounded-xl border border-slate-200 bg-white p-1 shadow-lg" onClick={(e) => e.stopPropagation()}>
          <button type="button" role="menuitem" className={item} onClick={() => { onToggleRead(); setOpen(false) }}><Check className="h-4 w-4" /> {read ? 'না পড়া হিসেবে চিহ্নিত করুন' : 'পড়া হয়েছে চিহ্নিত করুন'}</button>
          <button type="button" role="menuitem" className={item} onClick={() => { onRemove(); setOpen(false) }}><Trash2 className="h-4 w-4" /> এই notification সরান</button>
          <button type="button" role="menuitem" className={item} onClick={() => { onTurnOff(); setOpen(false) }}><BellOff className="h-4 w-4" /> এমন notification বন্ধ করুন</button>
        </div>
      )}
    </div>
  )
}

export function FilterTabs<T extends string>({ value, onChange, tabs }: { value: T; onChange: (v: T) => void; tabs: { key: T; label: string }[] }) {
  return (
    <div className="flex flex-wrap gap-1" role="tablist">
      {tabs.map((t) => <button key={t.key} type="button" role="tab" aria-selected={value === t.key} onClick={() => onChange(t.key)} className={cn('rounded-full px-3 py-1.5 text-sm font-semibold', value === t.key ? 'bg-rose-100 text-red-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200')}>{t.label}</button>)}
    </div>
  )
}

export { Bell, BellOff, Bookmark, EyeOff, LogIn, Settings }
