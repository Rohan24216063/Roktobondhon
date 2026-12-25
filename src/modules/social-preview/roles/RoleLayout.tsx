import { useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  ClipboardList, Droplets, Flag, Home, LayoutDashboard, Megaphone, ScrollText, ShieldCheck,
  Trophy, UserCheck, Users, Bell, Bookmark, CalendarDays, LogIn, MessageCircle, Settings, Tent, ScrollText as ScrollIcon,
} from 'lucide-react'
import { AccountMenu, BottomNav, NotifMenu, SettingsDialog } from '../smallBits'
import { Modal, inputCls } from '../ui'
import { PreviewTopBar } from '../PreviewShell'
import { Avatar, DemoBadge, cn } from '../ui'
import { MessengerDropdown, NotificationDropdown, SearchTypeahead, type SuggestItem } from '../navWidgets'
import { isContactQuery } from './RoleCommonPages'
import { ADMIN_NAME } from './roleData'
import { RolePreviewProvider, useRole } from './roleStore'
import type { RoleKey } from './roleData'

export const ROLE_BASE: Record<RoleKey, string> = {
  hospital: '/social-preview/hospital',
  organization: '/social-preview/organization',
  admin: '/social-preview/admin',
}

type Icon = typeof Home
interface NavItem { path: string; label: string; short?: string; icon: Icon }

const MIDDLE: Record<RoleKey, NavItem[]> = {
  hospital: [
    { path: '', label: 'Newsfeed', icon: Home },
    { path: '/followers', label: 'Follower', icon: Users },
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/leaderboard', label: 'Donation Leaderboard', short: 'Leaderboard', icon: Trophy },
    { path: '/blood-request', label: 'Blood Request', icon: Droplets },
  ],
  organization: [
    { path: '', label: 'Newsfeed', icon: Home },
    { path: '/members', label: 'Members', icon: Users },
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/leaderboard', label: 'Donation Leaderboard', short: 'Leaderboard', icon: Trophy },
    { path: '/blood-request', label: 'Blood Request', icon: Droplets },
  ],
  admin: [
    { path: '', label: 'Newsfeed', icon: Home },
    { path: '/reports', label: 'Reports', icon: Flag },
    { path: '/verification', label: 'Verification', icon: ShieldCheck },
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  ],
}

export function RoleAvatar({ size = 40, className }: { size?: number; className?: string }) {
  const { role, selfPageId, page, photos } = useRole()
  if (photos.avatar) return <Avatar name={role === 'admin' ? ADMIN_NAME : page(selfPageId).name} src={photos.avatar} kind={role === 'hospital' ? 'hospital' : role === 'organization' ? 'organization' : 'person'} size={size} className={cn(role === 'admin' && '!rounded-full', className)} />
  if (role === 'admin') {
    return (
      <span aria-hidden className={cn('inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-slate-700 to-slate-900 text-white shadow-sm', className)} style={{ width: size, height: size }}>
        <ShieldCheck style={{ width: size * 0.55, height: size * 0.55 }} />
      </span>
    )
  }
  const p = page(selfPageId)
  return <Avatar name={p.name} kind={p.kind} size={size} className={className} />
}

export function RoleEntityAvatar({ type, id, size = 40, className }: { type: 'person' | 'page' | 'admin'; id: string; size?: number; className?: string }) {
  const { person, page, role, selfPageId, photos } = useRole()
  if (photos.avatar && ((type === 'admin' && role === 'admin') || (type === 'page' && id === selfPageId))) return <RoleAvatar size={size} className={className} />
  if (type === 'admin') return <RoleAvatarAdmin size={size} className={className} />
  if (type === 'page') {
    const p = page(id)
    return <Avatar name={p.name} kind={p.kind} size={size} className={className} />
  }
  const p = person(id)
  return <Avatar name={p.name} hue={p.hue} size={size} className={className} />
}

function RoleAvatarAdmin({ size, className }: { size: number; className?: string }) {
  return (
    <span aria-hidden className={cn('inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-slate-700 to-slate-900 text-white shadow-sm', className)} style={{ width: size, height: size }}>
      <ShieldCheck style={{ width: size * 0.55, height: size * 0.55 }} />
    </span>
  )
}

