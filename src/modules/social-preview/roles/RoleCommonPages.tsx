import { useHashHighlight } from '../smallBits'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  Archive, ArchiveRestore, ArrowLeft, Ban, Bell, BellOff, Building2, CalendarDays, CheckCheck, CircleDot, Droplets, Eye, Flag, Image as ImageIcon,
  Info, Lock, MessageCircle, Settings, MoreHorizontal, MoreVertical, PenSquare, Search, Send, ShieldAlert, Trash2, Users, X,
} from 'lucide-react'
import { FilterTabs, NotifMenu, PhotoViewer, SettingsDialog } from '../smallBits'
import { useDismiss } from '../interactions'
import { ChatInfo } from '../public/MessengerPage'
import { bn } from '../demoData'
import { AntiBrokerNote, BloodBadge, Card, DemoBadge, Modal, VerifiedMark, btnPrimary, btnSoft, cn } from '../ui'
import { useRole } from './roleStore'
import { PageTitle, ROLE_BASE, RoleAvatar, RoleEntityAvatar, StatusPill } from './RoleLayout'
import { RolePostCard } from './RolePostCard'
import type { RChat } from './roleData'
import { ReportDialog } from '../interactions'
import { Composer, MessageBubble, TypingIndicator, hasMoney, messagePreview, tabsRowCls, type MsgView } from '../messengerBits'


/* ================= Messenger ================= */

type Tab = { key: string; label: string; match: (c: RChat) => boolean }

