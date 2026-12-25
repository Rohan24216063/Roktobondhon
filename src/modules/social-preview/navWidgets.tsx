/* Navbar-এর Search typeahead, Messenger dropdown ও Notification dropdown (সব user type-এর জন্য)। */
import { useCallback, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Bell, Clock, Droplets, MessageCircle, PenSquare, Search, X } from 'lucide-react'
import { FilterTabs } from './smallBits'
import { cn } from './ui'
import { useDismiss } from './interactions'

export interface SuggestItem {
  key: string
  group: 'মানুষ' | 'Hospital' | 'Organization' | 'Admin'
  title: string
  subtitle: string
  to: string
  avatar: ReactNode
}

const GROUP_ORDER: SuggestItem['group'][] = ['মানুষ', 'Hospital', 'Organization', 'Admin']

export function SearchTypeahead({ base, compact, items, recent, addRecent, removeRecent, isBlockedQuery }: {
  base: string
  compact?: boolean
  items: SuggestItem[]
  recent: string[]
  addRecent: (q: string) => void
  removeRecent: (q: string) => void
  isBlockedQuery?: (q: string) => boolean
}) {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [q, setQ] = useState(location.pathname.endsWith('/search') ? params.get('q') ?? '' : '')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const close = useCallback(() => setOpen(false), [])
  const ref = useDismiss(open, close)
  const query = q.trim()

  function goAll(text: string) {
    const t = text.trim()
    if (t) addRecent(t)
    setOpen(false)
    navigate(`${base}/search?q=${encodeURIComponent(t)}`)
  }
  function submit(e: FormEvent) {
    e.preventDefault()
    goAll(q)
  }

  const blocked = Boolean(query && isBlockedQuery?.(query))
  const matches = query && !blocked ? items.filter((i) => i.title.toLowerCase().includes(query.toLowerCase())) : []
  const groups = GROUP_ORDER.map((g) => ({ g, list: matches.filter((m) => m.group === g).slice(0, 3) })).filter((x) => x.list.length > 0)
  const flat = groups.flatMap((x) => x.list)
  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open) return
    const n = flat.length
    if (e.key === 'ArrowDown' && n > 0) { e.preventDefault(); setActive((a) => (a + 1) % n) }
    else if (e.key === 'ArrowUp' && n > 0) { e.preventDefault(); setActive((a) => (a <= 0 ? n - 1 : a - 1)) }
    else if (e.key === 'Enter' && active >= 0 && flat[active]) {
      e.preventDefault()
      addRecent(query)
      setOpen(false)
      navigate(flat[active].to)
    }
  }

  return (
    <div ref={ref} className={cn('relative min-w-0 flex-1', compact ? '' : 'max-w-[260px]')}>
      <form onSubmit={submit} role="search" className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(-1) }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          aria-activedescendant={active >= 0 && flat[active] ? 'sg-' + flat[active].key : undefined}
          placeholder={compact ? 'Search' : 'Search (নাম দিয়ে)'}
          aria-label="Search"
          aria-expanded={open}
          autoComplete="off"
          className="h-10 w-full rounded-full bg-slate-100 pl-9 pr-3 text-sm text-slate-800 outline-none placeholder:text-slate-500 focus:bg-white focus:ring-2 focus:ring-red-200"
        />
      </form>
      {open && (
        <div data-testid="search-typeahead" className={cn('absolute top-full z-50 mt-1.5 max-h-[70vh] overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl', compact ? 'left-0 w-[min(92vw,340px)]' : 'left-0 w-[340px]')}>
          {!query ? (
            <>
              <p className="px-2 py-1 text-xs font-bold text-slate-500">সাম্প্রতিক Search</p>
              {recent.length === 0 && <p className="px-2 py-2 text-sm text-slate-400">কোনো সাম্প্রতিক Search নেই।</p>}
              <ul>
                {recent.map((r) => (
                  <li key={r} className="flex items-center gap-1">
                    <button type="button" onClick={() => goAll(r)} className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 py-2 text-left text-sm hover:bg-slate-100">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500"><Clock className="h-4 w-4" /></span>
                      <span className="truncate font-medium">{r}</span>
                    </button>
                    <button type="button" aria-label={`${r} সাম্প্রতিক থেকে সরান`} onClick={() => removeRecent(r)} className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100"><X className="h-4 w-4" /></button>
                  </li>
                ))}
              </ul>
            </>
          ) : blocked ? (
            <p className="px-2 py-3 text-sm text-slate-500">Search শুধু নাম দিয়ে করা যায়; phone নম্বর বা email দিয়ে খোঁজা যায় না।</p>
          ) : (
            <>
              <button type="button" onClick={() => goAll(query)} className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-sm hover:bg-slate-100">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500"><Search className="h-4 w-4" /></span>
                <span className="truncate"><span className="font-semibold">{query}</span> খুঁজুন</span>
              </button>
              {groups.map(({ g, list }) => (
                <div key={g}>
                  <p className="px-2 pb-0.5 pt-2 text-xs font-bold text-slate-500">{g}</p>
                  <ul>
                    {list.map((m) => (
                      <li key={m.key}>
                        <Link id={'sg-' + m.key} to={m.to} data-active={flat[active]?.key === m.key ? 'true' : undefined} onMouseEnter={() => setActive(flat.findIndex((f) => f.key === m.key))} onClick={() => { addRecent(query); setOpen(false) }} className={cn('flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-slate-100', flat[active]?.key === m.key && 'bg-rose-50 ring-1 ring-red-200')}>
                          {m.avatar}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-slate-900">{m.title}</span>
                            <span className="block truncate text-xs text-slate-500">{m.subtitle}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              {matches.length === 0 && <p className="px-2 py-2 text-sm text-slate-500">মিলে এমন নাম পাওয়া যায়নি।</p>}
            </>
          )}
          {!(query && blocked) && (
            <button type="button" onClick={() => goAll(query)} className="mt-1 block w-full rounded-lg px-2 py-2 text-center text-sm font-semibold text-red-600 hover:bg-rose-50">সব ফলাফল দেখুন</button>
          )}
        </div>
      )}
    </div>
  )
}

function IconButton({ label, icon: Icon, count, active, onClick }: { label: string; icon: typeof Bell; count?: number; active: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} title={label} aria-expanded={active} onClick={onClick} className={cn('relative flex h-10 w-10 items-center justify-center rounded-full transition', active ? 'bg-rose-100 text-red-600' : 'bg-slate-100 text-slate-700 hover:bg-slate-200')}>
      <Icon className="h-5 w-5" />
      {count ? <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{count}</span> : null}
    </button>
  )
}

const PANEL = 'absolute right-0 top-full z-50 mt-2 w-[min(92vw,360px)] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl max-lg:fixed max-lg:left-2 max-lg:right-2 max-lg:top-auto max-lg:w-auto'

export interface ChatRow { id: string; name: string; avatar: ReactNode; preview: string; time: string; unread: boolean; tag?: string }

export function MessengerDropdown({ to, rows, count, onOpenChat, onNewMessage }: { to: string; rows: ChatRow[]; count: number; onOpenChat: (id: string) => void; onNewMessage?: () => void }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const close = useCallback(() => setOpen(false), [])
  const ref = useDismiss(open, close)
  const shown = q.trim() ? rows.filter((r) => r.name.includes(q.trim())) : rows
  return (
    <div className="relative" ref={ref}>
      <IconButton label="Messenger" icon={MessageCircle} count={count} active={open} onClick={() => setOpen((o) => !o)} />
      {open && (
        <div className={PANEL} data-testid="messenger-dropdown" role="dialog" aria-label="Messenger">
          <div className="flex items-center justify-between px-4 pt-3">
            <p className="text-xl font-bold">Chats</p>
            <span className="flex items-center gap-1.5">
              <span className="rounded-md border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">DEMO</span>
              {onNewMessage && <button type="button" aria-label="New message" title="New message" onClick={() => { setOpen(false); onNewMessage() }} className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"><PenSquare className="h-4 w-4" /></button>}
            </span>
          </div>
          <div className="relative mx-3 mt-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Messenger-এ খুঁজুন" aria-label="Messenger-এ খুঁজুন" className="h-9 w-full rounded-full bg-slate-100 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-red-200" />
          </div>
          <ul className="max-h-[60vh] overflow-y-auto p-2">
            {shown.map((r) => (
              <li key={r.id}>
                <button type="button" onClick={() => { setOpen(false); onOpenChat(r.id) }} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-slate-100">
                  {r.avatar}
                  <span className="min-w-0 flex-1">
                    <span className={cn('block truncate text-sm', r.unread ? 'font-bold text-slate-900' : 'font-semibold text-slate-800')}>{r.name}</span>
                    <span className={cn('block truncate text-xs', r.unread ? 'font-semibold text-slate-800' : 'text-slate-500')}>{r.preview}{r.time && ` · ${r.time}`}</span>
                  </span>
                  {r.unread && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-red-600" />}
                </button>
              </li>
            ))}
            {shown.length === 0 && <li className="px-3 py-6 text-center text-sm text-slate-500">কোনো chat নেই।</li>}
          </ul>
          <Link to={to} onClick={() => setOpen(false)} className="block border-t border-slate-100 py-2.5 text-center text-sm font-semibold text-red-600 hover:bg-rose-50">সব দেখুন</Link>
        </div>
      )}
    </div>
  )
}

export interface NotifRow { id: string; text: string; time: string; read: boolean; link?: string; icon?: ReactNode }

export function NotificationDropdown({ to, rows, count, onOpen, onMarkAll, renderMenu }: { to: string; rows: NotifRow[]; count: number; onOpen: (n: NotifRow) => void; onMarkAll: () => void; renderMenu?: (n: NotifRow) => ReactNode }) {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<'all' | 'unread'>('all')
  const close = useCallback(() => setOpen(false), [])
  const ref = useDismiss(open, close)
  const shown = tab === 'unread' ? rows.filter((n) => !n.read) : rows
  return (
    <div className="relative" ref={ref}>
      <IconButton label="Notification" icon={Bell} count={count} active={open} onClick={() => setOpen((o) => !o)} />
      {open && (
        <div className={PANEL} data-testid="notification-dropdown" role="dialog" aria-label="Notifications">
          <div className="flex items-center justify-between px-4 pt-3">
            <p className="text-xl font-bold">Notifications</p>
            <button type="button" onClick={onMarkAll} className="text-xs font-semibold text-red-600 hover:underline">সব পড়া হয়েছে চিহ্নিত করুন</button>
          </div>
          <div className="px-4 pt-2"><FilterTabs value={tab} onChange={setTab} tabs={[{ key: 'all', label: 'সব' }, { key: 'unread', label: 'না পড়া' }]} /></div>
          <ul className="max-h-[60vh] overflow-y-auto p-2">
            {shown.map((n) => (
              <li key={n.id} className="flex items-start gap-0.5">
                <button type="button" onClick={() => { setOpen(false); onOpen(n) }} className={cn('flex min-w-0 flex-1 items-start gap-3 rounded-lg px-2 py-2 text-left hover:bg-slate-100', !n.read && 'bg-rose-50/70')}>
                  <span className={cn('mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full', !n.read ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-500')}>{n.icon ?? <Bell className="h-5 w-5" />}</span>
                  <span className="min-w-0 flex-1">
                    <span className={cn('block text-sm leading-snug', !n.read ? 'font-semibold text-slate-900' : 'text-slate-700')}>{n.text}</span>
                    <span className={cn('mt-0.5 block text-xs', !n.read ? 'font-semibold text-red-600' : 'text-slate-500')}>{n.time}</span>
                  </span>
                  {!n.read && <span className="mt-4 h-2.5 w-2.5 shrink-0 rounded-full bg-red-600" />}
                </button>
                {renderMenu && <span className="pt-3">{renderMenu(n)}</span>}
              </li>
            ))}
            {shown.length === 0 && <li className="px-3 py-6 text-center text-sm text-slate-500">{tab === 'unread' ? 'কোনো না পড়া notification নেই।' : 'কোনো notification নেই।'}</li>}
          </ul>
          <Link to={to} onClick={() => setOpen(false)} className="block border-t border-slate-100 py-2.5 text-center text-sm font-semibold text-red-600 hover:bg-rose-50">সব দেখুন</Link>
        </div>
      )}
    </div>
  )
}

export { Droplets }
