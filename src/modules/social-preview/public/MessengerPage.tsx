import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Archive, ArchiveRestore, ArrowLeft, Ban, BellOff, CircleDot, Droplets, Flag, Info, MoreHorizontal, MoreVertical, PenSquare, Search, Send, ShieldAlert, Trash2, X } from 'lucide-react'
import { PhotoViewer } from '../smallBits'
import { useDismiss } from '../interactions'
import { NewMessageDialog } from './PublicLayout'
import { bn } from '../demoData'
import { useSocial } from '../store'
import { AntiBrokerNote, AuthorAvatar, DemoBadge, VerifiedMark, cn } from '../ui'
import { PUB } from './PublicLayout'
import { ReportDialog, pushPreviewReport } from '../interactions'
import { Composer, MessageBubble, TypingIndicator, hasMoney, messagePreview, tabsRowCls, type MsgView } from '../messengerBits'

type Tab = 'all' | 'request' | 'page' | 'requests' | 'archived'
const TABS: { key: Tab; label: string }[] = [
  { key: 'all', label: 'সব chat' },
  { key: 'request', label: 'Blood Request chat' },
  { key: 'page', label: 'Page chat' },
  { key: 'requests', label: 'Message request' },
  { key: 'archived', label: 'Archived' },
]


export function MessengerPage() {
  const s = useSocial()
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState<Tab>('all')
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
  const menuRef = useDismiss(menu, () => setMenu(false))
  const listMenuRef = useDismiss(listMenu !== null, () => setListMenu(null))

  const nameOf = (c: { withType: 'person' | 'page'; withId: string }) => s.authorName(c.withType, c.withId)
  const selectedId = params.get('chat')
  const selected = s.chats.find((c) => c.id === selectedId)

  const list = useMemo(() => s.chats.filter((c) => {
    if (tab === 'archived') { if (!c.archived) return false }
    else if (c.archived) return false
    if (tab === 'requests') { if (!c.messageRequest) return false }
    else if (tab !== 'archived' && c.messageRequest) return false
    if (tab === 'request' && c.kind !== 'request') return false
    if (tab === 'page' && c.kind !== 'page') return false
    return nameOf(c).includes(q.trim()) || (c.requestCode ?? '').toLowerCase().includes(q.trim().toLowerCase())
  }), [s.chats, tab, q]) // eslint-disable-line react-hooks/exhaustive-deps

  const reqCount = s.chats.filter((c) => c.messageRequest).length

  useEffect(() => {
    if (selected && selected.unread > 0) s.markRead(selected.id)
    endRef.current?.scrollIntoView?.({ block: 'nearest' })
  }, [selected?.id, selected?.messages.length]) // eslint-disable-line react-hooks/exhaustive-deps

  const draftMoney = hasMoney(text)
  const isBlocked = (c: { withId: string; blocked?: boolean }) => Boolean(c.blocked) || s.blocked.includes(c.withId)
  const toView = (m: (typeof s.chats)[number]['messages'][number]): MsgView => ({ id: m.id, mine: m.fromMe, text: m.text, time: m.time, image: m.image, reaction: m.reaction, replyTo: m.replyTo, unsent: m.unsent, seen: m.seen })
  const verifiedOf = (c: { withType: 'person' | 'page'; withId: string }) => (c.withType === 'page' ? s.page(c.withId).verified : s.person(c.withId).verified)
  const linkOf = (c: { withType: 'person' | 'page'; withId: string }) => (c.withType === 'page' ? `${PUB}/pages/${c.withId}` : `${PUB}/profile/${c.withId}`)

  return (
    <div className="grid h-[calc(100dvh-160px)] min-h-[480px] grid-cols-1 bg-white sm:h-[calc(100dvh-134px)] lg:h-[calc(100dvh-92px)] lg:grid-cols-[340px_1fr]" data-testid="messenger">
      {/* Chat list */}
      <aside className={cn('flex min-h-0 flex-col border-r border-slate-200', selected && 'hidden lg:flex')}>
        <div className="flex items-center gap-2 px-4 pt-4">
          <h1 className="text-2xl font-bold">Chats</h1>
          <DemoBadge />
          <button type="button" aria-label="New message" title="New message" onClick={() => setNewMsg(true)} className="ml-auto flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"><PenSquare className="h-[18px] w-[18px]" /></button>
        </div>
        <div className="relative mx-4 mt-3">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chat খুঁজুন (নাম বা request code)" className="h-10 w-full rounded-full bg-slate-100 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-red-200" />
        </div>
        <div className={tabsRowCls}>
          {TABS.map((t) => (
            <button key={t.key} type="button" onClick={() => setTab(t.key)} className={cn('shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold', tab === t.key ? 'bg-rose-100 text-red-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200')}>
              {t.label}{t.key === 'requests' && reqCount > 0 && ` (${bn(reqCount)})`}
            </button>
          ))}
        </div>
        <ul className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
          {list.map((c) => {
            const last = c.messages[c.messages.length - 1]
            return (
              <li key={c.id} className="group/chat relative">
                <button type="button" onClick={() => setParams({ chat: c.id })} className={cn('flex w-full items-center gap-3 rounded-xl px-2 py-2 pr-10 text-left hover:bg-slate-100', selected?.id === c.id && 'bg-rose-50')} data-testid="chat-list-item">
                  <AuthorAvatar type={c.withType} id={c.withId} size={52} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1"><span className={cn('truncate text-[15px]', c.unread ? 'font-bold' : 'font-semibold')}>{nameOf(c)}</span>{verifiedOf(c) && <VerifiedMark />}</span>
                    <span className={cn('block truncate text-xs', c.unread ? 'font-semibold text-slate-800' : 'text-slate-500')}>{isBlocked(c) ? 'Block করা' : last ? `${last.fromMe ? 'আপনি: ' : ''}${messagePreview(last)}` : 'নতুন chat'}</span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-400">
                      {c.requestCode && <span className="inline-flex items-center gap-0.5 rounded bg-rose-50 px-1 font-semibold text-red-600"><Droplets className="h-3 w-3" />{c.requestCode}</span>}
                      {c.kind === 'page' && <span>Page</span>}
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
                      <button type="button" role="menuitem" onClick={() => { if (c.unread > 0) s.markRead(c.id); else s.markChatUnread(c.id); setListMenu(null) }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100"><CircleDot className="h-4 w-4" /> {c.unread > 0 ? 'পড়া হয়েছে চিহ্নিত করুন' : 'না পড়া হিসেবে চিহ্নিত করুন'}</button>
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

      {/* Open chat */}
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
              <Link to={linkOf(selected)}><AuthorAvatar type={selected.withType} id={selected.withId} size={40} /></Link>
              <div className="min-w-0 flex-1">
                <Link to={linkOf(selected)} className="flex items-center gap-1 truncate font-bold hover:underline">{nameOf(selected)} {verifiedOf(selected) && <VerifiedMark />}</Link>
                {selected.requestCode ? (
                  <Link to={`${PUB}${selected.requestPostId ? `#post-${selected.requestPostId}` : ''}`} className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"><Droplets className="h-3 w-3" /> Request {selected.requestCode}</Link>
                ) : (
                  <p className="text-xs text-slate-500">{selected.withType === 'page' ? 'Page chat' : 'সক্রিয় (DEMO)'}</p>
                )}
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
                <AuthorAvatar type={selected.withType} id={selected.withId} size={64} />
                <p className="font-bold">{nameOf(selected)}</p>
                <p className="text-xs text-slate-500">Phone নম্বর দেখানো হয় না · রক্তবন্ধন Messenger</p>
              </div>
              {selected.messages.map((m, i, arr) => {
                const lastMineIdx = arr.map((x) => x.fromMe && !x.unsent).lastIndexOf(true)
                return (
                  <MessageBubble
                    key={m.id}
                    m={toView(m)}
                    otherName={nameOf(selected)}
                    isLastMine={i === lastMineIdx}
                    canAct={!selected.messageRequest && !isBlocked(selected)}
                    onReact={(id, e) => s.reactMessage(selected.id, id, e)}
                    onReply={(v) => setReplyTo(v)}
                    onUnsend={(id) => s.unsendMessage(selected.id, id)}
                    seenAvatar={<AuthorAvatar type={selected.withType} id={selected.withId} size={14} />}
                    onOpenImage={(src) => setViewer(src)}
                    highlight={Boolean(chatQ.trim()) && !m.unsent && m.text.toLowerCase().includes(chatQ.trim().toLowerCase())}
                  />
                )
              })}
              {s.typing[selected.id] && !isBlocked(selected) && <TypingIndicator name={nameOf(selected)} avatar={<AuthorAvatar type={selected.withType} id={selected.withId} size={28} />} />}
              {isBlocked(selected) && <p className="py-2 text-center text-xs text-slate-500">আপনি {nameOf(selected)}-কে block করেছেন।</p>}
              <div ref={endRef} />
            </div>

            {selected.messageRequest ? (
              <div className="border-t border-slate-200 p-3 text-center">
                <p className="text-sm text-slate-600">{nameOf(selected)} আপনাকে message request পাঠিয়েছেন।</p>
                <div className="mt-2 flex justify-center gap-2">
                  <button type="button" onClick={() => s.acceptMessageRequest(selected.id)} className="rounded-lg bg-red-600 px-4 py-1.5 text-sm font-semibold text-white">গ্রহণ করুন</button>
                  <button type="button" onClick={() => { s.deleteChat(selected.id); setParams({}) }} className="rounded-lg bg-slate-100 px-4 py-1.5 text-sm font-semibold">মুছে ফেলুন</button>
                  <button type="button" onClick={() => { s.block(selected.withId); s.deleteChat(selected.id); setParams({}); s.toast(nameOf(selected) + '-কে block করা হয়েছে') }} className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-4 py-1.5 text-sm font-semibold text-red-600"><Ban className="h-4 w-4" /> Block</button>
                </div>
              </div>
            ) : (
              <div>
                {draftMoney && (
                  <p className="mx-2 mt-2 flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 sm:mx-3" role="alert"><ShieldAlert className="h-4 w-4 shrink-0" /> সতর্কতা: রক্তের বিনিময়ে টাকার কথা বলা হচ্ছে কি না দেখুন। রক্তের জন্য কখনো টাকা দেবেন না।</p>
                )}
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
                  disabledText={`আপনি ${nameOf(selected)}-কে block করেছেন, তাই message পাঠানো যাবে না। Profile বা chat অপশন থেকে Unblock করুন।`}
                />
              </div>
            )}
            </div>
            {infoOpen && (
              <aside className="hidden w-[280px] shrink-0 overflow-y-auto border-l border-slate-200 bg-white p-4 md:block" data-testid="chat-info">
                <ChatInfo
                  avatar={<AuthorAvatar type={selected.withType} id={selected.withId} size={80} />}
                  name={nameOf(selected)}
                  sub={selected.withType === 'page' ? 'Page' : s.person(selected.withId).bloodGroup + ' · ' + s.person(selected.withId).area}
                  profileTo={linkOf(selected)}
                  images={selected.messages.filter((m) => m.image && !m.unsent).map((m) => m.image!)}
                  muted={selected.muted}
                  blocked={isBlocked(selected)}
                  onMute={() => s.toggleMute(selected.id)}
                  onBlock={() => { if (isBlocked(selected)) { s.unblockChat(selected.id); s.toast('Unblock করা হয়েছে') } else { s.blockChat(selected.id); s.toast('Block করা হয়েছে') } }}
                  onOpenImage={(src) => setViewer(src)}
                  onClose={() => setInfoOpen(false)}
                />
              </aside>
            )}
            </div>
            {infoOpen && (
              <div className="max-h-[50%] overflow-y-auto border-t border-slate-200 bg-white p-4 md:hidden" data-testid="chat-info-mobile">
                <ChatInfo
                  avatar={<AuthorAvatar type={selected.withType} id={selected.withId} size={64} />}
                  name={nameOf(selected)}
                  sub={selected.withType === 'page' ? 'Page' : s.person(selected.withId).bloodGroup + ' · ' + s.person(selected.withId).area}
                  profileTo={linkOf(selected)}
                  images={selected.messages.filter((m) => m.image && !m.unsent).map((m) => m.image!)}
                  muted={selected.muted}
                  blocked={isBlocked(selected)}
                  onMute={() => s.toggleMute(selected.id)}
                  onBlock={() => { if (isBlocked(selected)) { s.unblockChat(selected.id); s.toast('Unblock করা হয়েছে') } else { s.blockChat(selected.id); s.toast('Block করা হয়েছে') } }}
                  onOpenImage={(src) => setViewer(src)}
                  onClose={() => setInfoOpen(false)}
                />
              </div>
            )}
          </>
        )}
      </section>
      {newMsg && <NewMessageDialog onClose={() => setNewMsg(false)} />}
      {viewer && <PhotoViewer photos={[{ key: 'm', src: viewer, label: 'Messenger-এ পাঠানো ছবি' }]} index={0} onIndex={() => undefined} onClose={() => setViewer(null)} />}
      {reportOpen && selected && (
        <ReportDialog
          title="Chat report করুন"
          subject={`${nameOf(selected)}-এর সাথে chat`}
          onClose={() => setReportOpen(false)}
          onSubmit={(reason) => pushPreviewReport({ target: 'message', targetId: selected.id, subject: `${nameOf(selected)}-এর সাথে chat (Public User report করেছেন)`, reason, excerpt: 'Report করা chat-এর শুধু report করা অংশ Admin দেখতে পারেন।', from: 'Public User' })}
        />
      )}
    </div>
  )
}

export function ChatInfo({ avatar, name, sub, profileTo, images, muted, blocked, onMute, onBlock, onOpenImage, onClose, note }: {
  avatar: React.ReactNode
  name: string
  sub?: string
  profileTo?: string
  images: string[]
  muted: boolean
  blocked: boolean
  onMute: () => void
  onBlock: () => void
  onOpenImage: (src: string) => void
  onClose: () => void
  note?: string
}) {
  const row = 'flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-sm font-semibold hover:bg-slate-100'
  return (
    <div>
      <div className="flex justify-end"><button type="button" aria-label="Chat info বন্ধ" onClick={onClose} className="rounded-full p-1 text-slate-500 hover:bg-slate-100"><X className="h-4 w-4" /></button></div>
      <div className="flex flex-col items-center text-center">
        {avatar}
        <p className="mt-2 text-lg font-bold">{name}</p>
        {sub && <p className="text-xs text-slate-500">{sub}</p>}
        {profileTo && <Link to={profileTo} className="mt-2 rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-semibold hover:bg-slate-200">Profile দেখুন</Link>}
      </div>
      <div className="mt-4 border-t border-slate-100 pt-3">
        <p className="mb-2 text-sm font-bold text-slate-700">Shared ছবি</p>
        {images.length === 0 ? <p className="text-xs text-slate-500">এই chat-এ কোনো ছবি share হয়নি।</p> : (
          <div className="grid grid-cols-3 gap-1.5">{images.map((src, i) => <button key={i} type="button" aria-label="Shared ছবি বড় করে দেখুন" onClick={() => onOpenImage(src)}><img src={src} alt="Shared ছবি" className="aspect-square w-full rounded-lg object-cover" /></button>)}</div>
        )}
      </div>
      <div className="mt-4 space-y-0.5 border-t border-slate-100 pt-3">
        <button type="button" className={row} onClick={onMute}><BellOff className="h-4 w-4 text-slate-500" /> {muted ? 'Unmute করুন' : 'Notification mute করুন'}</button>
        <button type="button" className={cn(row, 'text-red-600')} onClick={onBlock}><Ban className="h-4 w-4" /> {blocked ? 'Unblock করুন' : 'Block করুন'}</button>
      </div>
      <p className="mt-3 text-[11px] text-slate-400">{note ?? 'Phone নম্বর দেখানো হয় না · DEMO'}</p>
    </div>
  )
}