function useRoleSuggestItems(): SuggestItem[] {
  const s = useRole()
  const base = ROLE_BASE[s.role]
  return [
    ...s.people.map((p) => ({ key: 'p' + p.id, group: 'মানুষ' as const, title: p.name, subtitle: `${p.bloodGroup} · ${p.area}`, to: `${base}/people/${p.id}`, avatar: <RoleEntityAvatar type="person" id={p.id} size={36} /> })),
    ...s.pages.map((p) => ({ key: p.id, group: p.kind === 'hospital' ? 'Hospital' as const : 'Organization' as const, title: p.name, subtitle: `${p.area} · Page`, to: p.id === s.selfPageId ? `${base}/page` : `${base}/pages/${p.id}`, avatar: <RoleEntityAvatar type="page" id={p.id} size={36} /> })),
  ]
}

function RoleNavbar() {
  const s = useRole()
  const { role, chats, notifications } = s
  const base = ROLE_BASE[role]
  const navigate = useNavigate()
  const items = useRoleSuggestItems()
  const search = (compact?: boolean) => (
    <SearchTypeahead base={base} compact={compact} items={items} recent={s.recentSearches} addRecent={s.addRecentSearch} removeRecent={s.removeRecentSearch} isBlockedQuery={isContactQuery} />
  )
  const unreadChats = chats.filter((c) => c.unread > 0 && !c.archived).length
  const visibleNotifs = notifications.filter((n) => !s.mutedNotifTexts.includes(n.text))
  const unreadNotifs = visibleNotifs.filter((n) => !n.read).length
  const middle = MIDDLE[role]
  const [newMsg, setNewMsg] = useState(false)
  const chatRows = chats.filter((c) => !c.archived).slice(0, 6).map((c) => {
    const last = c.messages[c.messages.length - 1]
    return { id: c.id, name: s.nameOf(c.withType, c.withId), avatar: <RoleEntityAvatar type={c.withType} id={c.withId} size={48} />, preview: last ? `${last.fromSelf ? 'আপনি: ' : ''}${last.unsent ? 'message সরিয়েছেন' : last.image && !last.text ? '📷 ছবি' : last.text}` : 'নতুন chat', time: last?.time ?? '', unread: c.unread > 0 }
  })
  const messenger = <MessengerDropdown to={`${base}/messenger`} rows={chatRows} count={unreadChats} onOpenChat={(id) => navigate(`${base}/messenger?chat=${id}`)} onNewMessage={role === 'admin' ? undefined : () => setNewMsg(true)} />
  const bell = (
    <NotificationDropdown
      to={`${base}/notifications`}
      rows={visibleNotifs.slice(0, 7)}
      count={unreadNotifs}
      onMarkAll={s.markAllNotificationsRead}
      onOpen={(n) => { s.markNotificationRead(n.id); navigate(n.link ?? `${base}/notifications`) }}
      renderMenu={(n) => <NotifMenu read={n.read} onToggleRead={() => s.toggleNotificationRead(n.id)} onRemove={() => s.removeNotification(n.id)} onTurnOff={() => { s.muteNotif(n.text); s.toast('এমন notification বন্ধ করা হয়েছে') }} />}
    />
  )
  const accountTo = role === 'admin' ? `${base}/official` : `${base}/page`
  const accountLabel = role === 'admin' ? 'Official account' : 'Page'
  return (
    <header className="sticky top-[64px] z-40 border-b border-slate-200 bg-white shadow-sm sm:top-[36px]" data-testid="role-navbar">
      <div className="mx-auto hidden h-14 max-w-[1600px] grid-cols-[20%_60%_20%] items-center lg:grid">
        <div className="flex min-w-0 items-center gap-2 px-3">
          <Link to={base} className="flex shrink-0 items-center gap-2" aria-label="রক্তবন্ধন Newsfeed">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-white shadow-sm"><Droplets className="h-5 w-5" /></span>
            <span className="hidden text-lg font-bold text-red-600 xl:inline">রক্তবন্ধন</span>
          </Link>
          {search()}
        </div>
        <nav className="flex h-full items-stretch justify-center gap-1 px-2" aria-label="মূল মেনু">
          {middle.map((m) => (
            <NavLink key={m.path} to={base + m.path} end={m.path === ''} className={({ isActive }) => cn('relative flex min-w-0 max-w-[190px] flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-1 text-xs font-semibold transition xl:flex-row xl:gap-2 xl:text-sm', isActive ? 'text-red-600' : 'text-slate-600 hover:bg-slate-100')}>
              {({ isActive }) => (
                <>
                  <m.icon className="h-5 w-5 shrink-0 xl:h-[22px] xl:w-[22px]" />
                  <span className="max-w-full text-center leading-tight">{m.label}</span>
                  {isActive && <span className="absolute inset-x-2 bottom-0 h-[3px] rounded-t bg-red-600" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center justify-end gap-2 px-3">
          <DemoBadge className="mr-1 hidden xl:inline-flex" />
          {messenger}
          {bell}
          <RoleAccountMenu size={40} />
        </div>
      </div>
      <div className="lg:hidden">
        <div className="flex items-center gap-2 px-3 py-2">
          <Link to={base} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-600 text-white" aria-label="রক্তবন্ধন"><Droplets className="h-5 w-5" /></Link>
          {search(true)}
          <DemoBadge />
          {messenger}
          {bell}
          <RoleAccountMenu size={36} />
        </div>
      </div>
    </header>
  )
}

function RoleToastHost() {
  const { toasts } = useRole()
  if (toasts.length === 0) return null
  return (
    <div className="pointer-events-none fixed bottom-20 left-1/2 z-[80] lg:bottom-6 flex w-[92%] max-w-md -translate-x-1/2 flex-col gap-2">
      {toasts.map((t) => <div key={t.id} className="rounded-xl bg-slate-900/95 px-4 py-2.5 text-center text-sm font-medium text-white shadow-lg">{t.text}</div>)}
    </div>
  )
}

function RoleAccountMenu({ size }: { size: number }) {
  const s = useRole()
  const { role } = s
  const base = ROLE_BASE[role]
  const [settings, setSettings] = useState(false)
  const accountTo = role === 'admin' ? base + '/official' : base + '/page'
  const name = role === 'admin' ? ADMIN_NAME : s.page(s.selfPageId).name
  return (
    <AccountMenu
      avatar={<RoleAvatar size={size} />}
      name={name}
      profileTo={accountTo}
      profileLabel={role === 'admin' ? 'Official account দেখুন' : 'আপনার Page দেখুন'}
      items={[
        { key: 'saved', label: 'Saved', hint: 'Save করা post', icon: Bookmark, to: base + '/saved' },
        { key: 'notif', label: 'Notifications', icon: Bell, to: base + '/notifications' },
        { key: 'settings', label: 'Settings', hint: 'Notification settings', icon: Settings, onClick: () => setSettings(true) },
        { key: 'login', label: 'Login-এ ফিরুন', icon: LogIn, to: '/auth/signin' },
      ]}
      settings={settings ? (
        <SettingsDialog
          title="Notification settings"
          rows={[
            { key: 'request', label: 'Blood Request notification', value: s.notifPrefs.request ?? true, onChange: (v) => s.setNotifPref('request', v) },
            { key: 'social', label: 'Social notification (comment, reaction, follow)', value: s.notifPrefs.social ?? true, onChange: (v) => s.setNotifPref('social', v) },
            { key: 'camp', label: 'Camp / ঘোষণা notification', value: s.notifPrefs.camp ?? true, onChange: (v) => s.setNotifPref('camp', v) },
            { key: 'sound', label: 'Notification sound', value: s.notifPrefs.sound ?? true, onChange: (v) => s.setNotifPref('sound', v) },
          ]}
          onClose={() => setSettings(false)}
        />
      ) : undefined}
    />
  )
}

function RoleNewMessageDialog({ onClose }: { onClose: () => void }) {
  const s = useRole()
  const navigate = useNavigate()
  const base = ROLE_BASE[s.role]
  const [q, setQ] = useState('')
  const people = s.people.filter((p) => p.name.includes(q.trim()))
  const pages = s.pages.filter((p) => p.id !== s.selfPageId && p.name.includes(q.trim()))
  const open = (type: 'person' | 'page', id: string) => { const c = s.openChatWith(type, id); onClose(); navigate(base + '/messenger?chat=' + c) }
  return (
    <Modal title="New message" onClose={onClose}>
      <div data-testid="new-message-dialog">
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="নাম দিয়ে খুঁজুন" aria-label="নতুন message-এর জন্য নাম খুঁজুন" className={inputCls} />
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

function Inner({ role }: { role: RoleKey }) {
  const s = useRole()
  const [newMsg, setNewMsg] = useState(false)
  const base = ROLE_BASE[role]
  const unreadChats = s.chats.filter((c) => c.unread > 0 && !c.archived).length
  const unreadNotifs = s.notifications.filter((n) => !n.read && !s.mutedNotifTexts.includes(n.text)).length
  const savedCount = s.posts.filter((p) => p.saved && !p.removed).length
  const bottom: Record<RoleKey, { to: string; label: string; icon: Icon; end?: boolean; badge?: number }[]> = {
    hospital: [
      { to: base, label: 'Newsfeed', icon: Home, end: true },
      { to: base + '/followers', label: 'Follower', icon: Users },
      { to: base + '/blood-request', label: 'Blood Request', icon: Droplets },
      { to: base + '/messenger', label: 'Messenger', icon: MessageCircle, badge: unreadChats },
    ],
    organization: [
      { to: base, label: 'Newsfeed', icon: Home, end: true },
      { to: base + '/members', label: 'Members', icon: Users },
      { to: base + '/camps', label: 'Camps', icon: Tent },
      { to: base + '/messenger', label: 'Messenger', icon: MessageCircle, badge: unreadChats },
    ],
    admin: [
      { to: base, label: 'Newsfeed', icon: Home, end: true },
      { to: base + '/reports', label: 'Reports', icon: Flag },
      { to: base + '/verification', label: 'Verification', icon: ShieldCheck },
      { to: base + '/messenger', label: 'Messenger', icon: MessageCircle, badge: unreadChats },
    ],
  }
  const moreCommon = [
    { to: base + '/notifications', label: 'Notifications', icon: Bell, badge: unreadNotifs },
    { to: base + '/saved', label: 'Saved' + (savedCount ? ' · ' + savedCount : ''), icon: Bookmark },
  ]
  const more: Record<RoleKey, { to: string; label: string; icon: Icon; badge?: number }[]> = {
    hospital: [
      { to: base + '/page', label: 'আপনার Page', icon: UserCheck },
      ...moreCommon,
      { to: base + '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: base + '/leaderboard', label: 'Donation Leaderboard', icon: Trophy },
    ],
    organization: [
      { to: base + '/page', label: 'আপনার Page', icon: UserCheck },
      { to: base + '/followers', label: 'Follower', icon: Users },
      { to: base + '/groups', label: 'Groups', icon: Users },
      ...moreCommon,
      { to: base + '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: base + '/leaderboard', label: 'Donation Leaderboard', icon: Trophy },
      { to: base + '/blood-request', label: 'Blood Request', icon: Droplets },
    ],
    admin: [
      { to: base + '/official', label: 'Official account', icon: ShieldCheck },
      { to: base + '/accounts', label: 'Accounts', icon: Users },
      { to: base + '/audit', label: 'Audit Log', icon: ScrollIcon },
      ...moreCommon,
      { to: base + '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ],
  }
  const location = useLocation()
  const isMessenger = location.pathname.startsWith(`${ROLE_BASE[role]}/messenger`)
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <PreviewTopBar current={role} />
      <RoleNavbar />
      <main className={cn('mx-auto w-full max-w-[1600px] pb-16 lg:pb-0', isMessenger ? '' : 'lg:pb-10')}><Outlet /></main>
      <BottomNav items={bottom[role]} more={more[role]} />
      {newMsg && <RoleNewMessageDialog onClose={() => setNewMsg(false)} />}
      <RoleToastHost />
    </div>
  )
}

export function RoleLayout({ role }: { role: RoleKey }) {
  return (
    <RolePreviewProvider role={role}>
      <Inner role={role} />
    </RolePreviewProvider>
  )
}

export function RoleNotDesignedPage({ title }: { title: string }) {
  const { role } = useRole()
  return (
    <div className="mx-auto max-w-3xl px-3 py-10">
      <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-red-600"><ClipboardList className="h-7 w-7" /></span>
        <div className="mt-3 flex items-center gap-2"><h1 className="text-2xl font-bold">{title}</h1><DemoBadge /></div>
        <p className="mt-2 text-sm text-slate-600">এই পাতার নকশা এখনো করা হয়নি।</p>
        <Link to={ROLE_BASE[role]} className="mt-5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">Newsfeed-এ ফিরুন</Link>
      </div>
    </div>
  )
}

export function PageTitle({ title, subtitle, right }: { title: ReactNode; subtitle?: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl font-bold text-slate-900">{title}</h1><DemoBadge /></div>
        {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {right}
    </div>
  )
}

export function StatusPill({ tone, children }: { tone: 'green' | 'amber' | 'red' | 'slate' | 'blue'; children: ReactNode }) {
  const map = { green: 'bg-emerald-50 text-emerald-700', amber: 'bg-amber-50 text-amber-700', red: 'bg-rose-50 text-red-700', slate: 'bg-slate-100 text-slate-600', blue: 'bg-sky-50 text-sky-700' }
  return <span className={cn('inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold', map[tone])}>{children}</span>
}

export { Megaphone, ScrollText, UserCheck }