export function RoleMessengerPage() {
  const s = useRole()
  const [params, setParams] = useSearchParams()
  const tabs: Tab[] = s.role === 'hospital'
    ? [{ key: 'all', label: 'সব chat', match: () => true }, { key: 'donor', label: 'Donor', match: (c) => c.category === 'donor' }, { key: 'public', label: 'Public user', match: (c) => c.category === 'public' }, { key: 'org', label: 'Organization', match: (c) => c.category === 'org' }]
    : s.role === 'organization'
      ? [{ key: 'all', label: 'সব chat', match: () => true }, { key: 'hospital', label: 'Hospital', match: (c) => c.category === 'hospital' }, { key: 'public', label: 'Public / সদস্য', match: (c) => c.category === 'public' || c.category === 'donor' }, { key: 'org', label: 'Organization', match: (c) => c.category === 'org' }]
      : [{ key: 'all', label: 'সব chat', match: () => true }, { key: 'reported', label: 'Report করা অংশ', match: (c) => Boolean(c.reportedOnly) }]
  const [tab, setTab] = useState('all')
  const [q, setQ] = useState('')
  const [text, setText] = useState('')
  const [menu, setMenu] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [replyTo, setReplyTo] = useState<MsgView | null>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const [newMsg, setNewMsg] = useState(false)
  const [listMenu, setListMenu] = useState<string | null>(null)
  const [infoOpen, setInfoOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [chatQ, setChatQ] = useState('')
  const [viewer, setViewer] = useState<string | null>(null)
  const [showArchived, setShowArchived] = useState(false)
  const menuRef = useDismiss(menu, () => setMenu(false))
  const listMenuRef = useDismiss(listMenu !== null, () => setListMenu(null))

  const nameOf = (c: RChat) => s.nameOf(c.withType, c.withId)
  const selected = s.chats.find((c) => c.id === params.get('chat'))
  const activeTab = tabs.find((t) => t.key === tab) ?? tabs[0]
  const list = useMemo(() => s.chats.filter((c) => Boolean(c.archived) === showArchived && activeTab.match(c) && (nameOf(c).includes(q.trim()) || (c.requestCode ?? '').toLowerCase().includes(q.trim().toLowerCase()))), [s.chats, activeTab, q, showArchived]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (selected && selected.unread > 0) s.markChatRead(selected.id)
    endRef.current?.scrollIntoView?.({ block: 'nearest' })
  }, [selected?.id, selected?.messages.length]) // eslint-disable-line react-hooks/exhaustive-deps

  const draftMoney = hasMoney(text)
  const isBlocked = (c: RChat) => Boolean(c.blocked) || s.blockedChats.includes(c.id)
  const chatLink = (c: RChat) => {
    const b = ROLE_BASE[s.role]
    if (c.withType === 'admin') return '/social-preview/admin/official'
    if (c.withType === 'page') return c.withId === s.selfPageId ? b + '/page' : b + '/pages/' + c.withId
    return b + '/people/' + c.withId
  }
  const toView = (m: RChat['messages'][number]): MsgView => ({ id: m.id, mine: m.fromSelf, text: m.text, time: m.time, image: m.image, reaction: m.reaction, replyTo: m.replyTo, unsent: m.unsent, seen: m.seen })

  return (
    <div className="grid h-[calc(100dvh-160px)] min-h-[480px] grid-cols-1 bg-white sm:h-[calc(100dvh-134px)] lg:h-[calc(100dvh-92px)] lg:grid-cols-[340px_1fr]" data-testid="role-messenger">
      <aside className={cn('flex min-h-0 flex-col border-r border-slate-200', selected && 'hidden lg:flex')}>
        <div className="flex items-center gap-2 px-4 pt-4"><h1 className="text-2xl font-bold">Chats</h1><DemoBadge />{s.role !== 'admin' && <button type="button" aria-label="New message" title="New message" onClick={() => setNewMsg(true)} className="ml-auto flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"><PenSquare className="h-[18px] w-[18px]" /></button>}</div>
        {s.role === 'admin' && <p className="mx-4 mt-2 flex items-start gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-600"><Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Admin শুধু official যোগাযোগ করেন। ব্যক্তিগত chat পড়া হয় না; শুধু Report করা অংশ দেখা যায়।</p>}
        <div className="relative mx-4 mt-3">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chat খুঁজুন (নাম বা request code)" className="h-10 w-full rounded-full bg-slate-100 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-red-200" />
        </div>
        <div className={tabsRowCls}>
          {tabs.map((t) => <button key={t.key} type="button" onClick={() => setTab(t.key)} className={cn('shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold', tab === t.key ? 'bg-rose-100 text-red-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200')}>{t.label}</button>)}
        </div>
        <div className="flex gap-1 px-3 pb-2">
          <button type="button" onClick={() => setShowArchived(false)} className={cn('rounded-full px-3 py-1 text-xs font-semibold', !showArchived ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600')}>Inbox</button>
          <button type="button" onClick={() => setShowArchived(true)} className={cn('rounded-full px-3 py-1 text-xs font-semibold', showArchived ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600')}>Archived{s.chats.some((c) => c.archived) ? ' (' + bn(s.chats.filter((c) => c.archived).length) + ')' : ''}</button>
        </div>
        <ul className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
          {list.map((c) => {
            const last = c.messages[c.messages.length - 1]
            return (
              <li key={c.id} className="group/chat relative">
                <button type="button" onClick={() => setParams({ chat: c.id })} className={cn('flex w-full items-center gap-3 rounded-xl px-2 py-2 pr-10 text-left hover:bg-slate-100', selected?.id === c.id && 'bg-rose-50')} data-testid="chat-list-item">
                  <RoleEntityAvatar type={c.withType} id={c.withId} size={52} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold">{nameOf(c)}</span>
                    <span className={cn('block truncate text-xs', c.unread ? 'font-semibold text-slate-800' : 'text-slate-500')}>{isBlocked(c) ? 'Block করা' : last ? `${last.fromSelf ? 'আপনি: ' : ''}${messagePreview(last)}` : 'নতুন chat'}</span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-400">
                      {c.requestCode && <span className="inline-flex items-center gap-0.5 rounded bg-rose-50 px-1 font-semibold text-red-600"><Droplets className="h-3 w-3" />{c.requestCode}</span>}
                      {c.reportedOnly && <span className="rounded bg-amber-50 px-1 font-semibold text-amber-700">Report করা অংশ</span>}
                      {c.muted && <BellOff className="h-3 w-3" />}
                      <span>{last?.time}</span>
                    </span>
                  </span>
                  {c.unread > 0 && <span className="h-3 w-3 shrink-0 rounded-full bg-red-600" />}
                </button>
                <div className="absolute right-1.5 top-1/2 -translate-y-1/2" ref={listMenu === c.id ? listMenuRef : undefined}>
                  <button type="button" aria-label={nameOf(c) + ' — chat অপশন'} aria-haspopup="menu" onClick={(e) => { e.stopPropagation(); setListMenu(listMenu === c.id ? null : c.id) }} className={cn('flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-600 shadow ring-1 ring-slate-200 hover:bg-slate-100 lg:opacity-0 lg:group-hover/chat:opacity-100 lg:focus:opacity-100', listMenu === c.id && 'lg:opacity-100')}><MoreHorizontal className="h-4 w-4" /></button>
                  {listMenu === c.id && (
                    <div role="menu" data-testid="chat-list-menu" className="absolute right-0 z-30 mt-1 w-52 rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
                      <button type="button" role="menuitem" onClick={() => { if (c.unread > 0) s.markChatRead(c.id); else s.markChatUnread(c.id); setListMenu(null) }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100"><CircleDot className="h-4 w-4" /> {c.unread > 0 ? 'পড়া হয়েছে চিহ্নিত করুন' : 'না পড়া হিসেবে চিহ্নিত করুন'}</button>
                      <button type="button" role="menuitem" onClick={() => { s.toggleMute(c.id); setListMenu(null) }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100"><BellOff className="h-4 w-4" /> {c.muted ? 'Unmute' : 'Mute'}</button>
                      <button type="button" role="menuitem" onClick={() => { s.archiveChat(c.id); setListMenu(null); if (selected?.id === c.id) setParams({}); s.toast(c.archived ? 'Chat archive থেকে ফেরানো হয়েছে' : 'Chat archive করা হয়েছে') }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100">{c.archived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />} {c.archived ? 'Unarchive' : 'Archive'}</button>
                      <button type="button" role="menuitem" onClick={() => { s.deleteChat(c.id); setListMenu(null); if (selected?.id === c.id) setParams({}); s.toast('Chat মুছে ফেলা হয়েছে (শুধু এই preview-তে)') }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-slate-100"><Trash2 className="h-4 w-4" /> Delete chat</button>
                    </div>
                  )}
                </div>
              </li>
            )
          })}
          {list.length === 0 && <li className="px-3 py-6 text-center text-sm text-slate-500">কোনো chat নেই।</li>}
        </ul>
        <div className="border-t border-slate-100 p-2"><AntiBrokerNote compact /></div>
      </aside>

      <section className={cn('flex min-h-0 flex-col', !selected && 'hidden lg:flex')}>
        {!selected ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center text-slate-500">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-red-600"><Send className="h-7 w-7" /></span>
            <p className="text-lg font-bold text-slate-800">একটি chat বেছে নিন</p>
            <p className="text-sm">বাম পাশের তালিকা থেকে chat খুলুন। Phone নম্বর এখানে দেখানো হয় না।</p>
          </div>
        ) : (
          <>
            <header className="flex items-center gap-2 border-b border-slate-200 px-3 py-2">
              <button type="button" aria-label="তালিকায় ফিরুন" onClick={() => setParams({})} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100 lg:hidden"><ArrowLeft className="h-5 w-5" /></button>
              <Link to={chatLink(selected)} aria-label={nameOf(selected) + ' — profile/Page'}><RoleEntityAvatar type={selected.withType} id={selected.withId} size={40} /></Link>
              <div className="min-w-0 flex-1">
                <Link to={chatLink(selected)} className="block truncate font-bold hover:underline">{nameOf(selected)}</Link>
                {selected.requestCode ? <p className="inline-flex items-center gap-1 text-xs font-semibold text-red-600"><Droplets className="h-3 w-3" /> Request {selected.requestCode}</p> : <p className="text-xs text-slate-500">{selected.reportedOnly ? 'Report করা অংশ' : 'Messenger'}</p>}
              </div>
              <DemoBadge />
              <button type="button" aria-label="Chat-এর ভিতরে খুঁজুন" title="Chat-এর ভিতরে খুঁজুন" onClick={() => { setSearchOpen((o) => !o); setChatQ('') }} className={cn('flex h-9 w-9 items-center justify-center rounded-full hover:bg-rose-50', searchOpen ? 'bg-rose-100 text-red-600' : 'text-red-600')}><Search className="h-5 w-5" /></button>
              <button type="button" aria-label="Chat info" title="Chat info" aria-pressed={infoOpen} onClick={() => setInfoOpen((o) => !o)} className={cn('flex h-9 w-9 items-center justify-center rounded-full hover:bg-rose-50', infoOpen ? 'bg-rose-100 text-red-600' : 'text-red-600')}><Info className="h-5 w-5" /></button>
              <div className="relative" ref={menuRef}>
                <button type="button" aria-label="Chat অপশন" onClick={() => setMenu((m) => !m)} className="flex h-9 w-9 items-center justify-center rounded-full text-red-600 hover:bg-rose-50"><MoreVertical className="h-5 w-5" /></button>
                {menu && (
                  <div className="absolute right-0 z-20 mt-1 w-44 rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
                    <button type="button" onClick={() => { s.toggleMute(selected.id); setMenu(false) }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100"><BellOff className="h-4 w-4" /> {selected.muted ? 'Unmute' : 'Mute'}</button>
                    <button type="button" onClick={() => { s.markChatUnread(selected.id); setMenu(false); setParams({}) }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100"><CircleDot className="h-4 w-4" /> না পড়া হিসেবে চিহ্নিত করুন</button>
                    <button type="button" onClick={() => { setMenu(false); setSearchOpen(true); setChatQ('') }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100"><Search className="h-4 w-4" /> Chat-এর ভিতরে খুঁজুন</button>
                    <button type="button" onClick={() => { s.archiveChat(selected.id); setMenu(false); setParams({}) }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100"><Archive className="h-4 w-4" /> {selected.archived ? 'Unarchive' : 'Archive'}</button>
                    <button type="button" onClick={() => { s.deleteChat(selected.id); setMenu(false); setParams({}); s.toast('Chat মুছে ফেলা হয়েছে (শুধু এই preview-তে)') }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-slate-100"><Trash2 className="h-4 w-4" /> Delete chat</button>
                    <button type="button" onClick={() => { setMenu(false); if (isBlocked(selected)) { s.unblockChat(selected.id); s.toast('Unblock করা হয়েছে') } else { s.blockChat(selected.id); s.toast('Block করা হয়েছে') } }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100"><Ban className="h-4 w-4" /> {isBlocked(selected) ? 'Unblock' : 'Block'}</button>
                    <button type="button" onClick={() => { setMenu(false); setReportOpen(true) }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-slate-100"><Flag className="h-4 w-4" /> Report</button>
                  </div>
                )}
              </div>
            </header>
            {searchOpen && (
              <div className="flex items-center gap-2 border-b border-slate-200 bg-white px-3 py-2" data-testid="chat-search">
                <Search className="h-4 w-4 shrink-0 text-slate-400" />
                <input autoFocus value={chatQ} onChange={(e) => setChatQ(e.target.value)} placeholder="এই chat-এ খুঁজুন" aria-label="এই chat-এ খুঁজুন" className="h-8 min-w-0 flex-1 rounded-full bg-slate-100 px-3 text-sm outline-none" />
                {chatQ.trim() && <span className="shrink-0 text-xs text-slate-500">{bn(selected.messages.filter((m) => !m.unsent && m.text.toLowerCase().includes(chatQ.trim().toLowerCase())).length)} টি মিলেছে</span>}
                <button type="button" aria-label="খোঁজা বন্ধ" onClick={() => { setSearchOpen(false); setChatQ('') }} className="rounded-full p-1 hover:bg-slate-100"><X className="h-4 w-4" /></button>
              </div>
            )}
            <div className="flex min-h-0 flex-1">
            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 space-y-2 overflow-y-auto bg-slate-50 px-3 py-4 sm:px-6">
              <div className="mx-auto flex max-w-xs flex-col items-center gap-1 pb-3 text-center">
                <RoleEntityAvatar type={selected.withType} id={selected.withId} size={64} />
                <p className="font-bold">{nameOf(selected)}</p>
                <p className="text-xs text-slate-500">{selected.reportedOnly ? 'শুধু Report করা অংশ দেখানো হচ্ছে' : 'Phone নম্বর দেখানো হয় না · রক্তবন্ধন Messenger'}</p>
              </div>
              {selected.messages.map((m, i, arr) => {
                const lastMineIdx = arr.map((x) => x.fromSelf && !x.unsent).lastIndexOf(true)
                return (
                  <MessageBubble
                    key={m.id}
                    m={toView(m)}
                    otherName={nameOf(selected)}
                    isLastMine={i === lastMineIdx}
                    canAct={!selected.reportedOnly && !isBlocked(selected)}
                    onReact={(id, e) => s.reactMessage(selected.id, id, e)}
                    onReply={(v) => setReplyTo(v)}
                    onUnsend={(id) => s.unsendMessage(selected.id, id)}
                    seenAvatar={<RoleEntityAvatar type={selected.withType} id={selected.withId} size={14} />}
                    onOpenImage={(src) => setViewer(src)}
                    highlight={Boolean(chatQ.trim()) && !m.unsent && m.text.toLowerCase().includes(chatQ.trim().toLowerCase())}
                  />
                )
              })}
              {s.typing[selected.id] && !isBlocked(selected) && <TypingIndicator name={nameOf(selected)} avatar={<RoleEntityAvatar type={selected.withType} id={selected.withId} size={28} />} />}
              {isBlocked(selected) && <p className="py-2 text-center text-xs text-slate-500">আপনি {nameOf(selected)}-কে block করেছেন।</p>}
              <div ref={endRef} />
            </div>
            {selected.reportedOnly ? (
              <div className="border-t border-slate-200 p-3 text-center text-xs text-slate-500">এই chat-এর শুধু Report করা অংশ Admin দেখতে পারেন। এখান থেকে উত্তর দেওয়া যায় না।</div>
            ) : (
              <div>
                {draftMoney && <p className="mx-2 mt-2 flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 sm:mx-3" role="alert"><ShieldAlert className="h-4 w-4 shrink-0" /> সতর্কতা: রক্তের বিনিময়ে টাকার কথা বলা হচ্ছে কি না দেখুন। রক্তের জন্য কখনো টাকা দেবেন না।</p>}
                <Composer
                  text={text}
                  setText={setText}
                  onSend={() => { s.sendMessage(selected.id, text.trim(), replyTo?.id); setReplyTo(null); setText('') }}
                  onPhoto={(img) => { s.sendPhoto(selected.id, img, replyTo?.id); setReplyTo(null) }}
                  replyTo={replyTo}
                  onCancelReply={() => setReplyTo(null)}
                  otherName={nameOf(selected)}
                  onLike={() => s.sendMessage(selected.id, '👍')}
                  disabled={isBlocked(selected)}
                  disabledText={`আপনি ${nameOf(selected)}-কে block করেছেন, তাই message পাঠানো যাবে না। Chat অপশন থেকে Unblock করুন।`}
                />
              </div>
            )}
            </div>
            {infoOpen && (
              <aside className="hidden w-[280px] shrink-0 overflow-y-auto border-l border-slate-200 bg-white p-4 md:block" data-testid="chat-info">
                <ChatInfo
                  avatar={<RoleEntityAvatar type={selected.withType} id={selected.withId} size={72} />}
                  name={nameOf(selected)}
                  sub={selected.reportedOnly ? 'Report করা অংশ' : selected.withType === 'page' ? 'Page' : selected.withType === 'admin' ? 'রক্তবন্ধন Official' : s.person(selected.withId).bloodGroup + ' · ' + s.person(selected.withId).area}
                  profileTo={chatLink(selected)}
                  images={selected.messages.filter((m) => m.image && !m.unsent).map((m) => m.image!)}
                  muted={selected.muted}
                  blocked={isBlocked(selected)}
                  onMute={() => s.toggleMute(selected.id)}
                  onBlock={() => { if (isBlocked(selected)) { s.unblockChat(selected.id); s.toast('Unblock করা হয়েছে') } else { s.blockChat(selected.id); s.toast('Block করা হয়েছে') } }}
                  onOpenImage={(src) => setViewer(src)}
                  onClose={() => setInfoOpen(false)}
                  note={selected.reportedOnly ? 'Admin শুধু Report করা অংশ দেখেন · DEMO' : 'Phone নম্বর দেখানো হয় না · DEMO'}
                />
              </aside>
            )}
            </div>
            {infoOpen && (
              <div className="max-h-[50%] overflow-y-auto border-t border-slate-200 bg-white p-4 md:hidden" data-testid="chat-info-mobile">
                <ChatInfo
                  avatar={<RoleEntityAvatar type={selected.withType} id={selected.withId} size={72} />}
                  name={nameOf(selected)}
                  sub={selected.reportedOnly ? 'Report করা অংশ' : selected.withType === 'page' ? 'Page' : selected.withType === 'admin' ? 'রক্তবন্ধন Official' : s.person(selected.withId).bloodGroup + ' · ' + s.person(selected.withId).area}
                  profileTo={chatLink(selected)}
                  images={selected.messages.filter((m) => m.image && !m.unsent).map((m) => m.image!)}
                  muted={selected.muted}
                  blocked={isBlocked(selected)}
                  onMute={() => s.toggleMute(selected.id)}
                  onBlock={() => { if (isBlocked(selected)) { s.unblockChat(selected.id); s.toast('Unblock করা হয়েছে') } else { s.blockChat(selected.id); s.toast('Block করা হয়েছে') } }}
                  onOpenImage={(src) => setViewer(src)}
                  onClose={() => setInfoOpen(false)}
                  note={selected.reportedOnly ? 'Admin শুধু Report করা অংশ দেখেন · DEMO' : 'Phone নম্বর দেখানো হয় না · DEMO'}
                />
              </div>
            )}
          </>
        )}
      </section>
      {viewer && <PhotoViewer photos={[{ key: 'm', src: viewer, label: 'Messenger-এ পাঠানো ছবি' }]} index={0} onIndex={() => undefined} onClose={() => setViewer(null)} />}
      {newMsg && s.role !== 'admin' && <RoleNewMessageDialog onClose={() => setNewMsg(false)} />}
      {reportOpen && selected && (
        <ReportDialog
          title="Chat report করুন"
          subject={`${nameOf(selected)}-এর সাথে chat`}
          onClose={() => setReportOpen(false)}
          onSubmit={(reason) => s.reportChat(selected.id, reason)}
        />
      )}
    </div>
  )
}

/* ================= Notifications ================= */

export function RoleNotificationsPage() {
  const s = useRole()
  const [tab, setTab] = useState<'all' | 'unread'>('all')
  const [settings, setSettings] = useState(false)
  const list = s.notifications.filter((n) => !s.mutedNotifTexts.includes(n.text)).filter((n) => tab === 'all' || !n.read)
  return (
    <div className="mx-auto max-w-3xl px-3 py-4">
      <Card className="p-3 sm:p-4">
        <PageTitle title="Notifications" right={<div className="flex items-center gap-2"><button type="button" onClick={s.markAllNotificationsRead} className={btnSoft}><CheckCheck className="h-4 w-4" /> সব পড়া হয়েছে</button><button type="button" aria-label="Notification settings" title="Notification settings" onClick={() => setSettings(true)} className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"><Settings className="h-4 w-4" /></button></div>} />
        <p className="mt-1 text-[11px] text-amber-700">Notifications পাতার নকশা এখনো চূড়ান্ত হয়নি — এটি সাধারণ নমুনা।</p>
        <div className="mt-3"><FilterTabs value={tab} onChange={setTab} tabs={[{ key: 'all', label: 'সব' }, { key: 'unread', label: 'না পড়া' }]} /></div>
        <ul className="mt-3 divide-y divide-slate-100">
          {list.map((n) => {
            const inner = (
              <span className="flex items-start gap-3">
                <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-50 text-red-600"><Bell className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1"><span className={cn('block text-sm', n.read ? 'text-slate-700' : 'font-semibold text-slate-900')}>{n.text}</span><span className="text-xs text-slate-500">{n.time}</span></span>
                {!n.read && <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-red-600" />}
              </span>
            )
            return (
              <li key={n.id} className="flex items-center gap-1" data-testid="notification-item">
                {n.link ? <Link to={n.link} onClick={() => s.markNotificationRead(n.id)} className={cn('block min-w-0 flex-1 rounded-lg px-2 py-2.5 hover:bg-slate-50', !n.read && 'bg-rose-50/40')}>{inner}</Link> : <button type="button" onClick={() => s.markNotificationRead(n.id)} className={cn('block min-w-0 flex-1 rounded-lg px-2 py-2.5 text-left hover:bg-slate-50', !n.read && 'bg-rose-50/40')}>{inner}</button>}
                <NotifMenu read={n.read} onToggleRead={() => s.toggleNotificationRead(n.id)} onRemove={() => s.removeNotification(n.id)} onTurnOff={() => { s.muteNotif(n.text); s.toast('এমন notification বন্ধ করা হয়েছে') }} />
              </li>
            )
          })}
          {list.length === 0 && <li className="py-8 text-center text-sm text-slate-500">{tab === 'unread' ? 'কোনো না পড়া notification নেই।' : 'কোনো notification নেই।'}</li>}
        </ul>
      </Card>
      {settings && (
        <SettingsDialog
          title="Notification settings"
          rows={[
            { key: 'request', label: 'Blood Request notification', value: s.notifPrefs.request ?? true, onChange: (v) => s.setNotifPref('request', v) },
            { key: 'social', label: 'Social notification (comment, reaction, follow)', value: s.notifPrefs.social ?? true, onChange: (v) => s.setNotifPref('social', v) },
            { key: 'camp', label: 'Camp / ঘোষণা notification', value: s.notifPrefs.camp ?? true, onChange: (v) => s.setNotifPref('camp', v) },
          ]}
          onClose={() => setSettings(false)}
        />
      )}
    </div>
  )
}

/* ================= Search ================= */

export function isContactQuery(q: string) {
  const t = q.trim()
  if (t.includes('@')) return true
  const digits = t.replace(/[\s\-+()০-৯]/g, (m) => (/[০-৯]/.test(m) ? '0' : ''))
  return /^\d{4,}$/.test(digits)
}

export function RoleSearchPage() {
  const s = useRole()
  const base = ROLE_BASE[s.role]
  const [params] = useSearchParams()
  const q = (params.get('q') ?? '').trim()
  const [more, setMore] = useState(false)
  const [filter, setFilter] = useState<'all' | 'person' | 'hospital' | 'organization' | 'camp' | 'request' | 'post'>('all')
  const contact = isContactQuery(q)
  const hit = (t: string) => t.toLowerCase().includes(q.toLowerCase())
  type R = { key: string; type: 'person' | 'page' | 'camp' | 'request' | 'post'; kind?: 'hospital' | 'organization'; title: string; sub: string; to: string; id: string; group?: string; verified?: boolean; label: string }
  const results: R[] = []
  if (q && !contact) {
    s.people.forEach((p) => { if (hit(p.name)) results.push({ key: 'p' + p.id, type: 'person', title: p.name, sub: `${p.bloodGroup} · ${p.area}`, to: `${base}/people/${p.id}`, id: p.id, group: p.bloodGroup, verified: p.verified, label: 'Profile' }) })
    s.pages.forEach((p) => { if (hit(p.name)) results.push({ key: p.id, type: 'page', kind: p.kind, title: p.name, sub: `${p.kind === 'hospital' ? 'Hospital' : 'Organization'} · ${p.area}${p.verified ? '' : ' · যাচাই হয়নি (public নয়)'}`, to: p.id === s.selfPageId ? `${base}/page` : `${base}/pages/${p.id}`, id: p.id, verified: p.verified, label: p.kind === 'hospital' ? 'Hospital' : 'Organization' }) })
    s.camps.forEach((c) => { if (c.status === 'published' && (hit(c.title))) results.push({ key: c.id, type: 'camp', title: c.title, sub: `${c.date} · ${c.area}`, to: `${base}${s.role === 'organization' ? '/camps' : ''}`, id: c.id, label: 'Camp' }) })
    s.posts.filter((p) => !p.removed).forEach((p) => {
      const author = s.nameOf(p.authorType, p.authorId)
      if (p.request && (hit(author) || hit(p.text) || hit(p.request.code) || hit(s.page(p.request.hospitalId).name))) results.push({ key: 'r' + p.id, type: 'request', title: `${p.request.bloodGroup} রক্ত দরকার · ${p.request.code}`, sub: `${author} · ${p.time}`, to: `${base}#post-${p.id}`, id: p.id, group: p.request.bloodGroup, label: 'Blood Request' })
      else if (!p.request && (hit(author) || hit(p.text))) results.push({ key: 'd' + p.id, type: 'post', title: p.text, sub: `${author} · ${p.time}`, to: `${base}#post-${p.id}`, id: p.id, label: 'Post' })
    })
  }
  const filtered = results.filter((r) => filter === 'all' || (filter === 'hospital' ? r.type === 'page' && r.kind === 'hospital' : filter === 'organization' ? r.type === 'page' && r.kind === 'organization' : r.type === filter))
  const shown = more ? filtered : filtered.slice(0, 10)
  const filters = [{ key: 'all', label: 'সব' }, { key: 'person', label: 'মানুষ' }, { key: 'hospital', label: 'Hospital' }, { key: 'organization', label: 'Organization' }, { key: 'camp', label: 'Camp' }, { key: 'request', label: 'Blood Request' }, { key: 'post', label: 'Post' }] as const
  return (
    <div className="mx-auto max-w-4xl space-y-2 px-3 py-4">
      <PageTitle title="Search ফলাফল" subtitle="Search শুধু নাম দিয়ে হয়। Phone নম্বর বা email দিয়ে কিছু পাওয়া যায় না।" />
      {!q && <Card className="p-8 text-center text-sm text-slate-500"><Search className="mx-auto mb-2 h-8 w-8 text-slate-300" />উপরের Search bar-এ নাম লিখে Enter চাপুন।</Card>}
      {q && contact && <Card className="p-8 text-center text-sm text-slate-600">কোনো ফলাফল পাওয়া যায়নি।<br />Search শুধু নাম দিয়ে করা যায়; phone নম্বর বা email দিয়ে খোঁজা যায় না।</Card>}
      {q && !contact && (
        <div className="flex flex-wrap gap-1" aria-label="ফলাফলের ধরন" data-testid="search-filters">
          {filters.map((f) => {
            const n = results.filter((r) => f.key === 'all' || (f.key === 'hospital' ? r.type === 'page' && r.kind === 'hospital' : f.key === 'organization' ? r.type === 'page' && r.kind === 'organization' : r.type === f.key)).length
            return <button key={f.key} type="button" aria-pressed={filter === f.key} onClick={() => { setFilter(f.key); setMore(false) }} className={cn('rounded-full px-3 py-1.5 text-xs font-semibold', filter === f.key ? 'bg-rose-100 text-red-700' : 'bg-white text-slate-600 ring-1 ring-slate-200')}>{f.label} · {bn(n)}</button>
          })}
        </div>
      )}
      {q && !contact && <p className="px-1 text-sm text-slate-600">"{q}" এর জন্য {bn(filtered.length)} টি ফলাফল</p>}
      {q && !contact && filtered.length === 0 && <Card className="p-8 text-center text-sm text-slate-500">কোনো ফলাফল পাওয়া যায়নি।</Card>}
      {shown.map((r) => (
        <Link key={r.key} to={r.to} className="block">
          <Card className="flex items-center gap-3 p-3 hover:bg-slate-50">
            {r.type === 'person' || r.type === 'page' ? <RoleEntityAvatar type={r.type} id={r.id} size={52} />
              : r.type === 'camp' ? <span className="flex h-[52px] w-[52px] items-center justify-center rounded-xl bg-amber-50 text-amber-600"><CalendarDays className="h-6 w-6" /></span>
              : <span className="flex h-[52px] w-[52px] items-center justify-center rounded-xl bg-rose-50 text-red-600"><Droplets className="h-6 w-6" /></span>}
            <span className="min-w-0 flex-1"><span className="flex items-center gap-1"><span className="truncate font-bold text-slate-900">{r.title}</span>{r.verified && <VerifiedMark />}</span><span className="block truncate text-xs text-slate-500">{r.sub}</span></span>
            {r.group && <BloodBadge group={r.group} size="sm" />}
            <span className="hidden shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 sm:inline">{r.label}</span>
          </Card>
        </Link>
      ))}
      {!more && filtered.length > 10 && <button type="button" onClick={() => setMore(true)} className="w-full rounded-lg bg-white py-2.5 text-sm font-semibold text-red-600 shadow-sm ring-1 ring-slate-200 hover:bg-rose-50">See more</button>}
      <AntiBrokerNote compact />
    </div>
  )
}

/* ================= Other entity views ================= */

export function RolePageView() {
  const { pageId } = useParams()
  const s = useRole()
  const highlight = useHashHighlight()
  const navigate = useNavigate()
  const base = ROLE_BASE[s.role]
  const p = s.pages.find((x) => x.id === pageId)
  const [photoOpen, setPhotoOpen] = useState<null | 'avatar' | 'cover'>(null)
  if (!p) return <div className="p-8 text-center text-sm text-slate-500">এই Page পাওয়া যায়নি।</div>
  const posts = s.posts.filter((x) => !x.removed && x.authorType === 'page' && x.authorId === p.id && !x.boostedBy)
  return (
    <div className="mx-auto max-w-4xl px-3 py-4">
      <Card className="overflow-hidden">
        <button type="button" aria-label="Cover ছবি বড় করে দেখুন" onClick={() => setPhotoOpen('cover')} className={cn('block h-32 w-full cursor-pointer sm:h-44', p.kind === 'hospital' ? 'bg-gradient-to-r from-sky-600 to-blue-700' : 'bg-gradient-to-r from-amber-500 to-red-600')} />
        <div className="flex flex-wrap items-end gap-3 px-4 pb-4">
          <button type="button" aria-label="Page-এর ছবি বড় করে দেখুন" onClick={() => setPhotoOpen('avatar')} className="-mt-10 cursor-pointer rounded-full"><RoleEntityAvatar type="page" id={p.id} size={96} className="ring-4 ring-white" /></button>
          <div className="min-w-0 flex-1">
            <h1 className="flex flex-wrap items-center gap-1.5 text-xl font-bold sm:text-2xl">{p.name} {p.verified && <VerifiedMark className="h-5 w-5" />} <DemoBadge /></h1>
            <p className="flex items-center gap-1 text-sm text-slate-500"><Building2 className="h-4 w-4" /> {p.kind === 'hospital' ? 'Hospital Page' : 'Organization Page'} · {p.area}</p>
          </div>
          {p.id !== s.selfPageId && (
            <button type="button" aria-pressed={s.followedPages.includes(p.id)} className={s.followedPages.includes(p.id) ? btnSoft : btnPrimary} onClick={() => { const was = s.followedPages.includes(p.id); s.toggleFollowPage(p.id); s.toast(was ? 'Page unfollow করা হয়েছে' : 'Page follow করা হয়েছে') }}>{s.followedPages.includes(p.id) ? 'Following' : 'Follow'}</button>
          )}
          <button type="button" className={btnSoft} onClick={() => { const c = s.openChatWith('page', p.id); navigate(`${base}/messenger?chat=${c}`) }}><MessageCircle className="h-4 w-4" /> Message</button>
        </div>
        {!p.verified && <p className="mx-4 mb-4 flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800"><Eye className="h-4 w-4" /> এই Page এখনো যাচাই হয়নি, তাই সাধারণ ব্যবহারকারীদের কাছে public নয়।</p>}
      </Card>
      {photoOpen && <PhotoViewer photos={[{ key: photoOpen, label: p.name + (photoOpen === 'cover' ? ' · Cover ছবি' : ' · Page-এর ছবি'), tone: p.kind === 'hospital' ? 'bg-gradient-to-br from-sky-600 to-blue-700' : 'bg-gradient-to-br from-amber-500 to-red-600', icon: <Building2 className="h-16 w-16" /> }]} index={0} onIndex={() => {}} onClose={() => setPhotoOpen(null)} />}
      {photoOpen && <PhotoViewer photos={[{ key: photoOpen, label: p.name + (photoOpen === 'cover' ? ' · Cover ছবি' : ' · Profile ছবি'), tone: 'bg-gradient-to-br from-red-700 to-rose-500', icon: <Users className="h-16 w-16" /> }]} index={0} onIndex={() => {}} onClose={() => setPhotoOpen(null)} />}
      <div className="mt-4 space-y-3">
        {posts.map((post) => <RolePostCard key={post.id} post={post} highlight={highlight === post.id} />)}
        {posts.length === 0 && <Card className="p-6 text-center text-sm text-slate-500">এই Page-এ এখনো কোনো post নেই।</Card>}
      </div>
    </div>
  )
}

export function RolePersonView() {
  const { personId } = useParams()
  const [photoOpen, setPhotoOpen] = useState<null | 'avatar' | 'cover'>(null)
  const s = useRole()
  const highlight = useHashHighlight()
  const navigate = useNavigate()
  const base = ROLE_BASE[s.role]
  const p = s.people.find((x) => x.id === personId)
  if (!p) return <div className="p-8 text-center text-sm text-slate-500">এই profile পাওয়া যায়নি।</div>
  const posts = s.posts.filter((x) => !x.removed && x.authorType === 'person' && x.authorId === p.id)
  const eligible = p.lastDonationDaysAgo === null || p.lastDonationDaysAgo >= 120
  // donor phone: hospital may see it (masked) only for donors who responded to its own request
  const respondedToOwn = s.role === 'hospital' && s.posts.some((x) => x.kind === 'verified_request' && x.authorId === 'h1' && (x.responders ?? []).some((r) => r.personId === p.id))
  return (
    <div className="mx-auto max-w-4xl px-3 py-4">
      <Card className="overflow-hidden">
        <button type="button" aria-label="Cover ছবি বড় করে দেখুন" onClick={() => setPhotoOpen('cover')} className="block h-28 w-full cursor-pointer bg-gradient-to-r from-red-700 via-rose-600 to-red-500 sm:h-40" />
        <div className="flex flex-wrap items-end gap-3 px-4 pb-4">
          <button type="button" aria-label="Profile ছবি বড় করে দেখুন" onClick={() => setPhotoOpen('avatar')} className="-mt-10 cursor-pointer rounded-full"><RoleEntityAvatar type="person" id={p.id} size={96} className="ring-4 ring-white" /></button>
          <div className="min-w-0 flex-1">
            <h1 className="flex flex-wrap items-center gap-1.5 text-xl font-bold sm:text-2xl">{p.name} {p.verified && <VerifiedMark className="h-5 w-5" />} <BloodBadge group={p.bloodGroup} size="sm" /> <DemoBadge /></h1>
            <p className="text-sm text-slate-500">{p.area}</p>
            <p className="mt-1"><StatusPill tone={eligible ? 'green' : 'amber'}>{eligible ? 'এখন রক্ত দিতে পারবেন' : `আবার দিতে পারবেন ${bn(120 - (p.lastDonationDaysAgo ?? 0))} দিন পর`}</StatusPill></p>
          </div>
          <button type="button" className={btnPrimary} onClick={() => { const c = s.openChatWith('person', p.id); navigate(`${base}/messenger?chat=${c}`) }}><MessageCircle className="h-4 w-4" /> Message</button>
        </div>
        <div className="border-t border-slate-100 px-4 py-2 text-xs text-slate-500">
          {respondedToOwn ? <>Donor phone (শুধু এই request-এর হাসপাতাল দেখে, সবসময় ঢাকা): <span className="font-mono">{p.phone}</span></> : 'Phone নম্বর দেখানো হয় না।'}
        </div>
      </Card>
      <div className="mt-4 space-y-3">
        {posts.map((post) => <RolePostCard key={post.id} post={post} highlight={highlight === post.id} />)}
        {posts.length === 0 && <Card className="p-6 text-center text-sm text-slate-500">এখনো কোনো post নেই।</Card>}
      </div>
    </div>
  )
}

export { RoleAvatar, Users }

function RoleNewMessageDialog({ onClose }: { onClose: () => void }) {
  const s = useRole()
  const [, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const people = s.people.filter((p) => p.name.includes(q.trim()))
  const pages = s.pages.filter((p) => p.id !== s.selfPageId && p.name.includes(q.trim()))
  const open = (type: 'person' | 'page', id: string) => { const c = s.openChatWith(type, id); onClose(); setParams({ chat: c }) }
  return (
    <Modal title="New message" onClose={onClose}>
      <div data-testid="new-message-dialog">
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="নাম দিয়ে খুঁজুন" aria-label="নতুন message-এর জন্য নাম খুঁজুন" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-red-400" />
        <ul className="mt-2 max-h-[55vh] space-y-0.5 overflow-y-auto">
          {people.map((p) => (
            <li key={p.id}><button type="button" onClick={() => open('person', p.id)} className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-slate-100"><RoleEntityAvatar type="person" id={p.id} size={38} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{p.name}</span><span className="block text-xs text-slate-500">{p.bloodGroup} · {p.area}</span></span></button></li>
          ))}
          {pages.map((p) => (
            <li key={p.id}><button type="button" onClick={() => open('page', p.id)} className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-slate-100"><RoleEntityAvatar type="page" id={p.id} size={38} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{p.name}</span><span className="block text-xs text-slate-500">{p.kind === 'hospital' ? 'Hospital' : 'Organization'} Page</span></span></button></li>
          ))}
          {people.length + pages.length === 0 && <li className="py-4 text-center text-sm text-slate-500">কাউকে পাওয়া যায়নি।</li>}
        </ul>
      </div>
    </Modal>
  )
}
