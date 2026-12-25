/* Social Media preview — Facebook-এর মতো ছোট কাজের shared অংশ।
   শুধু frontend, browser memory-তে; কোনো backend, database বা API call নেই। সব data DEMO। */
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import {
  Camera, Check, Globe, Link2, MoreHorizontal, Send, Share2, Users, X,
} from 'lucide-react'
import { Modal, btnPrimary, btnSoft, cn, inputCls } from './ui'
import { ConfirmDialog, EmojiPickerButton, ReactionButton, type ReactionKey } from './smallBits'

/* ---------------- ids ---------------- */
let seq = 90000
export const xid = (p: string) => `${p}${++seq}`

/* ---------------- clipboard ---------------- */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch { /* fallback below */ }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

export function previewLink(path: string) {
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  return `${origin}${path}`
}

/* ---------------- read image file (in memory only) ---------------- */
export function readImageFile(file: File, cb: (dataUrl: string) => void) {
  const reader = new FileReader()
  reader.onload = () => { if (typeof reader.result === 'string') cb(reader.result) }
  reader.readAsDataURL(file)
}

export function ImageFileButton({ label, onPick, className, children, ariaLabel }: { label?: string; onPick: (dataUrl: string) => void; className?: string; children?: ReactNode; ariaLabel?: string }) {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <>
      <button type="button" aria-label={ariaLabel ?? label} onClick={() => ref.current?.click()} className={className}>
        {children ?? <><Camera className="h-4 w-4" /> {label}</>}
      </button>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        className="hidden"
        aria-label={`${ariaLabel ?? label ?? 'ছবি'} — file বাছুন`}
        data-testid="image-file-input"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) readImageFile(f, onPick)
          e.target.value = ''
        }}
      />
    </>
  )
}

/* ---------------- outside click / Escape ---------------- */
export function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close()
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('touchstart', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('touchstart', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, close])
  return ref
}

/* ---------------- cross-preview reports (so Admin Reports can list them) ---------------- */
export interface PreviewReport {
  target: 'post' | 'profile' | 'message'
  targetId?: string
  subject: string
  reason: string
  excerpt: string
  from: string
}
let previewReports: PreviewReport[] = []
const reportListeners = new Set<() => void>()
export function pushPreviewReport(r: PreviewReport) {
  previewReports = [r, ...previewReports]
  reportListeners.forEach((l) => l())
}
export function getPreviewReports() { return previewReports }
export function subscribePreviewReports(l: () => void) {
  reportListeners.add(l)
  return () => { reportListeners.delete(l) }
}

export const REPORT_REASONS = [
  'রক্তের বিনিময়ে টাকার প্রস্তাব',
  'ভুয়া পরিচয় / প্রতারণার সন্দেহ',
  'অপ্রাসঙ্গিক / spam',
  'ভুল বা বিভ্রান্তিকর তথ্য',
  'আপত্তিকর বা অসম্মানজনক আচরণ',
  'অন্য কারণ',
]

export function ReportDialog({ title = 'Report করুন', subject, onClose, onSubmit }: { title?: string; subject: string; onClose: () => void; onSubmit: (reason: string) => void }) {
  const [reason, setReason] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  return (
    <Modal title={title} onClose={onClose}>
      {done ? (
        <div className="py-4 text-center" data-testid="report-done">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><Check className="h-6 w-6" /></span>
          <p className="mt-3 text-base font-bold">Report পাঠানো হয়েছে</p>
          <p className="mt-1 text-sm text-slate-600">কারণ: {reason}</p>
          <p className="mt-1 text-xs text-slate-500">রক্তবন্ধন Admin এটি দেখবেন (শুধু এই preview-তে)। আপনার পরিচয় গোপন থাকবে।</p>
          <button type="button" className={cn(btnPrimary, 'mt-4')} onClick={onClose}>ঠিক আছে</button>
        </div>
      ) : (
        <div>
          <p className="text-sm text-slate-600"><span className="font-semibold text-slate-800">{subject}</span> — কী সমস্যা হয়েছে বেছে নিন:</p>
          <ul className="mt-3 space-y-1">
            {REPORT_REASONS.map((r) => (
              <li key={r}>
                <label className={cn('flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-sm', reason === r ? 'border-red-400 bg-rose-50 font-semibold text-red-700' : 'border-slate-200 hover:bg-slate-50')}>
                  <input type="radio" name="report-reason" checked={reason === r} onChange={() => setReason(r)} className="accent-red-600" />
                  {r}
                </label>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" className={btnSoft} onClick={onClose}>বাতিল</button>
            <button type="button" className={btnPrimary} disabled={!reason} onClick={() => { if (!reason) return; onSubmit(reason); setDone(true) }}>Report পাঠান</button>
          </div>
        </div>
      )}
    </Modal>
  )
}

/* ---------------- share dialog ---------------- */
export function ShareDialog({ title = 'Share করুন', sharerName, sharerAvatar, audience = 'Public', preview, copyLink, onShare, onClose, note, shareLabel = 'এখনই share', allowText = true, blockedReason, messengerTargets, onSendMessenger }: {
  title?: string
  sharerName: string
  sharerAvatar: ReactNode
  audience?: string
  preview?: ReactNode
  copyLink: string
  onShare?: (text: string) => void
  onClose: () => void
  note?: string
  shareLabel?: string
  allowText?: boolean
  blockedReason?: string
  messengerTargets?: { id: string; name: string; avatar: ReactNode }[]
  onSendMessenger?: (targetId: string) => void
}) {
  const [text, setText] = useState('')
  const [copied, setCopied] = useState(false)
  const [msgOpen, setMsgOpen] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)
  return (
    <Modal title={title} onClose={onClose}>
      <div data-testid="share-dialog">
        <div className="flex items-center gap-2.5">
          {sharerAvatar}
          <div>
            <p className="text-sm font-bold">{sharerName}</p>
            <span className="mt-0.5 inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
              {audience === 'Friends' ? <Users className="h-3 w-3" /> : <Globe className="h-3 w-3" />} {audience}
            </span>
          </div>
        </div>
        {allowText && !blockedReason && (
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} placeholder="কিছু লিখুন... (ঐচ্ছিক)" aria-label="Share-এর সাথে নিজের কথা" className={cn(inputCls, 'mt-3 resize-none border-0 text-base')} />
        )}
        {preview && <div className="mt-2 rounded-xl border border-slate-200 p-3">{preview}</div>}
        {blockedReason && <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800">{blockedReason}</p>}
        {note && !blockedReason && <p className="mt-2 text-xs text-slate-500">{note}</p>}
        {messengerTargets && onSendMessenger && !blockedReason && (
          <div className="mt-4 border-t border-slate-100 pt-3" data-testid="share-messenger">
            <button type="button" onClick={() => setMsgOpen((o) => !o)} aria-expanded={msgOpen} className={btnSoft}><Send className="h-4 w-4" /> Messenger-এ পাঠান</button>
            {sentTo && <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-emerald-700"><Check className="h-3.5 w-3.5" /> {sentTo}-কে Messenger-এ পাঠানো হয়েছে (DEMO)</p>}
            {msgOpen && (
              <ul className="mt-2 max-h-52 space-y-0.5 overflow-y-auto rounded-xl border border-slate-200 p-1">
                {messengerTargets.map((t) => (
                  <li key={t.id}>
                    <button type="button" onClick={() => { onSendMessenger(t.id); setSentTo(t.name) }} className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-slate-100">
                      {t.avatar}<span className="min-w-0 flex-1 truncate text-sm font-semibold">{t.name}</span><span className="rounded-md bg-rose-50 px-2 py-0.5 text-xs font-semibold text-red-700">পাঠান</span>
                    </button>
                  </li>
                ))}
                {messengerTargets.length === 0 && <li className="px-2 py-3 text-center text-xs text-slate-500">পাঠানোর মতো কোনো chat নেই।</li>}
              </ul>
            )}
          </div>
        )}
        <div className="mt-4 border-t border-slate-100 pt-3">
          <p className="mb-2 text-xs font-semibold text-slate-500">অথবা</p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={btnSoft}
              onClick={async () => { await copyText(copyLink); setCopied(true) }}
            >
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Link2 className="h-4 w-4" />} {copied ? 'Link copy হয়েছে' : 'Link copy করুন'}
            </button>
            <span className="min-w-0 flex-1 truncate rounded-lg bg-slate-50 px-2 py-1.5 font-mono text-[11px] text-slate-500">{copyLink}</span>
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" className={btnSoft} onClick={onClose}>বন্ধ করুন</button>
          {onShare && !blockedReason && (
            <button type="button" className={btnPrimary} onClick={() => { onShare(text.trim()); onClose() }}><Share2 className="h-4 w-4" /> {shareLabel}</button>
          )}
        </div>
      </div>
    </Modal>
  )
}

/* ---------------- profile / cover photo change ---------------- */
export function PhotoChangeDialog({ title, current, kind, onSave, onRemove, onClose }: { title: string; current?: string; kind: 'avatar' | 'cover'; onSave: (url: string) => void; onRemove?: () => void; onClose: () => void }) {
  const [picked, setPicked] = useState<string | undefined>(undefined)
  const shown = picked ?? current
  return (
    <Modal title={title} onClose={onClose}>
      <div className="flex flex-col items-center" data-testid="photo-dialog">
        {kind === 'avatar' ? (
          <div className="flex h-44 w-44 items-center justify-center overflow-hidden rounded-full bg-slate-100 ring-4 ring-rose-50">
            {shown ? <img src={shown} alt="Profile ছবির preview" className="h-full w-full object-cover" /> : <Camera className="h-10 w-10 text-slate-400" />}
          </div>
        ) : (
          <div className="flex h-40 w-full items-center justify-center overflow-hidden rounded-xl bg-slate-100">
            {shown ? <img src={shown} alt="Cover ছবির preview" className="h-full w-full object-cover" /> : <Camera className="h-10 w-10 text-slate-400" />}
          </div>
        )}
        <p className="mt-3 text-xs text-slate-500">ছবি শুধু এই preview-তে থাকবে; কোথাও upload বা সংরক্ষণ হয় না।</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <ImageFileButton label={shown ? 'অন্য ছবি বাছুন' : 'কম্পিউটার থেকে ছবি বাছুন'} onPick={setPicked} className={btnSoft} />
          {current && onRemove && !picked && <button type="button" className={btnSoft} onClick={() => { onRemove(); onClose() }}>ছবি সরান</button>}
        </div>
        <div className="mt-4 flex w-full justify-end gap-2">
          <button type="button" className={btnSoft} onClick={onClose}>বাতিল</button>
          <button type="button" className={btnPrimary} disabled={!picked} onClick={() => { if (picked) onSave(picked); onClose() }}>সংরক্ষণ</button>
        </div>
      </div>
    </Modal>
  )
}

/* ---------------- comments (reply, react, edit, delete, sort, see more) ---------------- */
export interface ThreadComment {
  id: string
  author: string
  authorId?: string
  mine: boolean
  text: string
  time: string
  likes?: number
  liked?: boolean
  myReaction?: ReactionKey | null
  edited?: boolean
  replies?: ThreadComment[]
}

export function countComments(list: ThreadComment[]): number {
  return list.reduce((n, c) => n + 1 + countComments(c.replies ?? []), 0)
}

type Target = { id: string; author: string; rootId: string } | null
type SortKey = 'relevant' | 'newest' | 'all'

function CommentItem({ c, depth, rootId, avatar, onReply, onLike, onReact, onEdit, onDelete, onReport, onHide, renderAuthor, readOnly }: {
  c: ThreadComment
  depth: number
  rootId: string
  avatar: (c: ThreadComment, size: number) => ReactNode
  onReply: (t: Target) => void
  onLike: (id: string) => void
  onReact?: (id: string, r: ReactionKey | null) => void
  onEdit: (id: string, text: string) => void
  onDelete: (id: string) => void
  onReport?: (c: ThreadComment) => void
  onHide?: (id: string) => void
  renderAuthor?: (c: ThreadComment, node: ReactNode, kind: 'avatar' | 'name') => ReactNode
  readOnly?: boolean
}) {
  const [menu, setMenu] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editText, setEditText] = useState(c.text)
  const [reportOpen, setReportOpen] = useState(false)
  const menuRef = useDismiss(menu, () => setMenu(false))
  const size = depth === 0 ? 32 : 26
  const current: ReactionKey | null = c.myReaction !== undefined ? c.myReaction : c.liked ? 'like' : null
  const wrap = (node: ReactNode, kind: 'avatar' | 'name') => (renderAuthor ? renderAuthor(c, node, kind) : node)
  const showOtherMenu = !c.mine && !readOnly && Boolean(onReport || onHide)
  return (
    <li className="flex items-start gap-2" data-testid={depth === 0 ? 'comment' : 'comment-reply'}>
      {wrap(avatar(c, size), 'avatar')}
      <div className="min-w-0 flex-1">
        <div className="group/cm flex items-start gap-1">
          {editing ? (
            <form
              className="flex min-w-0 flex-1 items-center gap-1"
              onSubmit={(e) => { e.preventDefault(); if (editText.trim()) onEdit(c.id, editText.trim()); setEditing(false) }}
            >
              <input autoFocus value={editText} onChange={(e) => setEditText(e.target.value)} aria-label="Comment সম্পাদনা" onKeyDown={(e) => { if (e.key === 'Escape') setEditing(false) }} className="h-8 min-w-0 flex-1 rounded-full bg-slate-100 px-3 text-sm outline-none ring-1 ring-red-200" />
              <button type="submit" className="text-xs font-semibold text-red-600">সংরক্ষণ</button>
            </form>
          ) : (
            <div className="relative inline-block max-w-full rounded-2xl bg-slate-100 px-3 py-1.5">
              <p className="text-xs font-bold text-slate-900">{wrap(c.author, 'name')}</p>
              <p className="break-words text-sm text-slate-800">{c.text}</p>
              {(c.likes ?? 0) > 0 && (
                <span className="absolute -bottom-2 -right-2 inline-flex items-center gap-0.5 rounded-full bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 shadow ring-1 ring-slate-100" data-testid="comment-reaction-count">{current && current !== 'like' ? REACTION_EMOJI[current] : '👍'}{current && current !== 'like' && (c.likes ?? 0) > 1 ? ' 👍' : ''} {c.likes}</span>
              )}
            </div>
          )}
          {c.mine && !editing && (
            <div className="relative shrink-0" ref={menuRef}>
              <button type="button" aria-label="Comment অপশন" onClick={() => setMenu((m) => !m)} className="mt-1 flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100"><MoreHorizontal className="h-4 w-4" /></button>
              {menu && (
                <div role="menu" className="absolute right-0 z-20 mt-1 w-32 rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
                  <button type="button" role="menuitem" onClick={() => { setEditing(true); setEditText(c.text); setMenu(false) }} className="block w-full rounded-lg px-3 py-1.5 text-left text-sm hover:bg-slate-100">Edit</button>
                  <button type="button" role="menuitem" onClick={() => { onDelete(c.id); setMenu(false) }} className="block w-full rounded-lg px-3 py-1.5 text-left text-sm text-red-600 hover:bg-slate-100">Delete</button>
                </div>
              )}
            </div>
          )}
          {showOtherMenu && !editing && (
            <div className="relative shrink-0" ref={menuRef}>
              <button type="button" aria-label="অন্যের comment-এর অপশন" onClick={() => setMenu((m) => !m)} className="mt-1 flex h-7 w-7 items-center justify-center rounded-full text-slate-400 opacity-100 hover:bg-slate-100 sm:opacity-0 sm:group-hover/cm:opacity-100 sm:focus:opacity-100"><MoreHorizontal className="h-4 w-4" /></button>
              {menu && (
                <div role="menu" className="absolute right-0 z-20 mt-1 w-44 rounded-xl border border-slate-200 bg-white p-1 shadow-lg" data-testid="other-comment-menu">
                  {onHide && <button type="button" role="menuitem" onClick={() => { onHide(c.id); setMenu(false) }} className="block w-full rounded-lg px-3 py-1.5 text-left text-sm hover:bg-slate-100">Hide comment</button>}
                  {onReport && <button type="button" role="menuitem" onClick={() => { setReportOpen(true); setMenu(false) }} className="block w-full rounded-lg px-3 py-1.5 text-left text-sm text-red-600 hover:bg-slate-100">Report comment</button>}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="mt-0.5 flex items-center gap-3 pl-3 text-[11px] font-semibold text-slate-500">
          {!readOnly && (onReact
            ? <ReactionButton variant="comment" current={current} onReact={(r) => onReact(c.id, r)} />
            : <button type="button" onClick={() => onLike(c.id)} className={cn('hover:underline', c.liked && 'text-red-600')}>{c.liked ? 'Liked' : 'Like'}</button>)}
          {!readOnly && <button type="button" onClick={() => onReply({ id: c.id, author: c.author, rootId })} className="hover:underline">Reply</button>}
          <span className="font-normal">{c.time}{c.edited && ' · সম্পাদিত'}</span>
        </div>
        {(c.replies?.length ?? 0) > 0 && (
          <ul className="mt-2 space-y-2 border-l-2 border-slate-100 pl-2">
            {c.replies!.map((r) => (
              <CommentItem key={r.id} c={r} depth={depth + 1} rootId={rootId} avatar={avatar} onReply={onReply} onLike={onLike} onReact={onReact} onEdit={onEdit} onDelete={onDelete} onReport={onReport} onHide={onHide} renderAuthor={renderAuthor} readOnly={readOnly} />
            ))}
          </ul>
        )}
      </div>
      {reportOpen && onReport && (
        <ReportDialog
          title="Comment report করুন"
          subject={`${c.author}-এর comment`}
          onClose={() => setReportOpen(false)}
          onSubmit={() => onReport(c)}
        />
      )}
    </li>
  )
}

const REACTION_EMOJI: Record<ReactionKey, string> = { like: '👍', love: '❤️', care: '🤲', wow: '😮', sad: '😢' }
const PAGE_SIZE = 3

export function CommentThread({ comments, avatar, composerAvatar, onAdd, onReply, onLike, onReact, onEdit, onDelete, onReport, onHide, renderAuthor, focusSignal, readOnly }: {
  comments: ThreadComment[]
  avatar: (c: ThreadComment, size: number) => ReactNode
  composerAvatar?: ReactNode
  onAdd: (text: string) => void
  onReply: (parentId: string, text: string) => void
  onLike: (id: string) => void
  onReact?: (id: string, r: ReactionKey | null) => void
  onEdit: (id: string, text: string) => void
  onDelete: (id: string) => void
  onReport?: (c: ThreadComment) => void
  onHide?: (id: string) => void
  renderAuthor?: (c: ThreadComment, node: ReactNode, kind: 'avatar' | 'name') => ReactNode
  /** বাড়লে comment লেখার জায়গায় focus যায় */
  focusSignal?: number
  readOnly?: boolean
}) {
  const [text, setText] = useState('')
  const [replyTo, setReplyTo] = useState<Target>(null)
  const [sort, setSort] = useState<SortKey>('relevant')
  const [sortOpen, setSortOpen] = useState(false)
  const [limit, setLimit] = useState(PAGE_SIZE)
  const inputRef = useRef<HTMLInputElement>(null)
  const sortRef = useDismiss(sortOpen, () => setSortOpen(false))

  useEffect(() => {
    if (focusSignal) setTimeout(() => inputRef.current?.focus(), 30)
  }, [focusSignal])

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    if (replyTo) onReply(replyTo.id, text.trim())
    else onAdd(text.trim())
    setText('')
    setReplyTo(null)
    setLimit((l) => Math.max(l, comments.length + 1))
  }

  const sorted = sort === 'newest' ? [...comments].reverse()
    : sort === 'relevant' ? [...comments].sort((a, b) => ((b.likes ?? 0) + (b.replies?.length ?? 0)) - ((a.likes ?? 0) + (a.replies?.length ?? 0)))
      : comments
  const shown = sort === 'all' ? sorted : sorted.slice(0, limit)
  const sortLabel: Record<SortKey, string> = { relevant: 'সবচেয়ে প্রাসঙ্গিক', newest: 'নতুন', all: 'সব comment' }

  return (
    <div className="border-t border-slate-100 px-3 py-3 sm:px-4" data-testid="comment-thread">
      {comments.length > 1 && (
        <div className="relative mb-2 flex justify-start" ref={sortRef}>
          <button type="button" aria-haspopup="menu" aria-expanded={sortOpen} onClick={() => setSortOpen((o) => !o)} className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-semibold text-slate-600 hover:bg-slate-100" data-testid="comment-sort">
            {sortLabel[sort]} <ChevronDownSmall />
          </button>
          {sortOpen && (
            <div role="menu" className="absolute left-0 top-full z-20 mt-1 w-60 rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
              {(['relevant', 'newest', 'all'] as SortKey[]).map((k) => (
                <button key={k} type="button" role="menuitem" onClick={() => { setSort(k); setSortOpen(false); setLimit(PAGE_SIZE) }} className="block w-full rounded-lg px-3 py-1.5 text-left text-sm hover:bg-slate-100">
                  <span className="font-semibold">{sortLabel[k]}</span>
                  <span className="block text-[11px] text-slate-500">{k === 'relevant' ? 'বন্ধু ও বেশি react পাওয়া comment আগে' : k === 'newest' ? 'নতুন comment আগে' : 'সব comment সময় অনুযায়ী'}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      <ul className="space-y-3">
        {shown.map((c) => (
          <CommentItem
            key={c.id}
            c={c}
            depth={0}
            rootId={c.id}
            avatar={avatar}
            onReply={(t) => { setReplyTo(t); setTimeout(() => inputRef.current?.focus(), 0) }}
            onLike={onLike}
            onReact={onReact}
            onEdit={onEdit}
            onDelete={onDelete}
            onReport={onReport}
            onHide={onHide}
            renderAuthor={renderAuthor}
            readOnly={readOnly}
          />
        ))}
        {comments.length === 0 && <li className="text-xs text-slate-500">এখনো কোনো comment নেই।</li>}
      </ul>
      {sort !== 'all' && sorted.length > limit && (
        <button type="button" onClick={() => setLimit((l) => l + PAGE_SIZE + 2)} className="mt-2 text-xs font-semibold text-slate-600 hover:underline" data-testid="view-more-comments">View more comments</button>
      )}
      {!readOnly && (
        <form onSubmit={submit} className="mt-3 flex items-start gap-2">
          {composerAvatar}
          <div className="min-w-0 flex-1">
            {replyTo && (
              <p className="mb-1 flex items-center gap-1 pl-2 text-[11px] text-slate-500">
                <span><span className="font-semibold text-slate-700">{replyTo.author}</span>-কে reply দিচ্ছেন</span>
                <button type="button" aria-label="Reply বাতিল" onClick={() => setReplyTo(null)} className="rounded-full p-0.5 hover:bg-slate-100"><X className="h-3 w-3" /></button>
              </p>
            )}
            <div className="flex items-center gap-1 rounded-full bg-slate-100 pr-1 focus-within:ring-2 focus-within:ring-red-200">
              <input
                ref={inputRef}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={replyTo ? 'Reply লিখুন...' : 'Comment লিখুন...'}
                aria-label={replyTo ? 'Reply লিখুন' : 'Comment লিখুন'}
                className="h-9 min-w-0 flex-1 rounded-full bg-transparent px-3 text-sm outline-none"
              />
              <EmojiPickerButton label="Comment-এ emoji" onPick={(e) => { setText(text + e); inputRef.current?.focus() }} className="flex h-8 w-8 items-center justify-center rounded-full text-base hover:bg-slate-200" />
              <button type="submit" aria-label="Comment পাঠান" className="flex h-8 w-8 items-center justify-center rounded-full text-red-600 hover:bg-rose-50"><Send className="h-4 w-4" /></button>
            </div>
          </div>
        </form>
      )}
    </div>
  )
}

function ChevronDownSmall() {
  return <svg aria-hidden viewBox="0 0 20 20" className="h-3.5 w-3.5 fill-current"><path d="M5.5 7.5 10 12l4.5-4.5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
}

export { ConfirmDialog }

const STORY_REACTIONS = ['👍', '❤️', '🤲', '😮']

export function StoryFooter({ mine, authorName, reaction, onReact, onReply }: { mine: boolean; authorName: string; reaction?: string; onReact: (emoji: string) => void; onReply: (text: string) => void }) {
  const [text, setText] = useState('')
  const [burst, setBurst] = useState<string | null>(null)
  if (mine) return <p className="text-center text-xs text-white/80">এটি আপনার story।</p>
  return (
    <div className="space-y-2" data-testid="story-footer">
      {burst && <p className="animate-pulse text-center text-3xl">{burst}</p>}
      <div className="flex items-center gap-2">
        <form
          className="flex min-w-0 flex-1 items-center gap-1 rounded-full border border-white/60 bg-white/10 pl-3 pr-1"
          onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; onReply(text.trim()); setText('') }}
        >
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder={`${authorName}-কে reply...`} aria-label="Story-তে reply" className="h-9 min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/70" />
          <button type="submit" aria-label="Story reply পাঠান" disabled={!text.trim()} className="flex h-8 w-8 items-center justify-center rounded-full text-white disabled:opacity-40"><Send className="h-4 w-4" /></button>
        </form>
        <div className="flex shrink-0 items-center gap-0.5">
          {STORY_REACTIONS.map((e) => (
            <button
              key={e}
              type="button"
              aria-label={`Story reaction ${e}`}
              onClick={() => { onReact(e); setBurst(e); setTimeout(() => setBurst(null), 900) }}
              className={cn('flex h-8 w-8 items-center justify-center rounded-full text-lg transition hover:scale-125 hover:bg-white/20', reaction === e && 'bg-white/30 ring-2 ring-white')}
            >
              {e}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
